import { useCallback, useEffect, useRef, useState } from 'react'

/* Pan and zoom viewer for a hosted map image (Map Room, 2026-12-19).
 * hosted_path "site:image/<name>" opens /media/library/maps/<name>.webp (phones get <name>-s.webp).
 * Drag to move, pinch or wheel to zoom, buttons for zoom and fit. An optional second image
 * (our own line-up, see overlay) fades over the old map with a slider. */

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export default function MapViewer({ item, name, credit, overlay, onClose }) {
  const box = useRef(null)
  const phone = typeof window !== 'undefined' && window.innerWidth < 700
  const src = `/media/library/maps/${name}${phone ? '-s' : ''}.webp`
  const [nat, setNat] = useState(null)
  const [v, setV] = useState({ x: 0, y: 0, k: 1 })
  const [fit, setFit] = useState(1)
  const [fade, setFade] = useState(0.5)
  const pts = useRef(new Map())
  const last = useRef(null)

  const doFit = useCallback(() => {
    if (!nat || !box.current) return
    const r = box.current.getBoundingClientRect()
    const k = Math.min(r.width / nat.w, r.height / nat.h)
    setFit(k)
    setV({ k, x: (r.width - nat.w * k) / 2, y: (r.height - nat.h * k) / 2 })
  }, [nat])
  useEffect(doFit, [doFit])
  useEffect(() => {
    window.addEventListener('resize', doFit)
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('resize', doFit)
      window.removeEventListener('keydown', onKey)
    }
  }, [doFit, onClose])

  const zoomAt = (cx, cy, factor) =>
    setV((p) => {
      const k = clamp(p.k * factor, fit * 0.8, fit * 8)
      const f = k / p.k
      return { k, x: cx - (cx - p.x) * f, y: cy - (cy - p.y) * f }
    })
  const center = () => {
    const r = box.current.getBoundingClientRect()
    return [r.width / 2, r.height / 2]
  }

  const onDown = (e) => {
    if (e.target.closest('button')) return
    box.current.setPointerCapture(e.pointerId)
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    last.current = null
  }
  const onMove = (e) => {
    const m = pts.current
    if (!m.has(e.pointerId)) return
    const prev = m.get(e.pointerId)
    const cur = { x: e.clientX, y: e.clientY }
    if (m.size === 1) {
      setV((p) => ({ ...p, x: p.x + cur.x - prev.x, y: p.y + cur.y - prev.y }))
    } else if (m.size === 2) {
      const other = [...m.entries()].find(([id]) => id !== e.pointerId)[1]
      const d0 = Math.hypot(prev.x - other.x, prev.y - other.y)
      const d1 = Math.hypot(cur.x - other.x, cur.y - other.y)
      const r = box.current.getBoundingClientRect()
      if (d0 > 0) zoomAt((cur.x + other.x) / 2 - r.left, (cur.y + other.y) / 2 - r.top, d1 / d0)
    }
    m.set(e.pointerId, cur)
  }
  const onUp = (e) => pts.current.delete(e.pointerId)
  const onWheel = (e) => {
    const r = box.current.getBoundingClientRect()
    zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0015))
  }

  const btn =
    'inline-flex h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 px-3 text-lg text-[#f1e6cf] backdrop-blur hover:bg-[#0c0b10] disabled:opacity-30'
  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-[#0c0b10] text-[#f1e6cf]" role="dialog" aria-modal="true" aria-label={item.title}>
      <div className="flex items-center justify-between gap-3 px-4 py-2">
        <h2 className="font-serif text-base leading-tight md:text-lg">{item.title}</h2>
        <button type="button" onClick={onClose} className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-[#c9a24b]/55 px-5 text-sm hover:bg-white/5">
          Close
        </button>
      </div>
      <div
        ref={box}
        className="relative min-h-0 flex-1 cursor-grab overflow-hidden active:cursor-grabbing"
        style={{ touchAction: 'none' }}
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onWheel={onWheel}
      >
        {!nat && <p className="absolute inset-0 grid place-items-center text-sm text-[#e3d3ad]">Opening the map</p>}
        <div style={{ position: 'absolute', left: 0, top: 0, transformOrigin: '0 0', transform: `translate3d(${v.x}px, ${v.y}px, 0) scale(${v.k})`, willChange: 'transform' }}>
          <img
            src={src}
            alt={`${item.title}. A scan of the map.`}
            draggable="false"
            onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            className="block max-w-none select-none"
            style={nat ? { width: nat.w, height: nat.h } : undefined}
          />
          {overlay && nat && (
            <img
              src={`/media/library/maps/${overlay}.webp`}
              alt=""
              draggable="false"
              className="pointer-events-none absolute left-0 top-0 max-w-none select-none"
              style={{ width: nat.w, height: nat.h, opacity: fade }}
            />
          )}
        </div>
        <div className="absolute bottom-3 right-3 flex gap-2">
          <button type="button" aria-label="Zoom out" className={btn} onClick={() => zoomAt(...center(), 1 / 1.4)}>
            −
          </button>
          <button type="button" aria-label="Zoom in" className={btn} onClick={() => zoomAt(...center(), 1.4)}>
            +
          </button>
          <button type="button" className={`${btn} text-sm`} onClick={doFit}>
            Fit to screen
          </button>
        </div>
      </div>
      {overlay && (
        <label className="flex items-center gap-3 px-4 py-2 text-sm">
          <span>Old map</span>
          <input type="range" min="0" max="1" step="0.01" value={fade} onChange={(e) => setFade(+e.target.value)} className="flex-1" aria-label="Fade between the old map and the modern map" />
          <span>Modern map</span>
        </label>
      )}
      {credit && <p className="px-4 pb-3 pt-1 text-xs text-[#e3d3ad]">{credit}</p>}
    </div>
  )
}
