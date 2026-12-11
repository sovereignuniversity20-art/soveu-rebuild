import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Collision lab (2026-12-11), Chemistry Module 7, base44 Screen 3: "Two
 * particles colliding at correct vs wrong angles." Pick a collision and
 * watch it: right angle with enough energy makes a new product; the wrong
 * angle or too little energy just bounces. The reactive end of the
 * molecule is gold, so the angle is something you can see.
 *
 * { type: 'collisionlab', title, options: [{ id: 'right'|'angle'|'energy', label, result }] }
 *
 * Module 8, Screen 1 (2026-12-11): `autoplay: 'right'` plays one slow
 * collision by itself when the block scrolls into view, with no buttons,
 * then fades in `caption` ("Slow-motion particle collision animation
 * fading into text").
 */
const ease = (t) => t * t * (3 - 2 * t)

export default function CollisionLab({ block, Inline }) {
  const still = usePrefersReducedMotion()
  const [kind, setKind] = useState(null)
  const auto = block.autoplay
  const box = useRef(null)
  useEffect(() => {
    if (!auto || !box.current) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setKind(auto)
          io.disconnect()
        }
      },
      { threshold: 0.5 }
    )
    io.observe(box.current)
    return () => io.disconnect()
  }, [auto])
  const [t, setT] = useState(0)
  const raf = useRef(0)
  const opts = block.options || []

  useEffect(() => {
    cancelAnimationFrame(raf.current)
    if (!kind) return
    if (still) {
      setT(1)
      return
    }
    const dur = auto ? 5200 : kind === 'energy' ? 2600 : 1900
    const t0 = performance.now()
    const step = (now) => {
      const k = Math.min(1, (now - t0) / dur)
      setT(k)
      if (k < 1) raf.current = requestAnimationFrame(step)
    }
    setT(0)
    raf.current = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf.current)
  }, [kind, still])

  // positions: approach until 0.5, then outcome
  const a = ease(Math.min(1, t / 0.5))
  const b = ease(Math.max(0, (t - 0.5) / 0.5))
  const reacts = kind === 'right'
  const meet = kind === 'energy' ? 0.82 : 1 // too slow: barely reaches
  let ax = 40 + (118 - 40) * a * meet
  let bx = 262 - (262 - 168) * a * meet
  if (kind && !reacts) {
    ax -= 70 * b
    bx += 70 * b
  }
  const rot = kind === 'angle' ? 180 : 0 // wrong angle: gold end faces away
  const flash = reacts ? Math.max(0, 1 - Math.abs(t - 0.5) * 5) : 0
  const opt = opts.find((o) => o.id === kind)

  return (
    <section ref={box} aria-label={block.title || block.caption} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <svg viewBox="0 0 300 130" className="mt-3 w-full rounded-sm bg-[#0c0a1c]" role="img" aria-label={opt ? opt.result : block.title}>
        {/* molecule A: dark body + gold reactive end */}
        {!(reacts && t > 0.5) && (
          <g transform={`translate(${ax} 65) rotate(${rot})`}>
            <circle cx="-14" cy="0" r="14" fill="#5b6fa8" />
            <circle cx="12" cy="0" r="11" fill="#e8c879" />
          </g>
        )}
        {/* particle B */}
        {!(reacts && t > 0.5) && <circle cx={bx} cy="65" r="13" fill="#c98a5a" />}
        {/* product */}
        {reacts && t > 0.5 && (
          <g transform="translate(150 65)" style={{ opacity: Math.min(1, b * 2) }}>
            <circle r={34 + 6 * b} fill="none" stroke="#f3d98f" strokeOpacity={0.5 * (1 - b)} strokeWidth="2" />
            <circle cx="-22" cy="0" r="14" fill="#5b6fa8" />
            <circle cx="2" cy="0" r="11" fill="#e8c879" />
            <circle cx="24" cy="0" r="13" fill="#c98a5a" />
          </g>
        )}
        {flash > 0 && <circle cx="150" cy="65" r={20 + 20 * flash} fill="#f3d98f" opacity={0.35 * flash} />}
        {kind === 'energy' && t > 0.4 && t < 0.7 && (
          <text x="150" y="30" textAnchor="middle" fill="#c9c3d8" fontSize="10">
            ...
          </text>
        )}
      </svg>
      {auto && (
        <p
          className="mt-4 whitespace-pre-line text-center font-display text-2xl leading-snug text-[var(--color-paper)]"
          style={{ opacity: t >= 0.98 || still ? 1 : 0, transition: 'opacity 1200ms ease' }}
        >
          {block.caption}
        </p>
      )}
      {!auto && (
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          {opts.map((o) => (
            <button
              key={o.id}
              type="button"
              aria-pressed={kind === o.id}
              onClick={() => (kind === o.id ? (setKind(null), requestAnimationFrame(() => setKind(o.id))) : setKind(o.id))}
              className={`rounded-sm border px-3 py-2.5 text-base font-semibold ${kind === o.id ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      <p className={auto ? 'hidden' : 'mt-3 min-h-[3rem] text-base leading-relaxed text-[var(--color-paper)]/90'} aria-live="polite">
        {!auto && opt && t >= 0.95 && <Inline text={opt.result} />}
      </p>
    </section>
  )
}
