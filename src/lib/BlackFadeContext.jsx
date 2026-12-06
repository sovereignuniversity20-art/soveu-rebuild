import { createContext, useCallback, useContext, useRef, useState } from 'react'

const BlackFadeContext = createContext(undefined)

/**
 * A single, app-wide "hard cut to black" overlay, added 2026-11-27 for the
 * Classroom Doors port's click transition.
 *
 * Why this lives above <Routes> rather than inside ClassroomDoors itself:
 * the whole point of the transition is that it covers the screen *through*
 * a route change (door click -> /classroom -> /classroom/:slug), so the
 * underlying page can swap invisibly underneath it. A div owned by the page
 * that's navigating away would unmount with it. This provider's overlay
 * survives the swap because it's a sibling of <Routes>, not a child of any
 * one route's element.
 *
 * Deliberately a flat opacity:1 cut with no fade animation -- matches
 * Hero's explicit, confirmed preference on the original Doors mockup's own
 * black-fade ("no opacity adjustment, black background fully visible," see
 * the plan doc's "Classroom Doors — direction finalized" section). Don't
 * reintroduce a fade/wipe here without a new explicit request.
 */
/*
 * fadeThrough (2026-12-05, Hero: "smoother transitions into buildings ...
 * a fade to black before arcade and classroom pages load"): a separate,
 * gentle fade used by the SoveU Campus map. The screen eases to black,
 * the route changes underneath, then the new page eases in from black.
 * The doors' hard cut above is unchanged. Skipped (plain navigation) when
 * the visitor prefers reduced motion.
 */
const FADE_IN_MS = 450
const HOLD_MS = 120
const FADE_OUT_MS = 550

function BlackFadeProvider({ children }) {
  const [visible, setVisible] = useState(false)
  const timeoutRef = useRef(null)
  // 'idle' | 'mounting' | 'in' | 'out'
  const [phase, setPhase] = useState('idle')
  const fadeTimers = useRef([])

  const triggerBlackFade = useCallback((durationMs) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setVisible(true)
    timeoutRef.current = setTimeout(() => setVisible(false), durationMs)
  }, [])

  const fadeThrough = useCallback((go) => {
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) {
      go()
      return
    }
    fadeTimers.current.forEach(clearTimeout)
    // mount transparent first, then flip to opaque on the next frame so the
    // opacity transition actually runs
    setPhase('mounting')
    requestAnimationFrame(() => requestAnimationFrame(() => setPhase('in')))
    fadeTimers.current = [
      setTimeout(() => {
        go()
        window.scrollTo(0, 0)
      }, FADE_IN_MS + 30),
      setTimeout(() => setPhase('out'), FADE_IN_MS + 30 + HOLD_MS),
      setTimeout(() => setPhase('idle'), FADE_IN_MS + 30 + HOLD_MS + FADE_OUT_MS + 50),
    ]
  }, [])

  return (
    <BlackFadeContext.Provider value={{ triggerBlackFade, fadeThrough }}>
      {children}
      {visible && (
        <div className="pointer-events-none fixed inset-0 z-[150] bg-black" aria-hidden="true" />
      )}
      {phase !== 'idle' && (
        <div
          className={`fixed inset-0 z-[150] bg-black ${phase === 'out' ? 'pointer-events-none' : ''}`}
          style={{
            opacity: phase === 'in' ? 1 : 0,
            transition: `opacity ${phase === 'out' ? FADE_OUT_MS : FADE_IN_MS}ms ease-in-out`,
          }}
          aria-hidden="true"
        />
      )}
    </BlackFadeContext.Provider>
  )
}

function useBlackFade() {
  const ctx = useContext(BlackFadeContext)
  if (ctx === undefined) {
    throw new Error('useBlackFade must be used within a BlackFadeProvider')
  }
  return ctx
}

export { BlackFadeProvider, useBlackFade }
