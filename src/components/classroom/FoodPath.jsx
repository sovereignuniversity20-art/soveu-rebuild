import { useEffect, useMemo, useRef, useState } from 'react'

import { Credit, usePrefersReducedMotion } from './MediaBlocks'

/**
 * "Follow the food" (2026-12-05, Hero: a diagram for Module 5's Follow the
 * food section). One bite travels the whole digestive tract on the Servier
 * figure: press Swallow and the bite moves from the mouth to the end of the
 * line, pausing at each numbered stop while the path behind it lights up.
 * At the small intestine, the three helper organs (liver, gallbladder,
 * pancreas) light up and send their juices in. Numbered stops can also be
 * tapped one at a time.
 *
 * Block shape:
 *   { type: 'foodpath', prompt, startText, swallowLabel,
 *     image: { src, alt, panel, credit, width, height },
 *     path: [[x, y], ...],
 *     stops: [{ at: <index into path>, label, text, time? }],
 *     helpers: [{ label, x, y }], helperStop: <stop index>, juice: [x, y] }
 * `juice` is where the helpers' juices enter the small intestine.
 * Points are percentages of the image's width and height.
 *
 * The figure is sized by height so the whole tract fits on one screen
 * (2026-12-05, Hero: let the viewer see the entire image at one time), with
 * the info box beside it on every screen size.
 *
 * Reduced motion: no traveling bite or flowing juices; Swallow goes to stop 1
 * and Next steps through the rest.
 */
const TRAVEL_MS = 7000
const DWELL_MS = 650

// Lengths along the path in screen proportions: x and y are percentages of
// different sides, so x is scaled by the image's width to height ratio.
function lengths(points, aspect) {
  const out = [0]
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay] = points[i - 1]
    const [bx, by] = points[i]
    out.push(out[i - 1] + Math.hypot((bx - ax) * aspect, by - ay))
  }
  return out
}

// The path from its start up to fraction u, ending exactly at the bite.
function pathTo(points, cum, u) {
  const total = cum[cum.length - 1]
  const d = Math.max(0, Math.min(1, u)) * total
  const out = [points[0]]
  let i = 1
  while (i < cum.length && cum[i] <= d) {
    out.push(points[i])
    i += 1
  }
  if (i < cum.length) {
    const seg = cum[i] - cum[i - 1] || 1
    const f = (d - cum[i - 1]) / seg
    const [ax, ay] = points[i - 1]
    const [bx, by] = points[i]
    out.push([ax + (bx - ax) * f, ay + (by - ay) * f])
  }
  return out
}

export default function FoodPath({ block }) {
  const reduced = usePrefersReducedMotion()
  const { path, stops, helpers = [], helperStop, juice } = block
  const aspect = block.image.width && block.image.height ? block.image.width / block.image.height : 1
  const cum = useMemo(() => lengths(path, aspect), [path, aspect])
  const total = cum[cum.length - 1]
  const stopU = useMemo(() => stops.map((s) => cum[s.at] / total), [stops, cum, total])

  // When the bite reaches each stop and when it leaves, on one timeline.
  const plan = useMemo(() => {
    const legs = []
    let t = 0
    let from = 0
    stopU.forEach((u, i) => {
      const travel = TRAVEL_MS * (u - from)
      legs.push({ t0: t, t1: t + travel, u0: from, u1: u, stop: i })
      t += travel
      if (i < stopU.length - 1) t += DWELL_MS
      from = u
    })
    const last = TRAVEL_MS * (1 - from)
    legs.push({ t0: t, t1: t + last, u0: from, u1: 1, stop: stopU.length - 1, final: true })
    return { legs, end: t + last }
  }, [stopU])

  const [step, setStep] = useState(null)
  const [bite, setBite] = useState(null) // u along the path while the bite moves
  const raf = useRef(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  function swallow() {
    cancelAnimationFrame(raf.current)
    if (reduced) {
      setStep(0)
      return
    }
    setStep(null)
    const start = performance.now()
    const tick = (now) => {
      const el = now - start
      let u = 1
      let reached = stops.length - 1
      for (const leg of plan.legs) {
        if (el < leg.t0) {
          // Pausing at the stop before this leg.
          u = leg.u0
          reached = leg.stop - 1
          break
        }
        if (el <= leg.t1) {
          const f = leg.t1 > leg.t0 ? (el - leg.t0) / (leg.t1 - leg.t0) : 1
          u = leg.u0 + (leg.u1 - leg.u0) * f
          reached = leg.final || f >= 1 ? leg.stop : leg.stop - 1
          break
        }
      }
      setBite(u)
      setStep(reached >= 0 ? reached : null)
      if (el < plan.end) raf.current = requestAnimationFrame(tick)
      else setBite(null)
    }
    raf.current = requestAnimationFrame(tick)
  }

  function go(i) {
    cancelAnimationFrame(raf.current)
    setBite(null)
    setStep(Math.max(0, Math.min(stops.length - 1, i)))
  }

  const lit = bite !== null ? pathTo(path, cum, bite) : step === null ? [] : path.slice(0, stops[step].at + 1)
  const head = bite !== null && bite < 1 ? lit[lit.length - 1] : null
  // After the small intestine the bite is mostly leftovers: it turns brown.
  const digested = helperStop != null && step !== null && step > helperStop
  const helping = helperStop != null && step === helperStop
  const current = step === null ? null : stops[step]
  const line = (pts) => pts.map(([x, y]) => `${x},${y}`).join(' ')
  const [jx, jy] = juice || [0, 0]

  const figure = (
    <div className="relative">
      <img
        src={block.image.src}
        alt={block.image.alt}
        width={block.image.width}
        height={block.image.height}
        className="block h-[min(70svh,44rem)] w-auto max-w-full select-none object-contain"
        draggable="false"
      />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        <polyline points={line(path)} fill="none" stroke="#c9a24b" strokeOpacity="0.5" strokeWidth="2" strokeDasharray="3 4" vectorEffect="non-scaling-stroke" />
        {lit.length > 1 && (
          <polyline points={line(lit)} fill="none" stroke="#e0a72e" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        )}
        {helping &&
          helpers.map((h) => (
            <line
              key={h.label}
              x1={h.x}
              y1={h.y}
              x2={jx}
              y2={jy}
              stroke="#3f8f3a"
              strokeWidth="2.5"
              strokeDasharray="3 4"
              vectorEffect="non-scaling-stroke"
              className={reduced ? undefined : 'juice-flow'}
            />
          ))}
      </svg>
      {helping &&
        helpers.map((h) => (
          <span
            key={h.label}
            aria-hidden="true"
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2f6b2b] px-1.5 py-0.5 text-[10px] font-semibold leading-none text-white shadow"
            style={{ left: `${h.x}%`, top: `${h.y}%` }}
          >
            {h.label}
          </span>
        ))}
      {head && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
          style={{
            left: `${head[0]}%`,
            top: `${head[1]}%`,
            background: digested ? '#7a4a22' : '#e0a72e',
            boxShadow: `0 0 10px 3px ${digested ? 'rgba(122,74,34,0.7)' : 'rgba(224,167,46,0.8)'}`,
          }}
        />
      )}
      {stops.map((s, i) => {
        const [x, y] = path[s.at]
        const on = i === step
        return (
          <button
            key={s.label}
            type="button"
            onClick={() => go(i)}
            aria-pressed={on}
            aria-label={`${i + 1}. ${s.label}`}
            className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-1"
            style={{ left: `${x}%`, top: `${y}%` }}
          >
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full border-2 border-white text-[11px] font-semibold shadow-[0_0_0_3px_rgba(0,0,0,0.35)] transition-transform ${
                on ? 'scale-125 bg-[var(--color-gold)] text-[#1d2433]' : 'bg-[#1d2433] text-white'
              }`}
            >
              {i + 1}
            </span>
          </button>
        )
      })}
    </div>
  )

  return (
    <figure>
      {block.prompt && <p className="mb-3 text-sm text-[var(--color-titanium)]">{block.prompt}</p>}
      <button
        type="button"
        onClick={swallow}
        className="mb-3 rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
      >
        {block.swallowLabel || 'Swallow'}
      </button>
      <div className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 sm:gap-6">
        <div className={block.image.panel ? 'rounded-sm bg-white p-1.5 sm:p-3' : undefined}>{figure}</div>
        <div aria-live="polite" className="rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx-2)]/60 p-3 sm:p-4">
          {current ? (
            <>
              <p className="font-display text-lg font-semibold leading-snug text-[var(--color-gold)]">
                {step + 1}. {current.label}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-[var(--color-paper)]">{current.text}</p>
              {current.time && <p className="mt-2 text-xs leading-relaxed text-[var(--color-titanium)]">{current.time}</p>}
            </>
          ) : (
            <p className="text-sm leading-relaxed text-[var(--color-titanium)]">{block.startText}</p>
          )}
          <div className="mt-3 flex justify-between gap-2">
            <button
              type="button"
              onClick={() => go((step ?? 0) - 1)}
              disabled={step === null || step === 0}
              className="text-sm text-[var(--color-gold)] hover:underline disabled:opacity-30"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => go(step === null ? 0 : step + 1)}
              disabled={step === stops.length - 1}
              className="text-sm text-[var(--color-gold)] hover:underline disabled:opacity-30"
            >
              Next
            </button>
          </div>
        </div>
      </div>
      <Credit credit={block.image.credit} />
    </figure>
  )
}
