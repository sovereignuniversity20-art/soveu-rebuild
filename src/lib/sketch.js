/**
 * Freehand sketches for the scholar notepad and the module whiteboard
 * (2026-12-03). A sketch is stored as small vector strokes, not a picture:
 * it fits inside a vault entry (no file storage needed), stays sharp at any
 * size, and redraws the same on a phone and a laptop.
 *
 * Shape (version 1):
 *   { v: 1, w: 1000, h: 750, strokes: [{ c: '#1f2240', w: 5, p: [x0, y0, x1, y1, ...] }] }
 * Points are whole numbers in a fixed 1000 x 750 (4:3) drawing space.
 */

export const SKETCH_W = 1000
export const SKETCH_H = 750
export const SKETCH_VERSION = 1

// vault_entries.content is capped at 64 KB by a database check; leave room
// for the prompt and written notes that travel in the same entry.
export const MAX_SKETCH_CHARS = 45000

const HEX = /^#[0-9a-f]{6}$/i

export function emptySketch() {
  return { v: SKETCH_VERSION, w: SKETCH_W, h: SKETCH_H, strokes: [] }
}

/** Keeps only well-formed strokes, so saved data can never break the page. */
export function cleanSketch(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.strokes)) return emptySketch()
  const strokes = []
  for (const s of raw.strokes.slice(0, 2000)) {
    if (!s || !Array.isArray(s.p) || s.p.length < 2 || s.p.length % 2) continue
    const p = []
    for (let i = 0; i < s.p.length && i < 4000; i += 1) {
      const n = Math.round(Number(s.p[i]))
      if (!Number.isFinite(n)) break
      p.push(Math.max(0, Math.min(i % 2 ? SKETCH_H : SKETCH_W, n)))
    }
    if (p.length < 2 || p.length % 2) continue
    strokes.push({
      c: HEX.test(s.c) ? s.c : '#1f2240',
      w: Math.max(1, Math.min(40, Math.round(Number(s.w) || 5))),
      p,
    })
  }
  return { v: SKETCH_VERSION, w: SKETCH_W, h: SKETCH_H, strokes }
}

export function hasInk(sketch) {
  return Boolean(sketch?.strokes?.length)
}

export function sketchSize(sketch) {
  return JSON.stringify(sketch).length
}

/** A smooth SVG path through a stroke's points (midpoint curves). */
export function strokePath(p) {
  if (p.length === 2) return `M${p[0]} ${p[1]}h0.01`
  if (p.length === 4) return `M${p[0]} ${p[1]}L${p[2]} ${p[3]}`
  let d = `M${p[0]} ${p[1]}`
  for (let i = 2; i < p.length - 2; i += 2) {
    const mx = (p[i] + p[i + 2]) / 2
    const my = (p[i + 1] + p[i + 3]) / 2
    d += `Q${p[i]} ${p[i + 1]} ${mx.toFixed(1)} ${my.toFixed(1)}`
  }
  d += `L${p[p.length - 2]} ${p[p.length - 1]}`
  return d
}

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax
  const dy = by - ay
  const len = dx * dx + dy * dy
  const t = len ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / len)) : 0
  const cx = ax + t * dx
  const cy = ay + t * dy
  return Math.hypot(px - cx, py - cy)
}

/** True when a point falls on (or very near) a stroke. Used by the eraser. */
export function strokeHit(stroke, x, y, radius) {
  const p = stroke.p
  const r = radius + stroke.w / 2
  if (p.length === 2) return Math.hypot(x - p[0], y - p[1]) <= r
  for (let i = 0; i < p.length - 2; i += 2) {
    if (distToSegment(x, y, p[i], p[i + 1], p[i + 2], p[i + 3]) <= r) return true
  }
  return false
}
