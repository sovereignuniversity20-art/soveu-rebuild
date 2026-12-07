import { useState } from 'react'

import { ORGANS } from './SystemWeb'

/**
 * Challenge Board (2026-12-07, Human Body Module 11 capstone).
 * Five community health challenges, each tied to an earlier module. Pick one
 * to see the body systems it touches (drawn as a small web), what scholars
 * already know from the course, questions to investigate, and solution ideas.
 * Nothing is saved; scholars copy their pick onto their own System Web.
 *
 * Every word lives in the block JSON:
 *   { type: 'challengeboard', title, intro, alt,
 *     labels: { pick, from, systems, know, ask, ideas, mapTitle, mapHint, change },
 *     challenges: [{ id, name, module, icon, systems: [{ organ, name, how }],
 *                    know: [..], ask: [..], ideas: [..] }] }
 */

function OrganDot({ organ, size = 40 }) {
  const o = ORGANS[organ]
  return (
    <span
      className="inline-block shrink-0 overflow-hidden rounded-full"
      style={{ width: size, height: size, background: o?.color || '#888', boxShadow: `0 0 0 2px ${o?.color || '#888'}` }}
      aria-hidden="true"
    >
      {o?.image && <img src={o.image} alt="" className="h-full w-full object-cover" />}
    </span>
  )
}

function MiniWeb({ challenge }) {
  const n = challenge.systems.length
  const cx = 160
  const cy = 136
  const r = 92
  const pts = challenge.systems.map((s, i) => {
    const a = (n === 2 ? Math.PI : -Math.PI / 2) + (i / n) * Math.PI * 2
    return { ...s, x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }
  })
  return (
    <svg viewBox={n === 2 ? '0 92 320 100' : '0 0 320 286'} className="block h-auto w-full max-w-[22rem]" aria-hidden="true">
      {pts.map((p) => (
        <line key={`l-${p.organ}`} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="var(--color-gold)" strokeOpacity="0.6" strokeWidth="2" strokeDasharray="5 4" />
      ))}
      <circle cx={cx} cy={cy} r="36" fill="rgba(201,162,75,0.18)" stroke="var(--color-gold)" strokeWidth="2" />
      <text x={cx} y={cy + 5} textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--color-paper)">
        {challenge.short || challenge.name}
      </text>
      {pts.map((p) => {
        const o = ORGANS[p.organ]
        return (
          <g key={p.organ}>
            <clipPath id={`cb-${challenge.id}-${p.organ}`}>
              <circle cx={p.x} cy={p.y} r="22" />
            </clipPath>
            <circle cx={p.x} cy={p.y} r="24" fill={o?.color || '#888'} />
            {o?.image && <image href={o.image} x={p.x - 22} y={p.y - 22} width="44" height="44" clipPath={`url(#cb-${challenge.id}-${p.organ})`} preserveAspectRatio="xMidYMid slice" />}
            <text x={p.x} y={p.y + 38} textAnchor="middle" fontSize="11" fill="var(--color-titanium)">
              {p.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function Section({ title, items, Inline }) {
  return (
    <div>
      <h4 className="mb-1.5 text-sm font-semibold uppercase tracking-wide text-[var(--color-gold)]">{title}</h4>
      <ul className="list-disc space-y-1.5 pl-5 text-base leading-relaxed text-[var(--color-titanium)] marker:text-[var(--color-gold)]">
        {items.map((t, i) => (
          <li key={i}>
            <Inline text={t} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function ChallengeBoard({ block, Inline }) {
  const L = block.labels || {}
  const [pick, setPick] = useState(null)
  const ch = block.challenges.find((c) => c.id === pick)

  return (
    <div className="rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/40 p-4 md:p-5">
      {block.title && <h3 className="mb-2 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <div className="mb-4 text-base leading-relaxed text-[var(--color-titanium)]">
        <Inline text={block.intro} />
      </div>
      <p className="mb-2 text-sm font-semibold text-[var(--color-paper)]">{L.pick}</p>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3" role="group" aria-label={L.pick}>
        {block.challenges.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={pick === c.id}
            onClick={() => setPick(c.id)}
            className={`flex items-center gap-3 rounded-sm px-3 py-2.5 text-left ${pick === c.id ? 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
          >
            <OrganDot organ={c.icon} size={34} />
            <span>
              <span className="block text-sm font-semibold leading-snug">{c.name}</span>
              <span className={`block text-xs ${pick === c.id ? 'text-[var(--color-ink-on-gold)]/80' : 'text-[var(--color-titanium)]'}`}>
                {L.from} {c.module}
              </span>
            </span>
          </button>
        ))}
      </div>

      <div className="mt-5" aria-live="polite">
        {!ch && (
          <p className="text-sm text-[var(--color-titanium)]">
            <Inline text={L.change} />
          </p>
        )}
        {ch && (
          <div className="space-y-6">
            <div>
              <h4 className="mb-1 text-sm font-semibold uppercase tracking-wide text-[var(--color-gold)]">{L.mapTitle}</h4>
              <div className="flex justify-center">
                <MiniWeb challenge={ch} />
              </div>
              <p className="mt-1 text-xs text-[var(--color-titanium)]">
                <Inline text={L.mapHint} />
              </p>
              <p className="sr-only">{block.alt}</p>
            </div>
            <div className="space-y-5">
              <div>
                <h4 className="mb-1.5 text-sm font-semibold uppercase tracking-wide text-[var(--color-gold)]">{L.systems}</h4>
                <ul className="space-y-2">
                  {ch.systems.map((s) => (
                    <li key={s.organ} className="flex gap-3">
                      <OrganDot organ={s.organ} size={30} />
                      <span className="text-base leading-snug text-[var(--color-titanium)]">
                        <span className="font-semibold text-[var(--color-paper)]">{s.name}:</span> <Inline text={s.how} />
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
              <Section title={L.know} items={ch.know} Inline={Inline} />
              <Section title={L.ask} items={ch.ask} Inline={Inline} />
              <Section title={L.ideas} items={ch.ideas} Inline={Inline} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
