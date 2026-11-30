import { useEffect, useState } from 'react'

/**
 * Foundations / Explorer layer (2026-11-30). Hero's decision: one course
 * with a basic and an advanced layer rather than two courses. Foundations
 * is written for grades 3 to 5, Explorer adds depth for grades 6 to 8.
 * Content blocks carry an optional `layer`; blocks without one show in
 * both. Per-visitor and remembered in localStorage, like reading mode.
 */
const STORAGE_KEY = 'soveu_learning_layer' // 'foundations' | 'explorer'

function readStored() {
  if (typeof window === 'undefined') return 'foundations'
  try {
    return localStorage.getItem(STORAGE_KEY) === 'explorer' ? 'explorer' : 'foundations'
  } catch {
    return 'foundations'
  }
}

export function useLearningLayer() {
  const [layer, setLayer] = useState(readStored)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, layer)
    } catch {
      // Storage unavailable: the choice still works for this visit.
    }
  }, [layer])

  return { layer, setLayer }
}

export function blockVisibleIn(block, layer) {
  return !block.layer || block.layer === layer
}
