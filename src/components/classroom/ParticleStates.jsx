import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'

/**
 * States of matter (2026-12-09), Chemistry Module 2. Tap Solid, Liquid or
 * Gas to watch the same particles change how they move: locked in a grid
 * and shaking in place, sliding past each other at the bottom of the box,
 * or flying apart to fill it. Drawn in code; with reduced motion the
 * particles hold still in each arrangement.
 *
 * Every word lives in the block:
 *   { type: 'particlestates', title, alt, states: [{ key: 'solid'|'liquid'|'gas', name, motion, examples }] }
 */
const W = 320
const H = 220
const N = 30
const R = 9

function home(i) {
  // solid grid: 6 by 5, packed tight
  const col = i % 6
  const row = Math.floor(i / 6)
  return { x: 85 + col * 30, y: 70 + row * 30 }
}

export default function ParticleStates({ block, Inline }) {
  const states = block.states || []
  const [key, setKey] = useState(states[0]?.key || 'solid')
  const still = usePrefersReducedMotion()
  const dots = useRef([])
  const sim = useRef(null)

  if (!sim.current) {
    sim.current = Array.from({ length: N }, (_, i) => {
      const h = home(i)
      return { ...h, vx: 0, vy: 0, seed: i * 1.7 }
    })
  }

  useEffect(() => {
    const ps = sim.current
    // starting positions and speeds for each state
    ps.forEach((p, i) => {
      if (key === 'liquid') {
        p.x = 50 + (i % 10) * 24 + (Math.floor(i / 10) % 2) * 12
        p.y = 140 + Math.floor(i / 10) * 20
        p.vx = Math.cos(p.seed) * 0.9
        p.vy = Math.sin(p.seed) * 0.4
      } else if (key === 'gas') {
        p.vx = Math.cos(p.seed * 3) * 2.6
        p.vy = Math.sin(p.seed * 3) * 2.6
      }
    })
    let raf
    let t = 0
    const step = () => {
      t += 1
      ps.forEach((p, i) => {
        if (key === 'solid') {
          const h = home(i)
          const j = still ? 0 : 1.6
          p.x = h.x + Math.sin(t * 0.35 + p.seed * 5) * j
          p.y = h.y + Math.cos(t * 0.31 + p.seed * 7) * j
        } else {
          if (!still) {
            p.x += p.vx
            p.y += p.vy
            if (key === 'liquid') p.vy += 0.05 // liquids settle to the bottom
            const top = key === 'liquid' ? 120 : R + 6
            if (p.x < R + 6 || p.x > W - R - 6) p.vx *= -1
            if (p.y > H - R - 6) {
              p.vy = -Math.abs(p.vy) * (key === 'liquid' ? 0.6 : 1)
              p.y = H - R - 6
            }
            if (p.y < top) p.vy = Math.abs(p.vy)
            if (key === 'liquid') {
              p.vx += Math.sin(t * 0.05 + p.seed) * 0.02
              p.vx = Math.max(-1.2, Math.min(1.2, p.vx))
            }
            p.x = Math.max(R + 6, Math.min(W - R - 6, p.x))
          } else if (key === 'gas') {
            p.x = 20 + ((i * 53) % 280)
            p.y = 20 + ((i * 37) % 180)
          }
        }
        if (key !== 'solid' && !still) {
          // particles bump instead of overlapping
          for (let j = i + 1; j < ps.length; j++) {
            const q = ps[j]
            const dx = q.x - p.x
            const dy = q.y - p.y
            const d2 = dx * dx + dy * dy
            const min = R * 2
            if (d2 > 0 && d2 < min * min) {
              const d = Math.sqrt(d2)
              const push = (min - d) / 2
              const ux = dx / d
              const uy = dy / d
              p.x -= ux * push
              p.y -= uy * push
              q.x += ux * push
              q.y += uy * push
              if (key === 'gas') {
                const t1 = p.vx
                p.vx = q.vx
                q.vx = t1
                const t2 = p.vy
                p.vy = q.vy
                q.vy = t2
              }
            }
          }
        }
        const el = dots.current[i]
        if (el) el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)
      })
      if (!still) raf = requestAnimationFrame(step)
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [key, still])

  const current = states.find((s) => s.key === key) || states[0]
  const color = { solid: '#7dd3fc', liquid: '#60a5fa', gas: '#c4b5fd' }[key]

  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <div role="tablist" aria-label={block.title} className="mt-3 flex gap-2">
        {states.map((s) => (
          <button
            key={s.key}
            role="tab"
            type="button"
            aria-selected={s.key === key}
            onClick={() => setKey(s.key)}
            className={`flex-1 rounded-sm border px-3 py-2 text-sm font-semibold transition-colors ${
              s.key === key
                ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]'
                : 'border-[var(--color-gold)]/40 text-[var(--color-paper)] hover:bg-[var(--color-gold)]/10'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-center">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${block.alt || ''} ${current?.name || ''}: ${current?.motion || ''}`} className="block h-auto w-full rounded-sm bg-[#0c0a1c]">
          <rect x="4" y="4" width={W - 8} height={H - 8} rx="6" fill="none" stroke="#d4a574" strokeOpacity="0.45" strokeWidth="2" />
          {Array.from({ length: N }, (_, i) => (
            <g key={i} ref={(el) => (dots.current[i] = el)}>
              <circle r={R} fill={color} opacity="0.9" />
              <circle r={R * 0.4} cx={-2.5} cy={-2.5} fill="#fff" opacity="0.35" />
            </g>
          ))}
        </svg>
        <div className="text-base leading-relaxed text-[var(--color-paper)]/90">
          <p className="font-display text-2xl text-[var(--color-paper)]">{current?.name}</p>
          <p className="mt-2">
            <Inline text={current?.motion || ''} />
          </p>
          <p className="mt-2 text-[var(--color-titanium)]">
            <Inline text={current?.examples || ''} />
          </p>
          {current?.temp && (
            // a thermometer for water: ice below 0 °C, liquid to 100 °C, steam above
            <div className="mt-4" aria-label={current.temp}>
              <div className="relative h-3 rounded-full" style={{ background: 'linear-gradient(90deg, #7dd3fc, #60a5fa 40%, #f59e0b 75%, #ef4444)' }}>
                <span
                  className="absolute -top-1 h-5 w-5 -translate-x-1/2 rounded-full border-2 border-white bg-[var(--color-onyx)] transition-[left] duration-500"
                  style={{ left: `${{ solid: 12, liquid: 50, gas: 88 }[key]}%` }}
                />
              </div>
              <p className="mt-2 text-sm text-[var(--color-paper)]/85">{current.temp}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
