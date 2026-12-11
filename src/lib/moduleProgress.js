/**
 * Module progress flags (2026-12-11), for steps that depend on earlier
 * steps in the same module, such as a badge that unlocks only after the
 * collision sort is right and the explanation is strong (Chemistry Module 8,
 * Collision Thinker). Kept in sessionStorage for this visit only; the badge
 * itself is saved to the scholar's Portfolio when it unlocks.
 */
const KEY = (module) => `soveu-progress:${module}`
const EVENT = 'soveu:progress'

export function getProgress(module) {
  try {
    return JSON.parse(sessionStorage.getItem(KEY(module)) || '{}')
  } catch {
    return {}
  }
}

export function setProgress(module, flag, value = true) {
  const next = { ...getProgress(module), [flag]: value }
  try {
    sessionStorage.setItem(KEY(module), JSON.stringify(next))
  } catch {
    // storage blocked: the badge just won't carry across this visit
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: { module, flags: next } }))
}

export function onProgress(module, fn) {
  const h = (e) => e.detail?.module === module && fn(e.detail.flags)
  window.addEventListener(EVENT, h)
  return () => window.removeEventListener(EVENT, h)
}
