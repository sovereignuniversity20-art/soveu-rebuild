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

export function useReadingTheme() {
  const [theme, setTheme] = useState(readStored)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme)
    } catch {
      // Private browsing / storage disabled -- the toggle still works for
      // the rest of this visit, it just won't persist. Not worth surfacing.
    }
  }, [theme])

  return {
    isLight: theme === 'light',
    toggle: () => setTheme((t) => (t === 'light' ? 'dark' : 'light')),
  }
}
