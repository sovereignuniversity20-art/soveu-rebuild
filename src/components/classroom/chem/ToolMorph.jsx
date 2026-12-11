import { useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'
import SystemIcon from './SystemIcons'

/**
 * Tool morph (2026-12-10), Chemistry Module 6, base44 Screen 7 ("Ancient
 * tools morph into modern technology"). One pair per system from the
 * module: slide or tap to turn the Kemet tool into the tool we use now, with
 * a line on the chemistry that connects them.
 *
 * { type: 'toolmorph', title, text, labels: { then, now, slider }, pairs: [{ then: { icon, name }, now: { icon, name }, caption }] }
 */
export default function ToolMorph({ block, Inline }) {
  const still = usePrefersReducedMotion()
  const pairs = block.pairs || []
  const [i, setI] = useState(0)
  const [t, setT] = useState(0) // 0 = then, 100 = now
  const p = pairs[i]
  if (!p) return null
  const k = t / 100
  const L = block.labels || {}
  const ease = still ? 'none' : 'opacity 400ms ease, transform 400ms ease, filter 400ms ease'
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.text && (
        <div className="mt-2 whitespace-pre-line text-lg leading-relaxed text-[var(--color-paper)]">
          <Inline text={block.text} />
        </div>
      )}
      <div className="relative mt-4 flex aspect-[16/9] items-center justify-center overflow-hidden rounded-sm bg-[radial-gradient(ellipse_at_50%_60%,#2b2766,#0e0c2a_70%)] text-[var(--color-gold)]">
        <div className="absolute flex flex-col items-center" style={{ opacity: 1 - k, transform: `scale(${1 - 0.25 * k})`, filter: `blur(${k * 4}px)`, transition: ease }} aria-hidden={k > 0.5}>
          <SystemIcon name={p.then.icon} className="h-28 w-28" strokeWidth={1.8} />
          <span className="mt-2 text-base font-semibold text-[var(--color-paper)]">{p.then.name}</span>
        </div>
        <div className="absolute flex flex-col items-center" style={{ opacity: k, transform: `scale(${0.75 + 0.25 * k})`, filter: `blur(${(1 - k) * 4}px)`, transition: ease }} aria-hidden={k <= 0.5}>
          <SystemIcon name={p.now.icon} className="h-28 w-28" strokeWidth={1.8} />
          <span className="mt-2 text-base font-semibold text-[var(--color-paper)]">{p.now.name}</span>
        </div>
        <span className="absolute left-2 top-2 rounded-sm bg-black/50 px-2 py-0.5 text-xs uppercase tracking-[0.14em] text-[var(--color-gold)]">{L.then}</span>
        <span className="absolute right-2 top-2 rounded-sm bg-black/50 px-2 py-0.5 text-xs uppercase tracking-[0.14em] text-[var(--color-gold)]">{L.now}</span>
      </div>
      <div className="mt-3 flex items-center gap-3">
        <button type="button" onClick={() => setT(0)} className="text-sm font-semibold text-[var(--color-gold)]">
          {L.then}
        </button>
        <input type="range" min="0" max="100" value={t} onChange={(e) => setT(Number(e.target.value))} aria-label={`${p.then.name} / ${p.now.name}`} className="w-full accent-[#d4a574]" />
        <button type="button" onClick={() => setT(100)} className="text-sm font-semibold text-[var(--color-gold)]">
          {L.now}
        </button>
      </div>
      <p className="mt-3 text-base leading-relaxed text-[var(--color-paper)]/90">
        <Inline text={p.caption} />
      </p>
      {pairs.length > 1 && (
        <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={L.pairs}>
          {pairs.map((q, n) => (
            <button
              key={n}
              type="button"
              aria-pressed={n === i}
              onClick={() => {
                setI(n)
                setT(0)
              }}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-semibold ${n === i ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
            >
              <SystemIcon name={q.then.icon} className="h-5 w-5" />
              {q.then.name}
            </button>
          ))}
        </div>
      )}
    </section>
  )
}
