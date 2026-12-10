import { useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Everything is matter (2026-12-09), Chemistry Module 2 opening, after the
 * base44 screen where everyday objects dissolve into particles. Tap an
 * object (a bar of soap, a drop of water, a puff of air) and it breaks
 * apart into the particles it is made of. Drawn in code.
 *
 * Module 3 adds gold, iron (elements) and salt (a compound, two colors of atom).
 *
 * { type: 'matterzoom', title, hint, items: [{ key: 'soap'|'water'|'air'|'gold'|'iron'|'salt', name, caption }] }
 */
const SHAPES = {
  soap: { color: '#b08a63', test: (x, y) => x > 18 && x < 102 && y > 38 && y < 82, gap: 8 },
  water: { color: '#60a5fa', test: (x, y) => (x - 60) ** 2 + (y - 70) ** 2 < 26 ** 2 || (y < 70 && y > 22 && Math.abs(x - 60) < (y - 22) * 0.55), gap: 7 },
  // Module 3: an element (gold ring, iron nail) next to a compound (salt grain, two kinds of atom).
  gold: { color: '#e8b64c', test: (x, y) => { const r = (x - 60) ** 2 + (y - 62) ** 2; return r < 40 ** 2 && r > 24 ** 2 }, gap: 7 },
  iron: { color: '#9aa3ab', test: (x, y) => (y > 18 && y < 30 && Math.abs(x - 60) < 22) || (y >= 30 && y < 92 && Math.abs(x - 60) < 8) || (y >= 92 && y < 104 && Math.abs(x - 60) < 8 - (y - 92) * 0.6), gap: 6 },
  salt: { colors: ['#c4b5fd', '#8bd3a0'], test: (x, y) => x > 26 && x < 94 && y > 28 && y < 96, gap: 9 },
  air: { color: '#c4b5fd', test: (x, y) => (x - 45) ** 2 / 900 + (y - 60) ** 2 / 400 < 1 || (x - 78) ** 2 / 600 + (y - 55) ** 2 / 300 < 1, gap: 9 },
}

function dotsFor(key) {
  const s = SHAPES[key]
  const out = []
  for (let y = 10; y < 110; y += s.gap) for (let x = 6; x < 114; x += s.gap) if (s.test(x, y)) out.push([x, y, s.colors ? s.colors[(Math.round(x / s.gap) + Math.round(y / s.gap)) % 2] : s.color])
  return out
}
const DOTS = Object.fromEntries(Object.keys(SHAPES).map((k) => [k, dotsFor(k)]))

function Item({ item }) {
  const [open, setOpen] = useState(false)
  const still = usePrefersReducedMotion()
  const s = SHAPES[item.key]
  const dots = DOTS[item.key]
  const spread = item.key === 'air' ? 2.2 : item.key === 'water' ? 1.35 : 1.12
  return (
    <button
      type="button"
      aria-pressed={open}
      onClick={() => setOpen((o) => !o)}
      className="group flex flex-col items-center rounded-sm border border-[var(--color-gold)]/25 bg-[#0c0a1c] p-3 text-center transition-colors hover:border-[var(--color-gold)]/60"
    >
      <svg viewBox="0 0 120 120" className="h-auto w-full max-w-[10rem]" aria-hidden="true">
        {dots.map(([x, y, fill], i) => {
          const dx = (x - 60) * (spread - 1) + (open && item.key === 'air' ? Math.sin(i * 7) * 6 : 0)
          const dy = (y - 60) * (spread - 1) + (open && item.key === 'air' ? Math.cos(i * 5) * 6 : 0)
          return (
            <circle
              key={i}
              cx={x}
              cy={y}
              r={open ? s.gap * 0.32 : s.gap * 0.62}
              fill={fill}
              style={{ transform: open ? `translate(${dx}px, ${dy}px)` : 'none', transition: still ? undefined : `transform 700ms ease ${i * 6}ms, r 500ms ease` }}
            />
          )
        })}
      </svg>
      <span className="mt-2 font-display text-lg text-[var(--color-paper)]">{item.name}</span>
      <span className="mt-1 text-sm text-[var(--color-titanium)]">{open ? item.caption : ' '}</span>
    </button>
  )
}

export default function MatterZoom({ block }) {
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.hint && <p className="mt-1 text-base text-[var(--color-titanium)]">{block.hint}</p>}
      <div className="mt-4 grid grid-cols-3 gap-3">
        {(block.items || []).map((it) => (
          <Item key={it.key} item={it} />
        ))}
      </div>
    </section>
  )
}
