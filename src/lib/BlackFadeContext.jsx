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
function BlackFadeProvider({ children }) {
  const [visible, setVisible] = useState(false)
  const timeoutRef = useRef(null)

  const triggerBlackFade = useCallback((durationMs) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current)
    setVisible(true)
    timeoutRef.current = setTimeout(() => setVisible(false), durationMs)
  }, [])

  return (
    <BlackFadeContext.Provider value={{ triggerBlackFade }}>
      {children}
      {visible && (
        <div className="pointer-events-none fixed inset-0 z-[150] bg-black" aria-hidden="true" />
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
