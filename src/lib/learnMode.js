import { useEffect, useState } from 'react'

/**
 * How a scholar takes part in a hands-on course (2026-12-12, Roots and
 * Resilience): 'simulation' (everything on screen), 'kitchen' (cups, seeds
 * and herbs indoors) or 'garden' (outdoor soil). Labs show the version for
 * this mode. Per visitor, remembered in localStorage, changeable anytime.
 */
const KEY = 'soveu_learn_mode'
const EVENT = 'soveu-learn-mode-change'
export const MODES = [
  { value: 'simulation', label: 'Simulation', line: 'No materials needed. Every lab runs on screen.' },
  { value: 'kitchen', label: 'Kitchen', line: 'Small plants, herbs, cups and seeds indoors.' },
  { value: 'garden', label: 'Garden', line: 'Outdoor soil, planting and compost.' },
]

function read() {
  try {
    const v = localStorage.getItem(KEY)
    return MODES.some((m) => m.value === v) ? v : null
  } catch {
    return null
  }
}

export function setLearnMode(mode) {
  try {
    localStorage.setItem(KEY, mode)
  } catch {
    /* still works for this visit */
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: mode }))
}

/** The scholar's mode, or null if they haven't chosen one yet. */
export function useLearnMode() {
  const [mode, setMode] = useState(read)
  useEffect(() => {
    const on = (e) => setMode(e.detail)
    window.addEventListener(EVENT, on)
    return () => window.removeEventListener(EVENT, on)
  }, [])
  return [mode, setLearnMode]
}
