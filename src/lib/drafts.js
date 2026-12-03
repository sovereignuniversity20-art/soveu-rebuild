/**
 * Unsaved notepad work, kept while the tab is open (2026-12-03). Switching
 * a lesson between regular view and full screen, or between steps and the
 * whole lesson, rebuilds the page, which used to wipe what a scholar had
 * written or sketched. Drafts live in memory plus sessionStorage, so they
 * survive those switches and a reload, and are gone when the tab closes
 * (nothing lingers on a shared family computer).
 */
const memory = new Map()
const PREFIX = 'soveu_draft_'

export function readDraft(key) {
  if (memory.has(key)) return memory.get(key)
  try {
    const raw = sessionStorage.getItem(PREFIX + key)
    if (raw) {
      const value = JSON.parse(raw)
      memory.set(key, value)
      return value
    }
  } catch {
    // storage unavailable or unreadable: start fresh
  }
  return null
}

export function writeDraft(key, value) {
  memory.set(key, value)
  try {
    sessionStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch {
    // storage full or blocked: the in-memory copy still covers view switches
  }
}
