import { useState } from 'react'

/**
 * Primary source viewer (2026-12-10), first used for Norbert Rillieux's 1843
 * patent in Chemistry Module 5. One page at a time, fitted to the screen,
 * with a plain-language note under each page and a link that opens the full
 * page so it can be zoomed and read. Built so the same document can later
 * live in the Library and link back to its class (and the class to it).
 *
 * { type: 'sourcedoc', title, about, pages: [{ src, alt, label, note }], credit: {...},
 *   labels: { page, of, prev, next, full } }
 */
export default function SourceDoc({ block, Inline, Credit }) {
  const L = block.labels || {}
  const pages = block.pages || []
  const [i, setI] = useState(0)
  const p = pages[i]
  if (!p) return null
  const btn = 'rounded-sm border border-[var(--color-gold)]/50 px-4 py-2 text-sm font-semibold text-[var(--color-paper)] disabled:opacity-30'
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.about && (
        <p className="mt-1 text-base leading-relaxed text-[var(--color-paper)]/85">
          <Inline text={block.about} />
        </p>
      )}
      <div className="mt-4 flex items-center justify-between gap-2">
        <button type="button" className={btn} onClick={() => setI(i - 1)} disabled={i === 0}>
          {L.prev}
        </button>
        <span className="text-sm text-[var(--color-titanium)]" aria-live="polite">
          {p.label || `${L.page} ${i + 1} ${L.of} ${pages.length}`}
        </span>
        <button type="button" className={btn} onClick={() => setI(i + 1)} disabled={i === pages.length - 1}>
          {L.next}
        </button>
      </div>
      <a href={p.src} target="_blank" rel="noopener" className="mt-3 block rounded-sm bg-[#f4efe3] p-2" aria-label={`${p.alt}. ${L.full}`}>
        <img src={p.src} alt={p.alt} className="mx-auto max-h-[70vh] w-auto max-w-full object-contain" loading="lazy" />
      </a>
      <p className="mt-2 text-center text-xs text-[var(--color-titanium)]">{L.full}</p>
      {p.note && (
        <p className="mt-3 rounded-sm border-l-2 border-[var(--color-gold)] pl-3 text-base leading-relaxed text-[var(--color-paper)]/90">
          <Inline text={p.note} />
        </p>
      )}
      {Credit && <Credit credit={block.credit} />}
    </section>
  )
}
