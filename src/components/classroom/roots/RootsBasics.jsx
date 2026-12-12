import { useState } from 'react'

import { setLearningLayer, useLearningLayer } from '../../../lib/learningLayer'
import { MODES, useLearnMode } from '../../../lib/learnMode'

/**
 * Small interactive blocks for Roots and Resilience (2026-12-12), from
 * Hero's outline (Module 0 and Module 1): the systems loop, the safety
 * checklist, the systems warm-up, flip cards, the four parts of soil, and
 * the course profile (learning mode and track). Earth palette: deep brown,
 * forest green, clay, sun gold.
 */

const CARD = 'rounded-md border border-[#c9a24b]/35 bg-[#1d1610]/70'
const H = 'font-display text-xl font-semibold text-[var(--color-paper)]'
const BODY = 'text-base leading-relaxed text-[var(--color-titanium)]'
const PILL_ON = 'border-[#e0b85a] bg-[#e0b85a]/15 text-[var(--color-paper)]'
const rich = (t) =>
  String(t)
    .split(/(\*\*[^*]+\*\*)/g)
    .map((p, i) =>
      p.startsWith('**') ? (
        <strong key={i} className="text-[var(--color-paper)]">
          {p.slice(2, -2)}
        </strong>
      ) : (
        p
      )
    )
const PILL_OFF = 'border-white/15 text-[var(--color-titanium)] hover:border-[#e0b85a]/60'

/** { type: 'cycletap', title, prompt, nodes: [{ name, text }], after } */
export function CycleTap({ block }) {
  const [active, setActive] = useState(null)
  const n = block.nodes.length
  return (
    <section className={`${CARD} my-8 p-5`}>
      {block.title && <p className={H}>{block.title}</p>}
      {block.prompt && <p className="mt-1 text-sm text-[var(--color-titanium)]">{block.prompt}</p>}
      <div className="relative mx-auto mt-4 aspect-square w-full max-w-[22rem]">
        <svg viewBox="0 0 200 200" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <circle cx="100" cy="100" r="70" fill="none" stroke="#c9a24b" strokeOpacity="0.45" strokeWidth="1.5" strokeDasharray="4 4" />
          {block.nodes.map((_, i) => {
            const a = ((i + 0.5) / n) * Math.PI * 2 - Math.PI / 2
            const x = 100 + Math.cos(a) * 70
            const y = 100 + Math.sin(a) * 70
            const r = (a * 180) / Math.PI + 90
            return <path key={i} d="M -4 -3 L 3 0 L -4 3" transform={`translate(${x} ${y}) rotate(${r})`} fill="none" stroke="#e0b85a" strokeWidth="1.6" />
          })}
        </svg>
        {block.nodes.map((node, i) => {
          const a = (i / n) * Math.PI * 2 - Math.PI / 2
          return (
            <button
              key={node.name}
              type="button"
              aria-pressed={active === i}
              onClick={() => setActive(i)}
              className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${active === i ? 'border-[#e0b85a] bg-[#e0b85a] text-[#1d1610]' : 'border-[#e0b85a]/60 bg-[#14100b] text-[var(--color-paper)] hover:border-[#e0b85a]'}`}
              style={{ left: `${50 + Math.cos(a) * 35}%`, top: `${50 + Math.sin(a) * 35}%` }}
            >
              {node.name}
            </button>
          )
        })}
      </div>
      <p aria-live="polite" className={`${BODY} mt-2 min-h-[3.5rem] text-center`}>
        {active === null ? 'Tap any part of the loop.' : block.nodes[active].text}
      </p>
      {block.after && <p className="mt-3 text-center font-display text-lg text-[var(--color-paper)]">{block.after}</p>}
    </section>
  )
}

/** { type: 'checklist', title, items: [], button, done } */
export function Checklist({ block }) {
  const [ticked, setTicked] = useState(() => new Set())
  const [ok, setOk] = useState(false)
  const all = ticked.size === block.items.length
  return (
    <section className={`${CARD} my-8 p-5`}>
      {block.title && <p className={H}>{block.title}</p>}
      <ul className="mt-3 space-y-2">
        {block.items.map((item, i) => (
          <li key={i}>
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                className="mt-1 h-5 w-5 shrink-0 accent-[#e0b85a]"
                checked={ticked.has(i)}
                onChange={() =>
                  setTicked((prev) => {
                    const next = new Set(prev)
                    next.has(i) ? next.delete(i) : next.add(i)
                    return next
                  })
                }
              />
              <span className={BODY}>{item}</span>
            </label>
          </li>
        ))}
      </ul>
      <button type="button" disabled={!all} onClick={() => setOk(true)} className="mt-4 rounded-full bg-[#e0b85a] px-5 py-2 text-sm font-semibold text-[#1d1610] disabled:opacity-40">
        {block.button || 'I understand'}
      </button>
      {ok && (
        <p aria-live="polite" className="mt-2 text-sm text-[#a3d39c]">
          {block.done || 'Thank you. Stay safe and have fun.'}
        </p>
      )}
    </section>
  )
}

/** { type: 'orderreveal', title, prompt, items: [], reveal, button } */
export function OrderReveal({ block }) {
  const [order, setOrder] = useState(block.items)
  const [shown, setShown] = useState(false)
  const move = (i, d) =>
    setOrder((o) => {
      const j = i + d
      if (j < 0 || j >= o.length) return o
      const next = [...o]
      ;[next[i], next[j]] = [next[j], next[i]]
      return next
    })
  return (
    <section className={`${CARD} my-8 p-5`}>
      {block.title && <p className={H}>{block.title}</p>}
      {block.prompt && <p className="mt-1 text-sm text-[var(--color-titanium)]">{block.prompt}</p>}
      <ol className="mt-4 space-y-2">
        {order.map((item, i) => (
          <li key={item} className="flex items-center gap-2 rounded border border-white/15 bg-[#14100b] px-3 py-2">
            <span className="w-5 text-sm text-[#e0b85a]">{i + 1}</span>
            <span className="flex-1 text-[var(--color-paper)]">{item}</span>
            <button type="button" aria-label={`Move ${item} up`} onClick={() => move(i, -1)} disabled={i === 0} className="rounded px-2 py-1 text-[#e0b85a] disabled:opacity-30">
              ↑
            </button>
            <button type="button" aria-label={`Move ${item} down`} onClick={() => move(i, 1)} disabled={i === order.length - 1} className="rounded px-2 py-1 text-[#e0b85a] disabled:opacity-30">
              ↓
            </button>
          </li>
        ))}
      </ol>
      <button type="button" onClick={() => setShown(true)} className="mt-4 rounded-full bg-[#e0b85a] px-5 py-2 text-sm font-semibold text-[#1d1610]">
        {block.button || 'Check my order'}
      </button>
      {shown && (
        <p aria-live="polite" className={`${BODY} mt-3`}>
          <strong className="text-[var(--color-paper)]">{block.revealTitle}</strong> {block.reveal}
        </p>
      )}
    </section>
  )
}

/** { type: 'flipcards', title, prompt, cards: [{ front, back, note }] } */
export function FlipCards({ block }) {
  const [open, setOpen] = useState(() => new Set())
  return (
    <section className="my-8">
      {block.title && <p className={H}>{block.title}</p>}
      {block.prompt && <p className="mt-1 text-sm text-[var(--color-titanium)]">{block.prompt}</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {block.cards.map((c, i) => {
          const on = open.has(i)
          return (
            <button
              key={c.front}
              type="button"
              aria-expanded={on}
              onClick={() =>
                setOpen((prev) => {
                  const next = new Set(prev)
                  next.has(i) ? next.delete(i) : next.add(i)
                  return next
                })
              }
              className={`${CARD} min-h-[7.5rem] p-4 text-left transition-colors ${on ? 'border-[#e0b85a]' : 'hover:border-[#e0b85a]/70'}`}
            >
              <span className="block font-display text-lg text-[var(--color-paper)]">{c.front}</span>
              {on ? <span className={`${BODY} mt-2 block text-[0.95rem]`}>{c.back}</span> : <span className="mt-2 block text-xs text-[#e0b85a]">{c.note || 'Tap to flip'}</span>}
            </button>
          )
        })}
      </div>
    </section>
  )
}

/** { type: 'soilparts', title, prompt, parts: [{ name, pct, color, text }], note } */
export function SoilParts({ block }) {
  const [active, setActive] = useState(null)
  let acc = 0
  const arcs = block.parts.map((p) => {
    const start = (acc / 100) * Math.PI * 2 - Math.PI / 2
    acc += p.pct
    const end = (acc / 100) * Math.PI * 2 - Math.PI / 2
    const large = end - start > Math.PI ? 1 : 0
    const pt = (a, r) => `${100 + Math.cos(a) * r} ${100 + Math.sin(a) * r}`
    return `M 100 100 L ${pt(start, 88)} A 88 88 0 ${large} 1 ${pt(end, 88)} Z`
  })
  return (
    <section className={`${CARD} my-8 p-5`}>
      {block.title && <p className={H}>{block.title}</p>}
      {block.prompt && <p className="mt-1 text-sm text-[var(--color-titanium)]">{block.prompt}</p>}
      <div className="mt-4 grid items-center gap-5 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
        <svg viewBox="0 0 200 200" className="mx-auto w-full max-w-[15rem]" role="img" aria-label={block.parts.map((p) => `${p.name} about ${p.pct} percent`).join(', ')}>
          {arcs.map((d, i) => (
            <path
              key={i}
              d={d}
              fill={block.parts[i].color}
              stroke="#14100b"
              strokeWidth="2"
              opacity={active === null || active === i ? 1 : 0.45}
              onClick={() => setActive(i)}
              className="cursor-pointer"
            />
          ))}
        </svg>
        <div>
          <div className="flex flex-wrap gap-2">
            {block.parts.map((p, i) => (
              <button key={p.name} type="button" aria-pressed={active === i} onClick={() => setActive(i)} className={`rounded-full border px-3 py-1.5 text-sm ${active === i ? PILL_ON : PILL_OFF}`}>
                <span className="mr-1.5 inline-block h-2.5 w-2.5 rounded-full align-middle" style={{ background: p.color }} />
                {p.name} {p.pct}%
              </button>
            ))}
          </div>
          <p aria-live="polite" className={`${BODY} mt-3 min-h-[4.5rem]`}>
            {active === null ? 'Tap a part of the soil.' : rich(block.parts[active].text)}
          </p>
          {block.note && <p className="mt-2 text-xs text-[var(--color-titanium)]">{block.note}</p>}
        </div>
      </div>
    </section>
  )
}

/** { type: 'courseprofile', modeTitle, trackTitle, tracks: [{ value, label, line }], summary } */
export function CourseProfile({ block }) {
  const [mode, setMode] = useLearnMode()
  const { layer } = useLearningLayer()
  const track = block.tracks.find((t) => t.value === layer) || block.tracks[0]
  return (
    <section className="my-8 space-y-6">
      <div className={`${CARD} p-5`}>
        <p className={H}>{block.modeTitle}</p>
        <p className="mt-1 text-sm text-[var(--color-titanium)]">{block.modePrompt}</p>
        <div role="radiogroup" aria-label={block.modeTitle} className="mt-3 grid gap-2 sm:grid-cols-3">
          {MODES.map((m) => (
            <button
              key={m.value}
              type="button"
              role="radio"
              aria-checked={mode === m.value}
              onClick={() => setMode(m.value)}
              className={`rounded-md border p-3 text-left ${mode === m.value ? PILL_ON : PILL_OFF}`}
            >
              <span className="block font-semibold text-[var(--color-paper)]">{m.label}</span>
              <span className="mt-1 block text-sm">{m.line}</span>
            </button>
          ))}
        </div>
      </div>
      <div className={`${CARD} p-5`}>
        <p className={H}>{block.trackTitle}</p>
        <p className="mt-1 text-sm text-[var(--color-titanium)]">{block.trackPrompt}</p>
        <div role="radiogroup" aria-label={block.trackTitle} className="mt-3 grid gap-2 sm:grid-cols-2">
          {block.tracks.map((t) => (
            <button
              key={t.value}
              type="button"
              role="radio"
              aria-checked={layer === t.value}
              onClick={() => setLearningLayer(t.value)}
              className={`rounded-md border p-3 text-left ${layer === t.value ? PILL_ON : PILL_OFF}`}
            >
              <span className="block font-semibold text-[var(--color-paper)]">{t.label}</span>
              <span className="mt-1 block text-sm">{t.line}</span>
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="rounded-md border border-[#e0b85a]/50 bg-[#e0b85a]/10 p-4 text-[var(--color-paper)]">
        <strong>Track:</strong> {track.label}. <strong>Mode:</strong> {MODES.find((m) => m.value === mode)?.label || 'not chosen yet'}. {block.summary}
      </p>
    </section>
  )
}

/**
 * { type: 'deepdive', title, text } (Hero's draft: Deep Dive scholars see
 * it open, Foundations scholars can open it). Text keeps **bold**.
 */
export function DeepDive({ block }) {
  const { layer } = useLearningLayer()
  const [open, setOpen] = useState(null)
  const isOpen = open ?? layer === 'explorer'
  const parts = String(block.text).split(/(\*\*[^*]+\*\*)/g)
  return (
    <aside className="my-6 rounded-md border border-dashed border-[#e0b85a]/60 bg-[#e0b85a]/5">
      <button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)} className="flex w-full items-center justify-between gap-3 p-4 text-left">
        <span className="font-display text-lg font-semibold text-[var(--color-paper)]">{block.title}</span>
        <span className="shrink-0 text-sm text-[#e0b85a]">{isOpen ? 'Close' : 'Open'}</span>
      </button>
      {isOpen && (
        <p className={`${BODY} px-4 pb-4`}>
          {parts.map((p, i) =>
            p.startsWith('**') ? (
              <strong key={i} className="text-[var(--color-paper)]">
                {p.slice(2, -2)}
              </strong>
            ) : (
              p
            )
          )}
        </p>
      )}
    </aside>
  )
}

/** { type: 'tapline', title, prompt, points: [{ name, text }], after } A row of tap points along a line. */
export function TapLine({ block }) {
  const [active, setActive] = useState(null)
  const parts = (t) =>
    String(t)
      .split(/(\*\*[^*]+\*\*)/g)
      .map((p, i) =>
        p.startsWith('**') ? (
          <strong key={i} className="text-[var(--color-paper)]">
            {p.slice(2, -2)}
          </strong>
        ) : (
          p
        )
      )
  return (
    <section className={`${CARD} my-8 p-5`}>
      {block.title && <p className={H}>{block.title}</p>}
      {block.prompt && <p className={`${BODY} mt-1`}>{parts(block.prompt)}</p>}
      <div className="relative mt-6 px-2">
        <div className="absolute left-4 right-4 top-[1.1rem] h-0.5 bg-[#e0b85a]/50" aria-hidden="true" />
        <ol className="relative flex justify-between">
          {block.points.map((pt, i) => (
            <li key={pt.name} className="flex w-16 flex-col items-center text-center">
              <button
                type="button"
                aria-pressed={active === i}
                onClick={() => setActive(i)}
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 font-semibold ${active === i ? 'border-[#e0b85a] bg-[#e0b85a] text-[#1d1610]' : 'border-[#e0b85a] bg-[#14100b] text-[var(--color-paper)]'}`}
              >
                {i + 1}
              </button>
              <span className="mt-1 text-xs leading-tight text-[var(--color-paper)]">{pt.name}</span>
            </li>
          ))}
        </ol>
      </div>
      <p aria-live="polite" className={`${BODY} mt-4 min-h-[4rem]`}>
        {active === null ? 'Tap a number.' : <>{parts(`**${block.points[active].name}:** ${block.points[active].text}`)}</>}
      </p>
      {block.after && <p className={`${BODY} mt-3 border-t border-white/10 pt-3`}>{parts(block.after)}</p>}
    </section>
  )
}
