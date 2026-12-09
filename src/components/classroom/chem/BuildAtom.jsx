import { useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'
import { ELEMENTS } from './elements'

/**
 * Build an Atom (2026-12-09), Chemistry Module 3, after the base44 Build an
 * Atom and Inside the Atom screens. Add or remove protons, neutrons and
 * electrons and watch the model change: the number of protons names the
 * element, protons minus electrons gives the charge, and protons plus
 * neutrons gives the mass number. Electrons fill shells of 2, 8, 8 and 2
 * (a simple model that works for the first 20 elements), and circle the
 * nucleus unless motion is reduced.
 *
 * { type: 'buildatom', title, hint, labels: { protons, neutrons, electrons, element, none, charge, neutral, positive, negative, mass, isotope, common, add, remove, caption } }
 */
const MAX = 20
const SHELLS = [2, 8, 8, 2]
// the most common number of neutrons for elements 1 to 20
const COMMON_N = [0, 0, 2, 4, 5, 6, 6, 7, 8, 10, 10, 12, 12, 14, 14, 16, 16, 18, 22, 20, 20]
const P = '#e0603b'
const N = '#9aa3ab'
const E = '#7dd3fc'

function shellsFor(e) {
  const out = []
  let left = e
  for (const cap of SHELLS) {
    if (left <= 0) break
    out.push(Math.min(cap, left))
    left -= cap
  }
  return out
}

function Nucleus({ p, n }) {
  // interleave protons and neutrons, then pack them in a spiral so they look like a ball
  const kinds = []
  let a = p
  let b = n
  while (a > 0 || b > 0) {
    if (a > 0 && (a >= b || b === 0)) {
      kinds.push('p')
      a--
    }
    if (b > 0) {
      kinds.push('n')
      b--
    }
  }
  return (
    <g>
      {kinds
        .map((kind, i) => ({ kind, x: Math.cos(i * 2.4) * 4.2 * Math.sqrt(i), y: Math.sin(i * 2.4) * 4.2 * Math.sqrt(i) }))
        .reverse()
        .map((d, i) => (
          <circle key={i} cx={150 + d.x} cy={150 + d.y} r="5.2" fill={d.kind === 'p' ? P : N} stroke="#0c0a1c" strokeWidth="0.8" />
        ))}
    </g>
  )
}

export default function BuildAtom({ block }) {
  const L = block.labels || {}
  const still = usePrefersReducedMotion()
  const [p, setP] = useState(6)
  const [n, setN] = useState(6)
  const [e, setE] = useState(6)
  const el = p > 0 ? ELEMENTS[p - 1] : null
  const charge = p - e
  const shells = shellsFor(e)

  const Counter = ({ label, value, set, color, max }) => (
    <div className="flex items-center justify-between gap-3 rounded-sm border border-[var(--color-gold)]/20 px-3 py-2">
      <span className="flex items-center gap-2 text-base text-[var(--color-paper)]">
        <span className="inline-block h-3.5 w-3.5 rounded-full" style={{ background: color }} aria-hidden="true" />
        {label}
      </span>
      <span className="flex items-center gap-2">
        <button
          type="button"
          aria-label={`${L.remove} ${label}`}
          disabled={value <= 0}
          onClick={() => set(value - 1)}
          className="h-9 w-9 rounded-sm border border-[var(--color-gold)]/40 text-lg text-[var(--color-paper)] disabled:opacity-30"
        >
          −
        </button>
        <span className="w-6 text-center font-semibold text-[var(--color-paper)]" aria-live="polite">
          {value}
        </span>
        <button
          type="button"
          aria-label={`${L.add} ${label}`}
          disabled={value >= max}
          onClick={() => set(value + 1)}
          className="h-9 w-9 rounded-sm border border-[var(--color-gold)]/40 text-lg text-[var(--color-paper)] disabled:opacity-30"
        >
          +
        </button>
      </span>
    </div>
  )

  const chargeText = charge === 0 ? L.neutral : charge > 0 ? L.positive?.replace('{n}', charge) : L.negative?.replace('{n}', -charge)
  const isotope = el && p <= 20 && n !== COMMON_N[p]

  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.hint && <p className="mt-1 text-base text-[var(--color-titanium)]">{block.hint}</p>}
      <div className="mt-4 grid gap-5 md:grid-cols-2 md:items-center">
        <svg
          viewBox="0 0 300 300"
          role="img"
          aria-label={`${el ? el.name : L.none}: ${p} ${L.protons}, ${n} ${L.neutrons}, ${e} ${L.electrons}`}
          className="block h-auto w-full rounded-sm bg-[#0c0a1c]"
        >
          {shells.map((count, s) => {
            const r = 48 + s * 26
            return (
              <g key={s}>
                <circle cx="150" cy="150" r={r} fill="none" stroke="#d4a574" strokeOpacity="0.3" strokeDasharray="3 4" />
                <g style={{ transformOrigin: '150px 150px', animation: still ? undefined : `atom-orbit ${8 + s * 4}s linear infinite` }}>
                  {Array.from({ length: count }, (_, k) => {
                    const a = (k / count) * Math.PI * 2 + s
                    return <circle key={k} cx={150 + Math.cos(a) * r} cy={150 + Math.sin(a) * r} r="5" fill={E} style={{ filter: `drop-shadow(0 0 4px ${E})` }} />
                  })}
                </g>
              </g>
            )
          })}
          <Nucleus p={p} n={n} />
        </svg>
        <div className="space-y-2">
          <Counter label={L.protons} value={p} set={setP} color={P} max={MAX} />
          <Counter label={L.neutrons} value={n} set={setN} color={N} max={24} />
          <Counter label={L.electrons} value={e} set={setE} color={E} max={MAX} />
          <div className="rounded-sm border border-[var(--color-gold)]/40 bg-[var(--color-gold)]/5 p-3 text-base text-[var(--color-paper)]/90" aria-live="polite">
            <p className="font-display text-2xl text-[var(--color-paper)]">{el ? `${el.name} (${el.symbol})` : L.none}</p>
            {el && (
              <>
                <p className="mt-1">{chargeText}</p>
                <p className="mt-1">
                  {L.mass}: {p + n}
                </p>
                <p className="mt-1 text-sm text-[var(--color-titanium)]">{isotope ? L.isotope?.replace('{name}', el.name) : L.common}</p>
              </>
            )}
          </div>
        </div>
      </div>
      {L.caption && <p className="mt-4 text-base text-[var(--color-paper)]/90">{L.caption}</p>}
    </section>
  )
}
