import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { syncScrollLocks } from '../lib/scrollLock'

/**
 * Real bug fix (2026-11-23, found while screenshotting the new routing):
 * react-router doesn't reset scroll position on its own — a client-side
 * route change (e.g. clicking "Philosophy" from partway down the homepage)
 * left the new page scrolled to wherever the old one was, since switching
 * routes is just a DOM swap, not a real page load. This renders nothing;
 * it only resets scroll to the top on every path change.
 */
export default function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    // 2026-12-12: also clear any scroll lock a closed screen left behind.
    syncScrollLocks()
    window.scrollTo(0, 0)
  }, [pathname])

  return null
}
