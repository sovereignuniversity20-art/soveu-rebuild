import { useState } from 'react'

/**
 * Why it matters (2026-12-09), Chemistry Module 2, after the base44 screen
 * where system icons light up. Tap each tile to light it and read how
 * understanding change helps in that field. Icons drawn in code.
 *
 * { type: 'lightgrid', title, hint, items: [{ key: 'medicine'|'materials'|'environment'|'technology', name, text }] }
 */
const ICONS = {
  medicine: <path d="M20 8h8v12h12v8H28v12h-8V28H8v-8h12z" />,
  materials: <path d="M8 34 24 8l16 26zM14 30h20L24 14z" fillRule="evenodd" />,
  environment: <path d="M24 6C12 16 8 26 12 34c3 6 10 8 12 8s9-2 12-8c4-8 0-18-12-28zm0 10v26" />,
  technology: <path d="M12 12h24v24H12zM18 18h12v12H18zM16 6v6m8-6v6m8-6v6M16 36v6m8-6v6m8-6v6M6 16h6m-6 8h6m-6 8h6M36 16h6m-6 8h6m-6 8h6" fillRule="evenodd" />,
}

export default function LightGrid({ block, Inline }) {
  const [lit, setLit] = useState({})
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.hint && <p className="mt-1 text-base text-[var(--color-titanium)]">{block.hint}</p>}
      <div className="mt-4 grid grid-cols-2 gap-3">
        {(block.items || []).map((it) => {
          const on = !!lit[it.key]
          return (
            <button
              key={it.key}
              type="button"
              aria-pressed={on}
              onClick={() => setLit((l) => ({ ...l, [it.key]: !l[it.key] }))}
              className="flex flex-col items-center rounded-sm border p-4 text-center transition-all duration-500"
              style={{ borderColor: on ? '#d4a574' : 'rgba(212,165,116,0.25)', background: on ? 'rgba(212,165,116,0.1)' : '#0c0a1c', boxShadow: on ? '0 0 24px rgba(212,165,116,0.35)' : 'none' }}
            >
              <svg
                viewBox="0 0 48 48"
                className="h-12 w-12"
                aria-hidden="true"
                fill={it.key === 'environment' || it.key === 'technology' ? 'none' : on ? '#f3c46b' : '#6b6152'}
                stroke={on ? '#f3c46b' : '#6b6152'}
                strokeWidth={it.key === 'environment' || it.key === 'technology' ? 2.5 : 0}
              >
                {ICONS[it.key]}
              </svg>
              <span className="mt-2 font-display text-lg text-[var(--color-paper)]">{it.name}</span>
              {on && (
                <span className="mt-1 text-sm leading-relaxed text-[var(--color-paper)]/85">
                  <Inline text={it.text} />
                </span>
              )}
            </button>
          )
        })}
      </div>
    </section>
  )
}
