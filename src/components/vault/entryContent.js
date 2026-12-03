/**
 * Reading a vault entry's saved content for display and editing
 * (2026-12-03). Classroom notes carry { prompt, response, sketch }; the
 * course apps (Almanac, Human Body labs) send their own field names, so
 * those are shown as labeled lines.
 */
import { cleanSketch } from '../../lib/sketch'

export const TYPE_LABELS = {
  reflection: 'Reflection',
  journal: 'Journal',
  almanac: 'Almanac',
  observation: 'Observation',
  capstone: 'Capstone',
  quiz: 'Quick check',
  activity: 'Activity',
}

// Mirrors the database policy "paid-path scholars edit their own notes".
export const EDITABLE_TYPES = new Set(['reflection', 'journal', 'almanac', 'observation', 'capstone'])

// Friendly names for the Almanac app's field names. Anything not listed
// is spelled out from its key ("moon_phase" becomes "Moon phase").
const FIELD_LABELS = {
  date: 'Date',
  time: 'Time',
  location: 'Location',
  sunrise_or_sunset: 'Sunrise or sunset',
  moon_phase: 'Moon phase',
  what_noticed: 'What I noticed',
  what_changed: 'What changed',
  one_question: 'One question',
  selectedOptions: 'My picks',
}

// Never shown as fields: the note itself, bookkeeping, ids.
const HIDDEN_KEYS = new Set(['prompt', 'response', 'sketch', 'is_final', 'day_number', 'score', 'total', 'activity'])

function labelFor(key) {
  if (FIELD_LABELS[key]) return FIELD_LABELS[key]
  const words = key
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .toLowerCase()
    .trim()
  return words.charAt(0).toUpperCase() + words.slice(1)
}

export function entrySketch(entry) {
  const raw = entry.content?.sketch
  if (!raw) return null
  const sketch = cleanSketch(raw)
  return sketch.strokes.length ? sketch : null
}

/**
 * Fields to show as labeled lines: strings, numbers and lists of words.
 * `includeEmpty` (for editing) also returns blank written fields, so a
 * scholar can fill in what they skipped the first time.
 */
export function entryFields(entry, { includeEmpty = false } = {}) {
  const c = entry.content || {}
  const out = []
  for (const [key, value] of Object.entries(c)) {
    if (HIDDEN_KEYS.has(key) || /(^|_)id$/i.test(key) || key.endsWith('Id')) continue
    if (typeof value === 'string' && (value.trim() || includeEmpty))
      out.push({ key, label: labelFor(key), value: value.trim(), editable: true })
    else if (typeof value === 'number' && Number.isFinite(value)) out.push({ key, label: labelFor(key), value: String(value) })
    else if (Array.isArray(value) && value.length && value.every((v) => typeof v === 'string'))
      out.push({ key, label: labelFor(key), value: value.join(', ') })
  }
  return out
}

/** Which way to draw an entry: a notebook page, a page of fields, or a card. */
export function entryKind(entry) {
  const c = entry.content || {}
  if (entry.entry_type === 'quiz' && Number.isFinite(c.score) && Number.isFinite(c.total)) return 'score'
  if (typeof c.response === 'string' || entrySketch(entry)) return 'note'
  if (entryFields(entry).length) return 'fields'
  return 'card'
}

export function entryTitle(entry) {
  const base = TYPE_LABELS[entry.entry_type] || 'Entry'
  const day = entry.content?.day_number
  return Number.isInteger(day) ? `${base}, Day ${day}` : base
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}
