import { useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Label the reaction (2026-12-10), Chemistry Module 5, Hero's new
 * "What goes in, what comes out" screen. An animated iron + oxygen -> rust
 * equation; the scholar taps each substance and chooses Reactant or Product.
 * Wrong choices get a gentle hint; when all three are right the feedback
 * line appears. Drawn in code.
 *
 * { type: 'labelreaction', title, hint, items: [{ id, name, icon, color, answer: 'reactant'|'product' }],
 *   labels: { reactant, product, arrow, tryAgain, done } }
 */
export default function LabelReaction({ block, Inline }) {
  const L = block.labels || {}
  const items = block.items || []
  const still = usePrefersReducedMotion()
  const [open, setOpen] = useState(null)
  const [marks, setMarks] = useState({})
  const [miss, setMiss] = useState(null)
  const reactants = items.filter((i) => i.answer === 'reactant')
  const products = items.filter((i) => i.answer === 'product')
  const done = items.every((i) => marks[i.id] === i.answer)

  const choose = (item, a) => {
    if (a === item.answer) {
      setMarks((m) => ({ ...m, [item.id]: a }))
      setMiss(null)
      setOpen(null)
    } else setMiss(item.id)
  }

  const Chip = ({ item }) => {
    const mark = marks[item.id]
    return (
      <div className="flex flex-col items-center">
        <button
          type="button"
          onClick={() => setOpen(open === item.id ? null : item.id)}
          aria-expanded={open === item.id}
          className={`flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 text-2xl transition-all ${mark ? 'border-[var(--color-gold)]' : 'border-dashed border-[var(--color-gold)]/50'}`}
          style={{ background: `${item.color}33`, boxShadow: mark ? `0 0 18px ${item.color}88` : 'none' }}
        >
          <span aria-hidden="true">{item.icon}</span>
          <span className="sr-only">{item.name}</span>
        </button>
        <span className="mt-1 text-base font-semibold text-[var(--color-paper)]">{item.name}</span>
        <span className={`mt-0.5 h-5 text-xs uppercase tracking-[0.14em] ${mark === 'product' ? 'text-[#8bd3a0]' : 'text-[var(--color-gold)]'}`}>{mark ? (mark === 'reactant' ? L.reactant : L.product) : ''}</span>
        {open === item.id && (
          <div className="mt-1 flex flex-col gap-1">
            {['reactant', 'product'].map((a) => (
              <button key={a} type="button" onClick={() => choose(item, a)} className="rounded-sm border border-[var(--color-gold)]/50 px-3 py-1.5 text-sm font-semibold text-[var(--color-paper)]">
                {a === 'reactant' ? L.reactant : L.product}
              </button>
            ))}
            {miss === item.id && <span className="max-w-[8rem] text-center text-xs text-[var(--color-titanium)]">{L.tryAgain}</span>}
          </div>
        )}
      </div>
    )
  }

  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.hint && <p className="mt-1 text-base text-[var(--color-titanium)]">{block.hint}</p>}
      <div className="mt-5 flex flex-nowrap items-start justify-center gap-1.5">
        {reactants.map((it, i) => (
          <div key={it.id} className="flex items-start gap-1.5">
            {i > 0 && <span className="mt-4 text-2xl text-[var(--color-gold)]">+</span>}
            <Chip item={it} />
          </div>
        ))}
        <div className="mt-4 flex flex-col items-center" aria-label={L.arrow}>
          <svg viewBox="0 0 60 24" className="h-7 w-10" aria-hidden="true">
            <path d="M2 12 H50 M42 4 L54 12 L42 20" fill="none" stroke="var(--color-gold)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              {!still && <animate attributeName="stroke-dasharray" values="0 80;80 0" dur="2.4s" repeatCount="indefinite" />}
            </path>
          </svg>
          <span className="text-[10px] uppercase tracking-[0.14em] text-[var(--color-titanium)]">{L.arrow}</span>
        </div>
        {products.map((it) => (
          <Chip key={it.id} item={it} />
        ))}
      </div>
      <p className="mt-4 min-h-[3rem] text-center text-lg text-[var(--color-paper)]" aria-live="polite">
        {done && <Inline text={L.done} />}
      </p>
    </section>
  )
}
