import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import authTransitionVideo from '../../assets/auth/auth-transition.mp4'

/**
 * The logged-out -> logged-in transition, added 2026-11-27 per Hero's
 * direct spec: plays a ~4-second cosmic clip right after a real sign-in,
 * then a quick cut to black, then reveals the post-login hub underneath.
 *
 * Lives in App.jsx, outside <Routes> -- it has to survive the route change
 * it itself triggers (whatever page the user was on -> /hub), the same
 * reason BlackFadeContext's overlay lives there too.
 *
 * Sequence: video plays once (not looped) -> on 'ended', a solid black div
 * fades in over ~300ms -> once that fade-in finishes, navigate to /hub
 * (invisible, since black fully covers the screen) -> the same div
 * immediately fades back out, revealing /hub underneath -> once that
 * fade-out finishes, the whole overlay unmounts.
 */
export default function AuthTransitionOverlay() {
  const { playAuthTransition, setPlayAuthTransition } = useAuth()
  const navigate = useNavigate()
  const [blacked, setBlacked] = useState(false)
  const navigatedRef = useRef(false)
  const videoRef = useRef(null)
  const fallbackTimerRef = useRef(null)

  useEffect(() => {
    if (!playAuthTransition) {
      setBlacked(false)
      navigatedRef.current = false
      return
    }
    // Safety net: if the video somehow never fires 'ended' (a browser
    // autoplay quirk, a corrupt frame), don't leave the user staring at a
    // frozen clip forever -- force the same handoff after a little past the
    // clip's real ~4.08s length.
    fallbackTimerRef.current = setTimeout(() => handleVideoEnd(), 4500)
    return () => clearTimeout(fallbackTimerRef.current)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playAuthTransition])

  function handleVideoEnd() {
    clearTimeout(fallbackTimerRef.current)
    setBlacked(true)
  }

  function handleFadeTransitionEnd() {
    if (blacked && !navigatedRef.current) {
      navigatedRef.current = true
      navigate('/hub', { replace: true })
      setBlacked(false)
    } else if (!blacked && navigatedRef.current) {
      setPlayAuthTransition(false)
    }
  }

  if (!playAuthTransition) return null

  return (
    <div className="fixed inset-0 z-[200] bg-black">
      <video
        ref={videoRef}
        src={authTransitionVideo}
        autoPlay
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
        tabIndex={-1}
        onEnded={handleVideoEnd}
        className="pointer-events-none h-full w-full object-cover"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-300 ease-in-out"
        style={{ opacity: blacked ? 1 : 0 }}
        onTransitionEnd={handleFadeTransitionEnd}
      />
    </div>
  )
}
