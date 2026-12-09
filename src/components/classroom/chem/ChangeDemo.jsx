import { useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Physical or chemical? (2026-12-09), Chemistry Module 2, after the base44
 * screens 3 and 4. Two short demos drawn in code. Physical: a sheet of
 * paper is cut into pieces; zoom in and every piece is still the same
 * paper. Chemical: an iron nail sits in damp air and rust spreads across
 * it, with a glow showing atoms reacting; zoom in and the particles have
 * new partners (iron with oxygen). Tap "Run it" to play each demo.
 *
 * { type: 'changedemo', tabs: { physical, chemical }, run, reset, physical: { caption, zoom }, chemical: { caption, zoom } }
 */
function Paper({ on, still }) {
  const pieces = [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ]
  const t = still ? undefined : 'transform 800ms ease'
  return (
    <g>
      {pieces.map(([c, r], i) => (
        <g
          key={i}
          style={{
            transform: on ? `translate(${(c - 0.5) * 34}px, ${(r - 0.5) * 26}px) rotate(${(i % 2 ? 1 : -1) * 6}deg)` : 'none',
            transformOrigin: `${100 + c * 60}px ${50 + r * 45}px`,
            transition: t,
          }}
        >
          <rect x={70 + c * 60} y={28 + r * 45} width="60" height="45" fill="#f5e6d3" stroke="#d4a574" strokeOpacity="0.5" />
          {[0, 1, 2].map((k) => (
            <line key={k} x1={76 + c * 60} x2={124 + c * 60} y1={38 + r * 45 + k * 11} y2={38 + r * 45 + k * 11} stroke="#bba98a" strokeWidth="1.2" />
          ))}
        </g>
      ))}
      {on && (
        <g>
          <circle cx="270" cy="70" r="40" fill="#0c0a1c" stroke="#d4a574" strokeWidth="2" />
          {[...Array(7)].map((_, i) => (
            <circle key={i} cx={250 + (i % 4) * 13} cy={56 + Math.floor(i / 4) * 16 + (i % 2) * 4} r="5" fill="#f5e6d3" />
          ))}
          <text x="270" y="126" textAnchor="middle" fontSize="11" fill="#d4a574">
            same particles
          </text>
        </g>
      )}
    </g>
  )
}

function Nail({ on, still }) {
  const t = still ? undefined : 'opacity 2200ms ease'
  return (
    <g>
      <rect x="40" y="62" width="170" height="16" rx="3" fill="#9aa3ab" />
      <rect x="30" y="56" width="14" height="28" rx="2" fill="#8a939b" />
      <path d="M210 62 L235 70 L210 78 Z" fill="#9aa3ab" />
      <g style={{ opacity: on ? 1 : 0, transition: t }}>
        <ellipse cx="80" cy="70" rx="26" ry="9" fill="#a14a24" />
        <ellipse cx="135" cy="68" rx="30" ry="8" fill="#b5582b" />
        <ellipse cx="185" cy="72" rx="20" ry="7" fill="#93401f" />
        <ellipse cx="120" cy="70" rx="80" ry="22" fill="#ffb347" opacity="0.12" />
      </g>
      {on && (
        <g>
          <circle cx="285" cy="70" r="40" fill="#0c0a1c" stroke="#d4a574" strokeWidth="2" />
          {[
            [268, 58],
            [300, 58],
            [268, 86],
            [300, 86],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="7" fill="#9aa3ab" />
              <circle cx={x + (i % 2 ? -12 : 12)} cy={y} r="5" fill="#e0603b" />
            </g>
          ))}
          <text x="285" y="126" textAnchor="middle" fontSize="11" fill="#d4a574">
            new partners
          </text>
        </g>
      )}
    </g>
  )
}

export default function ChangeDemo({ block, Inline }) {
  const [tab, setTab] = useState('physical')
  const [on, setOn] = useState(false)
  const still = usePrefersReducedMotion()
  const cur = block[tab] || {}
  const pick = (t) => {
    setTab(t)
    setOn(false)
  }
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <div role="tablist" className="mt-3 flex gap-2">
        {['physical', 'chemical'].map((t) => (
          <button
            key={t}
            role="tab"
            type="button"
            aria-selected={tab === t}
            onClick={() => pick(t)}
            className={`flex-1 rounded-sm border px-3 py-2 text-sm font-semibold ${tab === t ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
          >
            {block.tabs?.[t]}
          </button>
        ))}
      </div>
      <svg viewBox="0 0 340 140" role="img" aria-label={cur.caption} className="mt-4 block h-auto w-full rounded-sm bg-[#120f26]">
        {tab === 'physical' ? <Paper on={on} still={still} /> : <Nail on={on} still={still} />}
      </svg>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => setOn((o) => !o)} className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-semibold text-[var(--color-ink-on-gold)]">
          {on ? block.reset : block.run}
        </button>
      </div>
      <p className="mt-3 text-base leading-relaxed text-[var(--color-paper)]/90">
        <Inline text={on ? cur.zoom : cur.caption} />
      </p>
    </section>
  )
}
