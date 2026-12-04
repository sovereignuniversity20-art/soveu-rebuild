import { useEffect, useMemo, useRef, useState } from 'react'

import { Credit, usePrefersReducedMotion } from './MediaBlocks'

/**
 * "Follow the air" (2026-12-03, Hero: an interactive diagram for Module 4's
 * Follow the air section). A breath travels the real airway on the Servier
 * figure: press Breathe in and gold air moves from the nose down to the
 * alveoli in both lungs, lighting each stop as it passes; Breathe out sends
 * carbon dioxide back up and out. Numbered stops can also be tapped one at a
 * time. At the alveoli, a close-up shows oxygen moving into the blood and
 * carbon dioxide moving out.
 *
 * Block shape:
 *   { type: 'airpath', prompt, startText, exchangeText,
 *     image: { src, alt, panel, credit },
 *     trunk: [[x, y], ...], left: [[x, y], ...], right: [[x, y], ...],
 *     stops: [{ at: <index into trunk + left>, label, text }] }
 * Points are percentages of the image's width and height. `left` and
 * `right` both start where `trunk` ends (the split into the two bronchi).
 * Stops sit on the trunk and the `left` branch (the lung on the viewer's
 * left, which is the person's right lung).
 *
 * Reduced motion: no traveling dots; the buttons step through the stops.
 */
const IN_MS = 5200
const OUT_MS = 4200
const DOTS = [0, 0.05, 0.1, 0.15]

function lengths(points) {
  const out = [0]
  for (let i = 1; i < points.length; i += 1) {
    const [ax, ay] = points[i - 1]
    const [bx, by] = points[i]
    out.push(out[i - 1] + Math.hypot(bx - ax, by - ay))
  }
  return out
}

function pointAt(points, cum, u) {
  const total = cum[cum.length - 1]
  const d = Math.max(0, Math.min(1, u)) * total
  let i = 1
  while (i < cum.length - 1 && cum[i] < d) i += 1
  const seg = cum[i] - cum[i - 1] || 1
  const f = (d - cum[i - 1]) / seg
  const [ax, ay] = points[i - 1]
  const [bx, by] = points[i]
  return [ax + (bx - ax) * f, ay + (by - ay) * f]
}

function Exchange({ text, reduced }) {
  // A close-up of one air sac (left) beside a capillary (right).
  const o2 = [0, 1, 2]
  return (
    <div className="mt-3 rounded-sm border border-[var(--color-gold)]/30 bg-white p-3 text-[#1d2433]">
      <svg viewBox="0 0 240 120" className="mx-auto block w-full max-w-sm" role="img" aria-label={text}>
        <circle cx="70" cy="60" r="46" fill="#f6c9cf" stroke="#c98a93" strokeWidth="2" />
        <rect x="128" y="14" width="66" height="92" rx="20" fill="#e7a3a3" stroke="#b3342b" strokeWidth="2" />
        <text x="70" y="114" textAnchor="middle" fontSize="11" fill="#1d2433">Alveolus</text>
        <text x="161" y="114" textAnchor="middle" fontSize="11" fill="#1d2433">Capillary</text>
        {o2.map((i) => (
          <circle key={`o${i}`} cx={reduced ? 150 : 60} cy={34 + i * 26} r="6" fill="#e0a72e" stroke="#8a6420">
            {!reduced && (
              <animate attributeName="cx" values="60;160" dur="2.4s" begin={`${i * 0.8}s`} repeatCount="indefinite" />
            )}
          </circle>
        ))}
        {o2.map((i) => (
          <circle key={`c${i}`} cx={reduced ? 92 : 176} cy={46 + i * 22} r="5" fill="#4d7cc7" stroke="#1f4fa8">
            {!reduced && (
              <animate attributeName="cx" values="176;82" dur="2.4s" begin={`${0.4 + i * 0.8}s`} repeatCount="indefinite" />
            )}
          </circle>
        ))}
      </svg>
      <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs">
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full border border-[#8a6420] bg-[#e0a72e]" aria-hidden="true" />
          Oxygen
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-3 rounded-full border border-[#1f4fa8] bg-[#4d7cc7]" aria-hidden="true" />
          Carbon dioxide
        </span>
      </div>
      {text && <p className="mt-2 text-center text-sm leading-relaxed">{text}</p>}
    </div>
  )
}

export default function AirPath({ block }) {
  const reduced = usePrefersReducedMotion()
  const { trunk, left, right, stops } = block
  const leftPath = useMemo(() => [...trunk, ...left.slice(1)], [trunk, left])
  const rightPath = useMemo(() => [...trunk, ...right.slice(1)], [trunk, right])
  const leftCum = useMemo(() => lengths(leftPath), [leftPath])
  const rightCum = useMemo(() => lengths(rightPath), [rightPath])
  // Where each stop falls along the left path, 0 to 1.
  const stopAt = useMemo(() => stops.map((s) => leftCum[s.at] / leftCum[leftCum.length - 1]), [stops, leftCum])

  const [step, setStep] = useState(null)
  const [flow, setFlow] = useState(null) // { dir: 'in' | 'out', t }
  const raf = useRef(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  function play(dir) {
    cancelAnimationFrame(raf.current)
    if (reduced) {
      setStep(dir === 'in' ? stops.length - 1 : 0)
      return
    }
    const start = performance.now()
    const dur = dir === 'in' ? IN_MS : OUT_MS
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur)
      setFlow({ dir, t })
      // Light the stop the lead dot has reached.
      const lead = dir === 'in' ? t : 1 - t
      let reached = 0
      stopAt.forEach((p, i) => {
        if (dir === 'in' ? lead >= p - 0.001 : lead <= p + 0.001) reached = i
      })
      if (dir === 'in') setStep(reached)
      else setStep(stopAt.findIndex((p) => lead <= p + 0.001))
      if (t < 1) raf.current = requestAnimationFrame(tick)
      else setFlow(null)
    }
    raf.current = requestAnimationFrame(tick)
  }

  function go(i) {
    cancelAnimationFrame(raf.current)
    setFlow(null)
    setStep(Math.max(0, Math.min(stops.length - 1, i)))
  }

  // Dots for the current breath, on both branches.
  const dots = []
  if (flow) {
    for (const [k, off] of DOTS.entries()) {
      const u = flow.dir === 'in' ? flow.t - off : 1 - flow.t + off
      if (u < 0 || u > 1) continue
      dots.push({ key: `l${k}`, p: pointAt(leftPath, leftCum, u) })
      dots.push({ key: `r${k}`, p: pointAt(rightPath, rightCum, u) })
    }
  }

  const traveled = step === null ? [] : leftPath.slice(0, stops[step].at + 1)
  const current = step === null ? null : stops[step]
  const line = (pts) => pts.map(([x, y]) => `${x},${y}`).join(' ')
  const air = flow?.dir === 'out' ? '#4d7cc7' : '#f0c05a'

  return (
    <figure>
      {block.prompt && <p className="mb-3 text-sm text-[var(--color-titanium)]">{block.prompt}</p>}
      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => play('in')}
          className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
        >
          Breathe in
        </button>
        <button
          type="button"
          onClick={() => play('out')}
          className="rounded-sm border border-[var(--color-gold)]/50 px-4 py-2 text-sm text-[var(--color-gold)] hover:border-[var(--color-gold)]"
        >
          Breathe out
        </button>
      </div>
      <div className="md:grid md:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] md:items-start md:gap-6">
      <div className={block.image.panel ? 'rounded-sm bg-white p-3' : undefined}>
        <div className="relative">
          <img src={block.image.src} alt={block.image.alt} className="w-full select-none" draggable="false" />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
            <polyline points={line(leftPath)} fill="none" stroke="#c9a24b" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
            <polyline points={line(rightPath.slice(trunk.length - 1))} fill="none" stroke="#c9a24b" strokeOpacity="0.45" strokeWidth="2" strokeDasharray="4 5" vectorEffect="non-scaling-stroke" />
            {traveled.length > 1 && (
              <polyline points={line(traveled)} fill="none" stroke="#e0a72e" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
            )}
          </svg>
          {dots.map((d) => (
            <span
              key={d.key}
              aria-hidden="true"
              className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ left: `${d.p[0]}%`, top: `${d.p[1]}%`, background: air, boxShadow: `0 0 10px 3px ${air}` }}
            />
          ))}
          {stops.map((s, i) => {
            const [x, y] = leftPath[s.at]
            const on = i === step
            return (
              <button
                key={s.label}
                type="button"
                onClick={() => go(i)}
                aria-pressed={on}
                aria-label={s.label}
                className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-1.5"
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
      </div>

      <div>
      <div aria-live="polite" className="mt-3 md:mt-0 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx-2)]/60 p-4">
        {current ? (
          <>
            <p className="font-display text-lg font-semibold text-[var(--color-gold)]">{current.label}</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--color-paper)]">{current.text}</p>
          </>
        ) : (
          <p className="text-sm text-[var(--color-titanium)]">{block.startText}</p>
        )}
        <div className="mt-3 flex justify-between">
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
      {step === stops.length - 1 && !flow && <Exchange text={block.exchangeText} reduced={reduced} />}
      </div>
      </div>
      <Credit credit={block.image.credit} />
    </figure>
  )
}
