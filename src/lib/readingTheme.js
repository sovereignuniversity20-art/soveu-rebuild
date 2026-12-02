import { useEffect, useState } from 'react'

/**
 * Scoped light-reading-mode state (2026-11-29) -- see index.css's
 * `.reading-light` block and claude/soveu-seo-ada-darkmode-ux-security-plan.md
 * ("Option C") for the full reasoning. This is a per-visitor reading
 * comfort preference, not a site-wide theme: it's read/written here and
 * applied by wrapping specific text-heavy sections in `.reading-light`
 * (see ReadingThemeToggle.jsx), never by wrapping an entire page or the
 * app root.
 */
const STORAGE_KEY = 'soveu_reading_theme' // 'light' | 'dark'

function readStored() {
  if (typeof window === 'undefined') return 'dark'
  try {
    return localStorage.getItem(STORAGE_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

const SYNC_EVENT = 'soveu:reading-theme'

export function useReadingTheme() {
  const [theme, setTheme] = useState(readStored)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Private browsing / storage disabled -- the toggle still works for
      // the rest of this visit, it just won't persist. Not worth surfacing.
    }
    // Other mounted instances (e.g. the full-screen lesson overlay in
    // ModulePage, 2026-12-02) follow the same choice.
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: theme }))
  }, [theme])

  useEffect(() => {
    const onSync = (e) => setTheme((t) => (e.detail && e.detail !== t ? e.detail : t))
    window.addEventListener(SYNC_EVENT, onSync)
    return () => window.removeEventListener(SYNC_EVENT, onSync)
  }, [])

  return {
    isLight: theme === 'light',
    toggle: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
  }
}
