import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Energy hill (2026-12-11), Chemistry Module 7, base44 Screens 4 and 5.
 * Screen 4: "Particle climbing an energy hill", with activation energy and,
 * separately, the energy released (the spec's clarification: they are not
 * the same). Screen 5 (catalyst mode): "Barrier shrinking when catalyst
 * appears": the same push that failed now makes it over, because the
 * catalyst lowers the hill. It adds no energy.
 *
 * { type: 'energyhill', mode: 'activation' | 'catalyst', title,
 *   labels: { energy, push, reactants, products, ea, released, made, back, catalystOn, catalystOff, lowered } }
 */
const R = 30 // reactant energy
const P = 14 // product energy
const PEAK = 86
const PEAK_CAT = 56
const bump = (x) => Math.exp(-(((x - 0.5) / 0.13) ** 2))
const height = (x, peak) => (x < 0.5 ? R + (peak - R) * bump(x) : P + (peak - P) * bump(x))
const X0 = 0.08
const X1 = 0.92
const sx = (x) => 20 + x * 290
const sy = (h) => 186 - h * 1.7

export default function EnergyHill({ block }) {
  const still = usePrefersReducedMotion()
  const L = block.labels || {}
  const catMode = block.mode === 'catalyst'
  const [energy, setEnergy] = useState(40)
  const [cat, setCat] = useState(false)
  const [x, setX] = useState(X0)
  const [result, setResult] = useState(null)
  const raf = useRef(0)
  const peak = catMode && cat ? PEAK_CAT : PEAK
  const reach = R + energy * 0.75

  const path = (pk) => {
    let d = ''
    for (let i = 0; i <= 120; i++) {
      const xx = i / 120
      d += `${i ? 'L' : 'M'}${sx(xx).toFixed(1)} ${sy(height(xx, pk)).toFixed(1)}`
    }
    return d
  }

  const push = () => {
    cancelAnimationFrame(raf.current)
    setResult(null)
    const over = reach >= peak
    // how far up the hill the ball gets
    let stop = 0.5
    if (!over) for (let xx = X0; xx < 0.5; xx += 0.002) if (height(xx, peak) >= reach) ((stop = xx), (xx = 1))
    if (still) {
      setX(over ? X1 : X0)
      setResult(over ? 'made' : 'back')
      return
    }
    const dur = over ? 2000 : 1800
    const t0 = performance.now()
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur)
      const e = k * k * (3 - 2 * k)
      if (over) setX(X0 + (X1 - X0) * e)
      else setX(k < 0.5 ? X0 + (stop - X0) * Math.sin(k * Math.PI) : X0 + (stop - X0) * Math.sin(k * Math.PI))
      if (k < 1) raf.current = requestAnimationFrame(step)
      else setResult(over ? 'made' : 'back')
    }
    raf.current = requestAnimationFrame(step)
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  useEffect(() => {
    setX(X0)
    setResult(null)
  }, [cat, energy])

  const by = sy(height(x, peak)) - 9
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <svg viewBox="0 0 330 200" className="mt-3 w-full rounded-sm bg-[#0c0a1c]" role="img" aria-label={`${L.ea}. ${result === 'made' ? L.made : result === 'back' ? L.back : ''}`}>
        {/* the original hill stays as a ghost when the catalyst lowers it */}
        {catMode && cat && <path d={path(PEAK)} fill="none" stroke="#f5e6d3" strokeOpacity="0.25" strokeDasharray="4 4" strokeWidth="2" />}
        <path d={path(peak)} fill="none" stroke="#e8c879" strokeWidth="3" style={{ transition: still ? 'none' : 'd 600ms ease' }} />
        {/* reach line: how high this push can carry the particle */}
        <line x1={sx(0.02)} x2={sx(0.6)} y1={sy(reach)} y2={sy(reach)} stroke="#9fb7d9" strokeOpacity="0.55" strokeDasharray="3 4" />
        {/* activation energy: reactants to peak */}
        <line x1={sx(0.5)} x2={sx(0.5)} y1={sy(R)} y2={sy(peak) + 4} stroke="#f3d98f" strokeWidth="1.5" markerEnd="url(#eh-up)" />
        <line x1={sx(0.2)} x2={sx(0.56)} y1={sy(R)} y2={sy(R)} stroke="#f5e6d3" strokeOpacity="0.35" strokeDasharray="2 3" />
        {/* energy released: reactants down to products, a different arrow */}
        <line x1={sx(0.88)} x2={sx(0.88)} y1={sy(R)} y2={sy(P) - 4} stroke="#9fb7d9" strokeWidth="1.5" markerEnd="url(#eh-down)" />
        <line x1={sx(0.6)} x2={sx(0.92)} y1={sy(R)} y2={sy(R)} stroke="#f5e6d3" strokeOpacity="0.2" strokeDasharray="2 3" />
        <text x={sx(0.04)} y={sy(R) + 16} fill="#c9c3d8" fontSize="13">
          {L.reactants}
        </text>
        <text x={sx(0.97)} y={sy(P) + 16} fill="#c9c3d8" fontSize="13" textAnchor="end">
          {L.products}
        </text>
        <defs>
          <marker id="eh-up" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill="#f3d98f" />
          </marker>
          <marker id="eh-down" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 Z" fill="#9fb7d9" />
          </marker>
        </defs>
        {/* the particle */}
        <circle cx={sx(x)} cy={by} r="8" fill={result === 'made' ? '#f3d98f' : '#5b6fa8'} stroke="#f5e6d3" strokeWidth="1.5" />
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm text-[var(--color-paper)]/90" aria-hidden="true">
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-0.5 bg-[#f3d98f]" />
          {L.ea}
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-0.5 bg-[#9fb7d9]" />
          {L.released}
        </span>
      </div>
      <label className="mt-4 block text-base text-[var(--color-paper)]">
        {L.energy}
        <input type="range" min="0" max="100" value={energy} onChange={(e) => setEnergy(Number(e.target.value))} className="mt-1 w-full accent-[#d4a574]" />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={push} className="rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)]">
          {L.push}
        </button>
        {catMode && (
          <button
            type="button"
            aria-pressed={cat}
            onClick={() => setCat((c) => !c)}
            className={`rounded-sm border px-4 py-2.5 text-base font-semibold ${cat ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-gold)]' : 'border-[var(--color-gold)]/50 text-[var(--color-paper)]'}`}
          >
            {cat ? L.catalystOff : L.catalystOn}
          </button>
        )}
      </div>
      <p className="mt-3 min-h-[3rem] text-base leading-relaxed text-[var(--color-paper)]/90" aria-live="polite">
        {result === 'made' && (catMode && cat ? L.lowered : L.made)}
        {result === 'back' && L.back}
      </p>
    </section>
  )
}
