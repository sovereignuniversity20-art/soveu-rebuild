import { useRef, useState } from 'react'
import { SKETCH_W, SKETCH_H, strokePath, strokeHit } from '../../lib/sketch'

/**
 * The drawing layer shared by the scholar notepad and the module whiteboard
 * (2026-12-03). It is transparent: the paper or board underneath is drawn by
 * the parent, and this sits on top at the same 4:3 shape.
 *
 * Pointer events cover a finger, a stylus and a mouse alike. While drawing
 * is on, `touch-action: none` stops the page from scrolling under a finger;
 * scholars scroll by touching outside the drawing area.
 *
 * Read-only when `onChange` is not given (vault view, scholars' view of a
 * board): then it is a plain picture with `label` as its description.
 */
export default function SketchSurface({ strokes = [], onChange, color = '#1f2240', width = 5, eraser = false, label }) {
  const svgRef = useRef(null)
  const active = useRef(null)
  const [live, setLive] = useState(null)
  const editable = typeof onChange === 'function'

  function pointFrom(e) {
    const r = svgRef.current.getBoundingClientRect()
    const x = Math.round(((e.clientX - r.left) / r.width) * SKETCH_W)
    const y = Math.round(((e.clientY - r.top) / r.height) * SKETCH_H)
    return [Math.max(0, Math.min(SKETCH_W, x)), Math.max(0, Math.min(SKETCH_H, y))]
  }

  function eraseAt(x, y) {
    const kept = strokes.filter((s) => !strokeHit(s, x, y, 14))
    if (kept.length !== strokes.length) onChange(kept)
  }

  function handleDown(e) {
    if (!editable || (e.pointerType === 'mouse' && e.button !== 0)) return
    e.preventDefault()
    svgRef.current.setPointerCapture?.(e.pointerId)
    const [x, y] = pointFrom(e)
    if (eraser) {
      active.current = { eraser: true }
      eraseAt(x, y)
      return
    }
    active.current = { c: color, w: width, p: [x, y] }
    setLive({ ...active.current })
  }

  function handleMove(e) {
    const cur = active.current
    if (!cur) return
    const events = e.nativeEvent.getCoalescedEvents?.() || [e]
    for (const ev of events) {
      const [x, y] = pointFrom(ev)
      if (cur.eraser) {
        eraseAt(x, y)
        continue
      }
      const n = cur.p.length
      if (Math.hypot(x - cur.p[n - 2], y - cur.p[n - 1]) >= 3) cur.p.push(x, y)
    }
    if (!cur.eraser) setLive({ ...cur, p: cur.p.slice() })
  }

  function handleUp() {
    const cur = active.current
    active.current = null
    setLive(null)
    if (cur && !cur.eraser && cur.p.length >= 2) onChange([...strokes, cur])
  }

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${SKETCH_W} ${SKETCH_H}`}
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      style={editable ? { touchAction: 'none', cursor: eraser ? 'cell' : 'crosshair' } : undefined}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      onPointerDown={editable ? handleDown : undefined}
      onPointerMove={editable ? handleMove : undefined}
      onPointerUp={editable ? handleUp : undefined}
      onPointerCancel={editable ? handleUp : undefined}
      onLostPointerCapture={editable ? handleUp : undefined}
    >
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {strokes.map((s, i) => (
          <path key={i} d={strokePath(s.p)} stroke={s.c} strokeWidth={s.w} />
        ))}
        {live && <path d={strokePath(live.p)} stroke={live.c} strokeWidth={live.w} />}
      </g>
    </svg>
  )
}

/**
 * The pen box under a drawing area: colour swatches, eraser, undo, clear.
 * `inks` is [{ color, name }]. Names are spoken by screen readers.
 */
export function SketchTools({ inks, color, eraser, onPick, onEraser, onUndo, onClear, canUndo, hasStrokes, tone = 'paper' }) {
  const ring = tone === 'board' ? 'ring-[#1d2433]' : 'ring-[#1f2240]'
  return (
    <div className="flex flex-wrap items-center gap-2">
      {inks.map((ink) => {
        const on = !eraser && color === ink.color
        return (
          <button
            key={ink.color}
            type="button"
            onClick={() => onPick(ink.color)}
            aria-label={`${ink.name} pen`}
            aria-pressed={on}
            className={`h-8 w-8 rounded-full border-2 border-white/80 shadow-sm transition-transform ${on ? `scale-110 ring-2 ${ring} ring-offset-1` : 'hover:scale-105'}`}
            style={{ background: ink.color }}
          />
        )
      })}
      <button
        type="button"
        onClick={onEraser}
        aria-pressed={eraser}
        className={`ml-1 rounded-sm border px-3 py-1.5 text-xs ${eraser ? 'border-[#1f2240] bg-[#1f2240] text-white' : 'border-[#1f2240]/30 text-[#1f2240] hover:border-[#1f2240]/60'}`}
      >
        Eraser
      </button>
      <button
        type="button"
        onClick={onUndo}
        disabled={!canUndo}
        className="rounded-sm border border-[#1f2240]/30 px-3 py-1.5 text-xs text-[#1f2240] hover:border-[#1f2240]/60 disabled:opacity-35"
      >
        Undo
      </button>
      <button
        type="button"
        onClick={onClear}
        disabled={!hasStrokes}
        className="rounded-sm border border-[#1f2240]/30 px-3 py-1.5 text-xs text-[#1f2240] hover:border-[#1f2240]/60 disabled:opacity-35"
      >
        Clear
      </button>
    </div>
  )
}

/**
 * Strokes plus an undo history. Erasing and clearing can be undone too,
 * because every change keeps the drawing as it was before.
 */
export function useSketchState(initial = []) {
  const [strokes, setStrokes] = useState(initial)
  const [past, setPast] = useState([])
  function change(next) {
    setPast((p) => [...p.slice(-59), strokes])
    setStrokes(next)
  }
  function undo() {
    if (!past.length) return
    setStrokes(past[past.length - 1])
    setPast(past.slice(0, -1))
  }
  function reset(next = []) {
    setStrokes(next)
    setPast([])
  }
  return { strokes, change, undo, clear: () => change([]), reset, canUndo: past.length > 0 }
}
