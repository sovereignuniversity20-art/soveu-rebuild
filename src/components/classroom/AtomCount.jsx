import { useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'

/**
 * Atoms rearrange (2026-12-09), Chemistry Module 2. Hydrogen and oxygen
 * molecules react to make water: tap React and the same six atoms slide
 * into new partners. A tally under the picture counts each kind of atom
 * before and after, so scholars see that nothing was lost.
 *
 * 2 H2 + O2 -> 2 H2O. Every word lives in the block:
 *   { type: 'atomcount', title, alt, labels: { before, after, react, reset, hydrogen, oxygen, atoms, caption } }
 */
const H_COLOR = '#f5e6d3'
const O_COLOR = '#e0603b'

// Positions of the six atoms (4 H, 2 O) before and after, in a 320 x 170 box.
const BEFORE = [
  { k: 'H', x: 50, y: 60 },
  { k: 'H', x: 80, y: 60 },
  { k: 'H', x: 50, y: 120 },
  { k: 'H', x: 80, y: 120 },
  { k: 'O', x: 215, y: 90 },
  { k: 'O', x: 257, y: 90 },
]
const AFTER = [
  // each water molecule bent at about 104.5 degrees
  { k: 'H', x: 56, y: 108 },
  { k: 'H', x: 134, y: 108 },
  { k: 'H', x: 186, y: 108 },
  { k: 'H', x: 264, y: 108 },
  { k: 'O', x: 95, y: 78 },
  { k: 'O', x: 225, y: 78 },
]
const BONDS_BEFORE = [
  [0, 1],
  [2, 3],
  [4, 5, true],
]
const BONDS_AFTER = [
  [4, 0],
  [4, 1],
  [5, 2],
  [5, 3],
]

export default function AtomCount({ block }) {
  const L = block.labels || {}
  const [after, setAfter] = useState(false)
  const still = usePrefersReducedMotion()
  const pos = after ? AFTER : BEFORE
  const bonds = after ? BONDS_AFTER : BONDS_BEFORE
  const ease = still ? undefined : 'transform 900ms cubic-bezier(0.4, 0, 0.2, 1)'

  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <p className="mt-2 text-sm uppercase tracking-[0.14em] text-[var(--color-gold)]">{after ? L.after : L.before}</p>
      <svg viewBox="0 0 320 170" role="img" aria-label={`${block.alt || ''} ${after ? L.after : L.before}`} className="mt-2 block h-auto w-full rounded-sm bg-[#0c0a1c]">
        <g key={after ? 'a' : 'b'} style={{ animation: still ? undefined : 'bond-in 300ms ease-out 850ms both' }}>
          {bonds.map(([a, b, dbl]) => (
            <g key={`${a}-${b}`}>
              <line x1={pos[a].x} y1={pos[a].y + (dbl ? -4 : 0)} x2={pos[b].x} y2={pos[b].y + (dbl ? -4 : 0)} stroke="#d4a574" strokeWidth="3" />
              {dbl && <line x1={pos[a].x} y1={pos[a].y + 4} x2={pos[b].x} y2={pos[b].y + 4} stroke="#d4a574" strokeWidth="3" />}
            </g>
          ))}
        </g>
        {pos.map((p, i) => (
          <g key={i} style={{ transform: `translate(${p.x}px, ${p.y}px)`, transition: ease }}>
            <circle r={p.k === 'O' ? 19 : 12} fill={p.k === 'O' ? O_COLOR : H_COLOR} />
            <text textAnchor="middle" dy="5" fontSize={p.k === 'O' ? 15 : 12} fontWeight="700" fill={p.k === 'O' ? '#fff' : '#3d2914'}>
              {p.k}
            </text>
          </g>
        ))}
      </svg>
      <table className="mt-4 w-full text-left text-base text-[var(--color-paper)]/90">
        <caption className="sr-only">{L.atoms}</caption>
        <thead>
          <tr className="text-sm text-[var(--color-titanium)]">
            <th className="py-1 font-normal">{L.atoms}</th>
            <th className="py-1 font-normal">{L.beforeShort || L.before}</th>
            <th className="py-1 font-normal">{L.afterShort || L.after}</th>
          </tr>
        </thead>
        <tbody>
          <tr className="border-t border-[var(--color-gold)]/15">
            <td className="py-1.5">{L.hydrogen}</td>
            <td>4</td>
            <td>{after ? 4 : '?'}</td>
          </tr>
          <tr className="border-t border-[var(--color-gold)]/15">
            <td className="py-1.5">{L.oxygen}</td>
            <td>2</td>
            <td>{after ? 2 : '?'}</td>
          </tr>
        </tbody>
      </table>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setAfter((a) => !a)} className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-semibold text-[var(--color-ink-on-gold)]">
          {after ? L.reset : L.react}
        </button>
        {after && L.caption && <p className="text-base text-[var(--color-paper)]/90">{L.caption}</p>}
      </div>
    </section>
  )
}
