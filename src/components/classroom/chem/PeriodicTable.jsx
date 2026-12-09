import { useState } from 'react'

import { CATEGORIES, ELEMENTS } from './elements'

/**
 * The periodic table (2026-12-09), Chemistry Module 3, after the base44
 * clickable table. Every one of the 118 elements can be tapped: it shows
 * the symbol, name, atomic number (its number of protons) and family, and
 * for the elements scholars meet most often, what it is like and where
 * they find it in everyday life. On phones the table scrolls sideways.
 *
 * { type: 'periodictable', title, hint, labels: { number, family, uses, more },
 *   start: 'O', featured: { [symbol]: { icon, about, uses } } }
 */
export default function PeriodicTable({ block, Inline }) {
  const featured = block.featured || {}
  const L = block.labels || {}
  const [sel, setSel] = useState(block.start || 'O')
  const el = ELEMENTS.find((e) => e.symbol === sel)
  const info = featured[sel]
  const cat = CATEGORIES[el.category]

  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-4 md:p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.hint && <p className="mt-1 text-base text-[var(--color-titanium)]">{block.hint}</p>}

      {/* the chosen element */}
      <div className="mt-4 flex gap-4 rounded-sm border p-4" style={{ borderColor: cat.color, background: `${cat.color}14` }} role="status">
        <div className="flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-sm border-2" style={{ borderColor: cat.color }}>
          <span className="text-xs text-[var(--color-titanium)]">{el.z}</span>
          <span className="font-display text-4xl leading-none text-[var(--color-paper)]">{el.symbol}</span>
          <span className="mt-1 text-[11px] text-[var(--color-paper)]/80">{el.name}</span>
        </div>
        <div className="min-w-0 text-base leading-relaxed text-[var(--color-paper)]/90">
          <p className="font-display text-2xl text-[var(--color-paper)]">
            {info?.icon && (
              <span aria-hidden="true" className="mr-2">
                {info.icon}
              </span>
            )}
            {el.name}
          </p>
          <p className="text-sm text-[var(--color-titanium)]">
            {L.number} {el.z} · {L.family}: {cat.label}
          </p>
          {info ? (
            <>
              <p className="mt-2">
                <Inline text={info.about} />
              </p>
              {info.uses && (
                <p className="mt-1">
                  <span className="font-semibold text-[var(--color-gold)]">{L.uses} </span>
                  <Inline text={info.uses} />
                </p>
              )}
            </>
          ) : (
            <p className="mt-2 text-[var(--color-paper)]/80">{L.more?.replace('{n}', el.z).replace('{name}', el.name)}</p>
          )}
        </div>
      </div>

      {/* the table */}
      <div className="mt-4 overflow-x-auto pb-2">
        <div className="grid min-w-[640px] gap-[3px]" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))', gridTemplateRows: 'repeat(7, auto) 10px repeat(2, auto)' }}>
          {ELEMENTS.map((e) => {
            const c = CATEGORIES[e.category]
            const on = e.symbol === sel
            return (
              <button
                key={e.z}
                type="button"
                aria-pressed={on}
                aria-label={`${e.name}, element ${e.z}`}
                onClick={() => setSel(e.symbol)}
                className="relative flex aspect-square flex-col items-center justify-center rounded-[3px] text-[10px] leading-none transition-transform hover:scale-110 hover:z-10 md:text-xs"
                style={{
                  gridColumn: e.col,
                  gridRow: e.row >= 9 ? e.row : e.row,
                  background: on ? c.color : `${c.color}33`,
                  color: on ? '#14110c' : '#f5efe3',
                  outline: featured[e.symbol] && !on ? `1px solid ${c.color}` : 'none',
                  boxShadow: on ? `0 0 14px ${c.color}` : 'none',
                }}
              >
                <span className="absolute left-0.5 top-0.5 text-[7px] opacity-70">{e.z}</span>
                <span className="font-semibold">{e.symbol}</span>
              </button>
            )
          })}
          <span aria-hidden="true" style={{ gridColumn: '1 / -1', gridRow: 8 }} />
        </div>
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-titanium)]">
        {Object.entries(CATEGORIES).map(([k, c]) => (
          <li key={k} className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-sm" style={{ background: c.color }} />
            {c.label}
          </li>
        ))}
      </ul>
    </section>
  )
}
