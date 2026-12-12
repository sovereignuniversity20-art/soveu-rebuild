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

const EVENT = 'soveu-layer-change'

/** Change the layer everywhere on the page (the lesson toggle and a course's track picker share it). */
export function setLearningLayer(next) {
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    // Storage unavailable: the choice still works for this visit.
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: next }))
}

export function useLearningLayer() {
  const [layer, setLayerState] = useState(readStored)

  useEffect(() => {
    const onChange = (e) => setLayerState(e.detail === 'explorer' ? 'explorer' : 'foundations')
    window.addEventListener(EVENT, onChange)
    return () => window.removeEventListener(EVENT, onChange)
  }, [])

  return { layer, setLayer: setLearningLayer }
}

export function blockVisibleIn(block, layer) {
  return !block.layer || block.layer === layer
}
