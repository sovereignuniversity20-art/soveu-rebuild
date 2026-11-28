import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import authTransitionVideo from '../../assets/auth/auth-transition.mp4'

// Matches the CSS transition-duration below (300ms) with a little slack, so
// the timer-driven advance (see the 2026-11-27 rewrite note) always runs
// after the visual fade has actually finished, never before it.
const FADE_MS = 300
const FADE_SLACK_MS = 80

/**
 * The logged-out -> logged-in transition, added 2026-11-27 per Hero's
 * direct spec: plays a ~4-second cosmic clip right after a real sign-in,
 * then a quick cut to black, then reveals the post-login hub underneath.
 * "Used sparingly" by design -- it only ever plays once, right when
 * LogIn/SignUp/Google sign-in explicitly calls setPlayAuthTransition(true)
 * (see AuthContext.jsx), never on an ordinary reload.
 *
 * Lives in App.jsx, outside <Routes> -- it has to survive the route change
 * it itself triggers (whatever page the user was on -> /hub), the same
 * reason BlackFadeContext's overlay lives there too.
 *
 * Sequence: video plays once (not looped) -> on 'ended', a solid black div
 * fades in -> once faded, navigate to /hub (invisible, since black fully
 * covers the screen) -> the same div fades back out, revealing /hub
 * underneath -> once faded out, the whole overlay unmounts.
 *
 * Rewritten 2026-11-27 (same day as the auth-trigger fix above) to fix a
 * real "stuck on black" bug: the original version advanced each stage from
 * the DOM's own `onTransitionEnd` event on the black div. That event is not
 * guaranteed to fire -- if the browser throttles a backgrounded tab, if a
 * re-render touches the element's style in a way that cancels the running
 * transition, or if `blacked` is somehow set to a value it already held (no
 * actual transition occurs, so there's nothing to end), the sequence just
 * stops there, forever, with the screen solid black. Every stage now
 * advances on its own `setTimeout`, which always fires -- the CSS
 * transition is purely decorative now, not load-bearing for the logic.
 */
export default function AuthTransitionOverlay() {
  const { playAuthTransition, setPlayAuthTransition } = useAuth()
  const navigate = useNavigate()
  const [blacked, setBlacked] = useState(false)
  const timersRef = useRef([])
  // Guards handleVideoEnd against double-firing (the real 'ended' event
  // racing the 4500ms fallback timer). This has to be a ref, not the
  // `blacked` state itself: the fallback timer is scheduled once, in the
  // mount effect below, and keeps a closure over whichever `handleVideoEnd`
  // existed at that moment -- if the real 'ended' event fires first and
  // flips `blacked` via setState, that original closure's own `blacked`
  // variable is still frozen at its old value, so checking state directly
  // here would let the stale fallback call through anyway. A ref is always
  // read fresh, regardless of which render's closure is doing the reading.
  const advancedRef = useRef(false)

  function clearAllTimers() {
    timersRef.current.forEach(clearTimeout)
    timersRef.current = []
  }

  function schedule(fn, ms) {
    const id = setTimeout(fn, ms)
    timersRef.current.push(id)
    return id
  }

  const videoRef = useRef(null)

  // Preload the clip as soon as the app loads, 2026-11-28 (round 5) -- Hero's
  // direct "login animation vid is better but there is a delay before it
  // shows and there wasnt before." The video tag itself only existed in the
  // DOM once `playAuthTransition` was true (the early return below used to
  // sit above this whole component's JSX), so until that round the browser
  // never fetched this 2.5MB file until the exact moment it needed to start
  // playing. This preload link fixed the NETWORK half of that gap.
  useEffect(() => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'video'
    link.href = authTransitionVideo
    link.type = 'video/mp4'
    document.head.appendChild(link)
    return () => link.remove()
  }, [])

  // Round 6 (same-day follow-up): Hero still saw "a slight delay before
  // login animation" after the preload fix above. The remaining gap wasn't
  // the network fetch (already solved) -- it was DECODE startup. The <video>
  // element itself used to only exist in the DOM once `playAuthTransition`
  // flipped true (see the removed early-return, now below this component's
  // whole JSX instead -- see that comment), so every sign-in mounted a brand
  // new <video> tag from scratch: even with bytes already cached by the
  // preload link, the browser still has to spin up a fresh decode pipeline
  // and reach readyState HAVE_CURRENT_DATA before the first frame can paint,
  // which takes a beat and shows as a blank black screen (the overlay's own
  // bg-black) in the meantime.
  // Fixed by never unmounting the <video> at all: it's now rendered
  // unconditionally (always present in the DOM, see the JSX below), with
  // autoPlay removed and preload="auto" instead, so the browser starts
  // decoding this exact element as soon as the whole app mounts -- the same
  // decoder pipeline is simply reused every time someone signs in, rather
  // than rebuilt. Playback itself is now driven imperatively (videoRef
  // .currentTime reset + .play()) the moment `playAuthTransition` turns
  // true, instead of relying on the `autoPlay` attribute, which only ever
  // fires once, on mount.
  useEffect(() => {
    if (!playAuthTransition) {
      clearAllTimers()
      setBlacked(false)
      advancedRef.current = false
      if (videoRef.current) {
        videoRef.current.pause()
      }
      return
    }
    advancedRef.current = false
    if (videoRef.current) {
      videoRef.current.currentTime = 0
      // Muted autoplay is allowed by every major browser's autoplay policy
      // regardless of user-gesture history, so this reliably succeeds even
      // though it's called from a React effect rather than inside a click
      // handler. .catch() just guards against an unrelated runtime error
      // (e.g. the element unmounting mid-play) becoming an unhandled promise
      // rejection in the console.
      videoRef.current.play().catch(() => {})
    }
    // Safety net: if the video somehow never fires 'ended' (a browser
    // autoplay quirk, a corrupt frame), don't leave the user staring at a
    // frozen clip forever -- force the same handoff after a little past the
    // clip's real ~4.08s length.
    const fallback = schedule(handleVideoEnd, 4500)
    return () => {
      clearTimeout(fallback)
      clearAllTimers()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playAuthTransition])

  function handleVideoEnd() {
    // Only ever drive the sequence forward from here once per play-through
    // -- a real 'ended' event racing the fallback timer should not restart
    // the black-fade stage a second time. Checked and set via the ref above,
    // not the `blacked` state (see that ref's own comment for why). The
    // whole fade-in -> navigate -> fade-out -> unmount sequence is chained
    // directly here (rather than split across a second effect watching
    // `blacked`) so there's no risk of a "fade finished" branch firing on
    // the *initial* false state before the sequence has even started.
    if (advancedRef.current) return
    advancedRef.current = true
    setBlacked(true)
    schedule(() => {
      navigate('/hub', { replace: true })
      // Brief extra beat before starting the fade-out: gives the new route
      // a frame to actually paint behind the still-opaque black div, so the
      // reveal doesn't show a flash of the old page underneath.
      schedule(() => {
        setBlacked(false)
        schedule(() => setPlayAuthTransition(false), FADE_MS + FADE_SLACK_MS)
      }, 30)
    }, FADE_MS + FADE_SLACK_MS)
  }

  // Round 6: no longer `if (!playAuthTransition) return null`. The whole
  // point of this round's fix is that the <video> below stays mounted at all
  // times (see the decode-startup comment above), so the component itself
  // has to stay mounted too -- it's hidden instead via opacity+
  // pointer-events whenever it isn't actively playing, rather than being
  // removed from the DOM. `invisible` isn't used here (it would stop the
  // video from decoding/buffering in some browsers, the exact cost this
  // round is trying to avoid) -- opacity-0 keeps it fully "live" while
  // showing nothing. Deliberately NO opacity transition on this outer div --
  // it has to appear/disappear instantly the moment `playAuthTransition`
  // flips (otherwise a sign-in would show a 150ms gap of whatever's
  // underneath before the cover-up finishes fading in, reintroducing the
  // exact flash this whole overlay exists to prevent). The choreographed
  // fade is the separate inner `blacked` div below, which already has its
  // own transition and is unaffected by this.
  return (
    // md:flex/items-center/justify-center added 2026-11-28 so the letterboxed
    // video (next comment) centers itself against this div's own bg-black
    // rather than needing its own absolute positioning. Mobile unaffected:
    // a plain block child in a `fixed inset-0` div lays out the same with or
    // without these flex properties when the child is h-full w-full.
    <div
      className={`fixed inset-0 z-[200] flex items-center justify-center bg-black ${
        playAuthTransition ? '' : 'pointer-events-none opacity-0'
      }`}
    >
      {/* Source is only 640x1138 (confirmed via ffprobe, 2026-11-28, per
          Hero's "is that a resolution issue?") -- on a desktop viewport,
          object-cover's old h-full w-full was stretching this up roughly
          3x to cover the full width, which is exactly what read as blurry.
          Round 1's fix (md:h-full/w-auto/object-contain) only constrained
          width, so the video filled the full viewport height with bars on
          the sides only -- Hero's direct follow-up: "showing a phone
          dimension crop on desktop... the background should just be a
          square border thats around all edges and the page should be 85%
          vid 15% border." Round 2 constrained BOTH dimensions to 85% of the
          viewport (md:h-[85%]/w-[85%]) but kept object-contain -- which
          didn't actually fix anything visually: this source is portrait
          (640x1138) and the 85% box is landscape (since the viewport is),
          so object-contain still fit the video by HEIGHT alone inside that
          box, leaving the same narrow "phone dimension" silhouette Hero was
          already flagging, just slightly smaller. Round 3 (2026-11-28, same
          day, after Hero's screen recording showed round 2 hadn't changed
          anything): object-contain swapped for object-cover. The
          85%-sized box (unchanged) still gives a uniform margin on all four
          sides, but object-cover now CROPS the video to completely fill
          that box in both dimensions -- the "full-screen burst" look Hero
          asked to go back to, just inset within a bordered frame instead of
          bleeding to the true edges. Mobile keeps the original h-full
          w-full object-cover untouched. */}
      <video
        ref={videoRef}
        src={authTransitionVideo}
        preload="auto"
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
        tabIndex={-1}
        onEnded={handleVideoEnd}
        className="pointer-events-none h-full w-full object-cover md:h-[85%] md:w-[85%] md:max-w-none md:object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-black transition-opacity ease-in-out"
        style={{ opacity: blacked ? 1 : 0, transitionDuration: `${FADE_MS}ms` }}
      />
    </div>
  )
}
