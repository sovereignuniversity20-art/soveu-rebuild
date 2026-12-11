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

  // Preload the clip as soon as the app loads, 2026-11-28 (round 5) -- Hero's
  // direct "login animation vid is better but there is a delay before it
  // shows and there wasnt before." The video tag itself only exists in the
  // DOM once `playAuthTransition` is true (see the early return below), so
  // without this, the browser never fetched this 2.5MB file until the exact
  // moment it needed to start playing. This preload link fetches it into
  // HTTP cache well ahead of time, independent of whether the <video> tag
  // itself is currently mounted.
  useEffect(() => {
    const link = document.createElement('link')
    link.rel = 'preload'
    link.as = 'video'
    link.href = authTransitionVideo
    link.type = 'video/mp4'
    document.head.appendChild(link)
    return () => link.remove()
  }, [])

  // Round 6 (same-day follow-up) tried keeping the <video> permanently
  // mounted (preload="auto", imperative videoRef.currentTime=0 + .play() on
  // trigger instead of the `autoPlay` attribute) to also shave off decode-
  // pipeline startup time, not just the network fetch above. Reverted the
  // same day: Hero reported the video "totally gone" on a real sign-in
  // (this round, after testing live) -- almost certainly readyState: calling
  // .play() immediately after flipping `playAuthTransition` assumed the
  // always-mounted video had already buffered enough to play instantly, which
  // held in a same-tab synthetic test but not for the real flow, especially a
  // fresh page load straight off a Google OAuth redirect, where the video's
  // own fetch and the session resolving can race much more tightly than on a
  // page that's been sitting idle. A silently-swallowed play() rejection
  // (the .catch(() => {})) on insufficient data would show exactly as "the
  // video never appears" with no error visible anywhere. Back to the proven
  // round-5 base below: conditionally mounted, `autoPlay` attribute (which
  // the browser itself defers correctly until enough data exists, rather
  // than this component guessing), and the preload link above still doing
  // its own proven job of warming the network fetch ahead of time. A slight
  // remaining decode delay is a far smaller problem than the video not
  // playing at all.
  useEffect(() => {
    if (!playAuthTransition) {
      clearAllTimers()
      setBlacked(false)
      advancedRef.current = false
      return
    }
    advancedRef.current = false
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
      // After the blast, scholars walk through the gate: ID stamped, doors
      // open, onto campus (2026-12-11, Hero: "Login process doesnt show new
      // parallax after explosion"). Was '/hub'.
      navigate('/arrival', { replace: true })
      // Brief extra beat before starting the fade-out: gives the new route
      // a frame to actually paint behind the still-opaque black div, so the
      // reveal doesn't show a flash of the old page underneath.
      schedule(() => {
        setBlacked(false)
        schedule(() => setPlayAuthTransition(false), FADE_MS + FADE_SLACK_MS)
      }, 30)
    }, FADE_MS + FADE_SLACK_MS)
  }

  // Back to `if (!playAuthTransition) return null` (round 6 revert -- see
  // the effect comment above for why the always-mounted approach got rolled
  // back).
  if (!playAuthTransition) return null

  return (
    // md:flex/items-center/justify-center added 2026-11-28 so the letterboxed
    // video (next comment) centers itself against this div's own bg-black
    // rather than needing its own absolute positioning. Mobile unaffected:
    // a plain block child in a `fixed inset-0` div lays out the same with or
    // without these flex properties when the child is h-full w-full.
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black">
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
        src={authTransitionVideo}
        autoPlay
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
        tabIndex={-1}
        onEnded={handleVideoEnd}
        className="pointer-events-none h-full w-full object-cover md:h-[85%] md:w-[85%] md:max-w-none md:object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-black transition-opacity ease-in-out" style={{ opacity: blacked ? 1 : 0, transitionDuration: `${FADE_MS}ms` }} />
    </div>
  )
}
