import { useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Rate meter (2026-12-11), Chemistry Module 7, base44 Screen 2: "Speedometer
 * moving from slow to fast." Tap a real reaction and the needle swings to
 * how fast it goes, from rust (years) to fireworks (a split second).
 *
 * { type: 'ratemeter', title, prompt, labels: { slow, fast }, examples: [{ name, value (0-1), time, note }] }
 */
export default function RateMeter({ block, Inline }) {
  const still = usePrefersReducedMotion()
  const ex = block.examples || []
  const [i, setI] = useState(null)
  const v = i == null ? 0.05 : ex[i].value
  const angle = -90 + v * 180
  const L = block.labels || {}
  // gauge arc ticks
  const ticks = Array.from({ length: 11 }, (_, k) => -90 + k * 18)
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.prompt && <p className="mt-1 text-base text-[var(--color-paper)]/90">{block.prompt}</p>}
      <div className="mx-auto mt-4 max-w-[22rem]">
        <svg viewBox="0 0 200 120" className="w-full" role="img" aria-label={i == null ? block.prompt : `${ex[i].name}: ${ex[i].time}`}>
          <defs>
            <linearGradient id="rm-arc" x1="0" x2="1">
              <stop offset="0" stopColor="#5b6fa8" />
              <stop offset="0.5" stopColor="#d4a574" />
              <stop offset="1" stopColor="#f3d98f" />
            </linearGradient>
          </defs>
          <path d="M20 105 A80 80 0 0 1 180 105" fill="none" stroke="url(#rm-arc)" strokeWidth="12" strokeLinecap="round" />
          {ticks.map((a) => {
            const r = (a * Math.PI) / 180
            return (
              <line key={a} x1={100 + 64 * Math.sin(r)} y1={105 - 64 * Math.cos(r)} x2={100 + 70 * Math.sin(r)} y2={105 - 70 * Math.cos(r)} stroke="#f5e6d3" strokeOpacity="0.5" strokeWidth="1.2" />
            )
          })}
          <g style={{ transform: `rotate(${angle}deg)`, transformOrigin: '100px 105px', transition: still ? 'none' : 'transform 900ms cubic-bezier(.3,1.4,.5,1)' }}>
            <line x1="100" y1="105" x2="100" y2="40" stroke="#f5e6d3" strokeWidth="3" strokeLinecap="round" />
          </g>
          <circle cx="100" cy="105" r="7" fill="#1e1b4b" stroke="#e8c879" strokeWidth="2" />
          <text x="20" y="119" fill="#c9c3d8" fontSize="9" textAnchor="middle">
            {L.slow}
          </text>
          <text x="180" y="119" fill="#c9c3d8" fontSize="9" textAnchor="middle">
            {L.fast}
          </text>
        </svg>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {ex.map((e, k) => (
          <button
            key={e.name}
            type="button"
            aria-pressed={i === k}
            onClick={() => setI(k)}
            className={`rounded-sm border px-3 py-2.5 text-base font-semibold ${i === k ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
          >
            {e.name}
          </button>
        ))}
      </div>
      <div className="mt-3 min-h-[3.5rem]" aria-live="polite">
        {i != null && (
          <p className="text-base leading-relaxed text-[var(--color-paper)]/90">
            <span className="font-semibold text-[var(--color-gold)]">{ex[i].time}.</span> <Inline text={ex[i].note} />
          </p>
        )}
      </div>
    </section>
  )
}
