import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'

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
  // 'idle' | 'mounting' | 'in' | 'hold' | 'out'
  const [phase, setPhase] = useState('idle')
  const fadeTimers = useRef([])
  const inFlight = useRef(false)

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
    inFlight.current = true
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
      setTimeout(() => {
        setPhase('idle')
        inFlight.current = false
      }, FADE_IN_MS + 30 + HOLD_MS + FADE_OUT_MS + 50),
    ]
  }, [])

  // For arrivals we couldn't fade out of (the browser's back button): start
  // fully black before the new page paints, then ease it in.
  const fadeFromBlack = useCallback(() => {
    if (inFlight.current) return
    const reduced = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return
    fadeTimers.current.forEach(clearTimeout)
    inFlight.current = true
    setPhase('hold')
    fadeTimers.current = [
      setTimeout(() => setPhase('out'), HOLD_MS + 60),
      setTimeout(() => {
        setPhase('idle')
        inFlight.current = false
      }, HOLD_MS + 60 + FADE_OUT_MS + 50),
    ]
  }, [])

  return (
    <BlackFadeContext.Provider value={{ triggerBlackFade, fadeThrough }}>
      <CampusReturnFade fadeFromBlack={fadeFromBlack} />
      {children}
      {visible && (
        <div className="pointer-events-none fixed inset-0 z-[150] bg-black" aria-hidden="true" />
      )}
      {phase !== 'idle' && (
        <div
          className={`fixed inset-0 z-[150] bg-black ${phase === 'out' ? 'pointer-events-none' : ''}`}
          style={{
            opacity: phase === 'in' || phase === 'hold' ? 1 : 0,
            transition: phase === 'hold' ? 'none' : `opacity ${phase === 'out' ? FADE_OUT_MS : FADE_IN_MS}ms ease-in-out`,
          }}
          aria-hidden="true"
        />
      )}
    </BlackFadeContext.Provider>
  )
}

/** Paths that count as "inside a building" on the SoveU Campus. */
export const isBuildingPath = (p) => p.startsWith('/classroom') || p.startsWith('/arcade')
const isCampusPath = (p) => p === '/' || p === '/hub'

/**
 * Coming back to the campus from a building (2026-12-05, Hero: "fade should
 * also occur when going back to campus"). Links that know where they're
 * going fade out first (fadeThrough); this catches the rest, such as the
 * browser's back button, by fading the campus in from black.
 */
function CampusReturnFade({ fadeFromBlack }) {
  const { pathname } = useLocation()
  const prev = useRef(pathname)
  useLayoutEffect(() => {
    if (isBuildingPath(prev.current) && isCampusPath(pathname)) fadeFromBlack()
    prev.current = pathname
  }, [pathname, fadeFromBlack])
  return null
}

function useBlackFade() {
  const ctx = useContext(BlackFadeContext)
  if (ctx === undefined) {
    throw new Error('useBlackFade must be used within a BlackFadeProvider')
  }
  return ctx
}

export { BlackFadeProvider, useBlackFade }
