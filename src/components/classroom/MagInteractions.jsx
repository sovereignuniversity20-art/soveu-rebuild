import { useMemo, useState } from 'react'

/*
 * Magazine interactions (DRAFT, 2027-01-01).
 * MagCards : a mosaic of big-type tiles. Tap a tile and it opens into a full-width spread. Tiles may carry an image that fades into ink.
 * PullThread : put the steps in order by pulling them along a glowing thread. Right links burn teal to gold, wrong ones fray.
 * Weights on purpose: hairline for structure, 3px for the claim, gold only for the reveal.
 */

const TINTS = ['#12324a', '#3a2a10', '#1d2b4f', '#0f3a3a', '#2b1f3f', '#40230f']
const DISPLAY = 'font-[family-name:var(--font-impact)] uppercase leading-[0.92] tracking-[0.01em]'

export function MagCards({ block }) {
  const [open, setOpen] = useState(null)
  const cards = block.cards || []
  return (
    <section className="my-10">
      {block.title && <h3 className={`${DISPLAY} text-[clamp(2.2rem,10vw,3.8rem)] text-[var(--color-paper)]`}>{block.title}</h3>}
      {block.prompt && <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--color-gold)]">{block.prompt}</p>}
      <div className="mt-5 grid grid-cols-2 gap-1.5">
        {cards.map((c, i) => {
          const on = open === i
          const wide = on || i % 3 === 0 || (i === cards.length - 1 && i % 2 === 0)
          const tint = TINTS[i % TINTS.length]
          return (
            <button
              key={c.front}
              type="button"
              aria-expanded={on}
              onClick={() => setOpen(on ? null : i)}
              className={`group relative overflow-hidden text-left transition-[transform,box-shadow] duration-300 hover:shadow-[0_0_28px_rgba(240,178,76,.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-gold)] ${wide ? 'col-span-2' : ''} ${on ? 'min-h-[22rem]' : wide ? 'min-h-[11rem]' : 'min-h-[11rem]'}`}
              style={{ background: `linear-gradient(150deg, ${tint} 0%, #090c14 92%)` }}
            >
              {c.image && <img src={c.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover opacity-80 transition-transform duration-700 group-hover:scale-105" />}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{ background: c.image ? 'linear-gradient(to top, #090c14 8%, rgba(9,12,20,.15) 70%)' : 'radial-gradient(circle at 85% 10%, rgba(240,178,76,.16), transparent 55%)' }}
              />
              <span aria-hidden="true" className={`${DISPLAY} pointer-events-none absolute -right-1 -top-3 text-[7rem] text-white/[0.07]`}>
                {i + 1}
              </span>
              <span className="relative flex h-full min-h-[inherit] flex-col justify-end p-4">
                <span className={`${DISPLAY} ${on ? 'text-[clamp(2rem,9vw,3.2rem)]' : wide ? 'text-[clamp(1.8rem,8vw,2.8rem)]' : 'text-[clamp(1.3rem,6vw,1.9rem)]'} text-[var(--color-paper)]`}>
                  {c.front}
                </span>
                {on ? (
                  <span className="mt-3 block border-l-[3px] border-[var(--color-gold)] pl-3 font-[family-name:var(--font-body)] text-[17px] normal-case leading-[1.6] tracking-normal text-[var(--color-paper)]/95">
                    {c.back}
                  </span>
                ) : (
                  <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--color-gold)]/80">{c.note || 'Tap to open'}</span>
                )}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

/** a steady scramble so the order is a real task: rotate, then swap the first two */
function scramble(items) {
  const n = items.length
  if (n < 3) return [...items].reverse()
  const k = Math.ceil(n / 2)
  const r = [...items.slice(k), ...items.slice(0, k)]
  ;[r[0], r[1]] = [r[1], r[0]]
  return r
}

export function PullThread({ block }) {
  const correct = block.items
  const start = useMemo(() => scramble(correct), [correct])
  const [order, setOrder] = useState(start)
  const [checked, setChecked] = useState(false)
  const move = (i, d) => {
    setChecked(false)
    setOrder((o) => {
      const j = i + d
      if (j < 0 || j >= o.length) return o
      const n = [...o]
      ;[n[i], n[j]] = [n[j], n[i]]
      return n
    })
  }
  const right = order.map((x, i) => x === correct[i])
  const allRight = right.every(Boolean)
  return (
    <section className="my-12">
      <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-gold)]">Pull the thread</p>
      {block.prompt && <p className={`${DISPLAY} mt-3 text-[clamp(1.7rem,7.5vw,2.6rem)] text-[var(--color-paper)]`}>{block.prompt.replace(' Use the arrows to move them.', '')}</p>}
      <p className="mt-2 text-sm text-[var(--color-titanium)]">Tap the arrows to slide each step along the thread.</p>
      <ol className="relative mt-6">
        <span
          aria-hidden="true"
          className="absolute bottom-6 left-[15px] top-6 w-[2px]"
          style={{ background: checked ? `linear-gradient(to bottom, #2fd6c4, #f0b24c)` : 'linear-gradient(to bottom, rgba(255,255,255,.35), rgba(255,255,255,.08))' }}
        />
        {order.map((item, i) => {
          const state = !checked ? 'idle' : right[i] ? 'ok' : 'off'
          return (
            <li key={item} className="relative flex items-center gap-4 py-3">
              <span
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[12px] font-semibold transition-all duration-500 ${
                  state === 'ok'
                    ? 'scale-110 bg-[#2fd6c4] text-[#07121a] shadow-[0_0_20px_rgba(47,214,196,.7)]'
                    : state === 'off'
                      ? 'border border-dashed border-white/50 bg-[#090c14] text-white/60'
                      : 'border border-white/40 bg-[#090c14] text-white/80'
                }`}
              >
                {i + 1}
              </span>
              <span
                className={`flex-1 font-[family-name:var(--font-impact)] text-[clamp(1.3rem,6vw,1.9rem)] uppercase leading-none transition-opacity duration-500 ${state === 'off' ? 'text-[var(--color-paper)]/45' : 'text-[var(--color-paper)]'}`}
              >
                {item}
              </span>
              <span className="flex flex-col">
                <button
                  type="button"
                  aria-label={`Move ${item} up`}
                  onClick={() => move(i, -1)}
                  disabled={i === 0}
                  className="flex h-6 w-11 items-center justify-center text-[var(--color-gold)] disabled:opacity-20"
                >
                  ▲
                </button>
                <button
                  type="button"
                  aria-label={`Move ${item} down`}
                  onClick={() => move(i, 1)}
                  disabled={i === order.length - 1}
                  className="flex h-6 w-11 items-center justify-center text-[var(--color-gold)] disabled:opacity-20"
                >
                  ▼
                </button>
              </span>
            </li>
          )
        })}
      </ol>
      <button
        type="button"
        onClick={() => setChecked(true)}
        className="mt-4 min-h-[44px] bg-[var(--color-gold)] px-6 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#1d1610] transition hover:brightness-110"
      >
        {block.button || 'Check my order'}
      </button>
      {checked && (
        <div aria-live="polite" className="mt-5 border-l-[3px] pl-4" style={{ borderColor: allRight ? '#2fd6c4' : '#f0b24c' }}>
          <p className={`${DISPLAY} text-[clamp(1.6rem,7vw,2.4rem)] text-[var(--color-paper)]`}>{allRight ? block.revealTitle : 'Some links frayed. Slide them and check again.'}</p>
          {allRight && <p className="mt-2 text-[17px] leading-[1.6] text-[var(--color-paper)]/90">{block.reveal}</p>}
        </div>
      )}
    </section>
  )
}
