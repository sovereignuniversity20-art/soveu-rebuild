import { useState } from 'react'

/**
 * Then and now (2026-12-09), Chemistry Module 2, after the base44 screen
 * where ancient tools morph into modern lab tools. A slider wipes between
 * an ancient scene and a modern one; each pair has a caption.
 *
 * { type: 'thennow', title, labels: { then, now }, pairs: [{ then: { src, alt, credit }, now: { src, alt, credit }, caption }] }
 */
function Credit({ c }) {
  if (!c) return null
  return (
    <a href={c.url} target="_blank" rel="noreferrer" className="hover:text-[var(--color-gold)] hover:underline">
      {c.text}
    </a>
  )
}

export default function ThenNow({ block, Inline }) {
  const [pos, setPos] = useState(50)
  const [i, setI] = useState(0)
  const pairs = block.pairs || []
  const p = pairs[i]
  if (!p) return null
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <div className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-sm bg-[#0c0a1c]">
        <img src={p.now.src} alt={p.now.alt} className="absolute inset-0 h-full w-full object-contain" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <img src={p.then.src} alt={p.then.alt} className="absolute inset-0 h-full w-full bg-[#0c0a1c] object-contain" />
        </div>
        <div aria-hidden="true" className="absolute inset-y-0 w-0.5 bg-[var(--color-gold)]" style={{ left: `${pos}%` }} />
        <span className="absolute left-2 top-2 rounded-sm bg-black/60 px-2 py-0.5 text-xs uppercase tracking-[0.14em] text-[var(--color-gold)]">{block.labels?.then}</span>
        <span className="absolute right-2 top-2 rounded-sm bg-black/60 px-2 py-0.5 text-xs uppercase tracking-[0.14em] text-[var(--color-gold)]">{block.labels?.now}</span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={pos}
        onChange={(e) => setPos(Number(e.target.value))}
        aria-label={`${block.labels?.then} / ${block.labels?.now}`}
        className="mt-3 w-full accent-[#d4a574]"
      />
      <p className="mt-2 text-base leading-relaxed text-[var(--color-paper)]/90">
        <Inline text={p.caption} />
      </p>
      <p className="mt-2 text-xs text-[var(--color-titanium)]">
        <Credit c={p.then.credit} />
        {p.now.credit && (
          <>
            {' · '}
            <Credit c={p.now.credit} />
          </>
        )}
      </p>
      {pairs.length > 1 && (
        <div className="mt-3 flex gap-2">
          {pairs.map((_, k) => (
            <button
              key={k}
              type="button"
              aria-pressed={k === i}
              onClick={() => (setI(k), setPos(50))}
              className={`h-2.5 w-8 rounded-full ${k === i ? 'bg-[var(--color-gold)]' : 'bg-[var(--color-titanium)]/30'}`}
              aria-label={`${k + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  )
}
