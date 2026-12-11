import { useEffect, useRef, useState } from 'react'

import { setProgress } from '../../../lib/moduleProgress'
import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Reaction designer (2026-12-11), Chemistry Module 9, base44 spec Screens 1
 * to 5: "You're the engineer." One control panel the scholar uses twice.
 *
 *   1. Opening: the four controls light up one by one, then Start Designing.
 *   2. Design panel: temperature and concentration sliders, a surface area
 *      toggle (lumps or powder) and catalyst on or off. A design budget
 *      means the controls can't all be maxed at once (the spec's trade-off
 *      rule), and a safety meter shows when heat and concentration together
 *      get risky (sets up Screen 8).
 *   3. Run: particles collide in the chamber, a speed meter and a timer.
 *   4. What slowed it down? The scholar picks the limiting factor; the
 *      panel checks it against their own design.
 *   5. Optimize: adjust and run again. Faster, within budget and not risky
 *      sets the `optimized` flag toward the Rate Architect badge.
 *
 * The model is a teaching model, not real data: rate = collisions x the
 * share of collisions with enough energy, where a catalyst lowers the
 * barrier and heat raises the share (an Arrhenius-style curve).
 *
 * { type: 'reactiondesigner', title, progressKey, intro: [], labels: {...}, limits: [{ id, label, icon, yes, no }] }
 */
const BUDGET = 10
const cost = (d) => d.t + d.c + (d.powder ? 2 : 0) + (d.cat ? 2 : 0)
const risk = (d) => {
  const r = d.t + d.c + (d.powder ? 1 : 0)
  return r >= 9 ? 'risky' : r >= 7 ? 'watch' : 'calm'
}
function sim(d) {
  const share = Math.exp(-(d.cat ? 2 : 4) / (d.t + 1))
  const rate = d.c * (d.powder ? 2.5 : 1) * share
  return { rate, time: 6 / rate }
}
const fmt = (s) => (s >= 60 ? `${Math.floor(s / 60)} min ${Math.round(s % 60)}` : s >= 10 ? Math.round(s).toString() : s.toFixed(1))
// Needle position: log scale from the slowest to the fastest design possible.
const needle = (rate) => Math.min(1, Math.max(0, Math.log(rate / 0.13) / Math.log(4.6 / 0.13)))

function gains(d) {
  const r = sim(d).rate
  return {
    energy: sim({ ...d, t: 5 }).rate / r,
    collisions: sim({ ...d, c: 5, powder: true }).rate / r,
    catalyst: sim({ ...d, cat: true }).rate / r,
    orientation: 1,
  }
}

function Icon({ name, className = 'h-6 w-6' }) {
  const p = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }
  const paths = {
    battery: (
      <>
        <rect x="3" y="7" width="16" height="10" rx="2" {...p} />
        <path d="M21 10v4M8 10l-2 4h4l-2 4" {...p} />
      </>
    ),
    particles: (
      <>
        <circle cx="7" cy="12" r="4" {...p} />
        <circle cx="17" cy="12" r="4" {...p} />
        <path d="M12 5v2M12 17v2" {...p} />
      </>
    ),
    arrows: <path d="M4 12h12M12 7l5 5-5 5M20 4l-3 3" {...p} />,
    molecule: (
      <>
        <circle cx="6" cy="17" r="2.5" {...p} />
        <circle cx="18" cy="17" r="2.5" {...p} />
        <circle cx="12" cy="6" r="2.5" {...p} />
        <path d="M7.5 15l3.2-7M16.5 15l-3.2-7M8.5 17h7" {...p} />
      </>
    ),
    thermo: <path d="M10 14V5a2 2 0 0 1 4 0v9a4 4 0 1 1-4 0zM12 9v7" {...p} />,
    flask: <path d="M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.3 2h11.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7.5 15h9" {...p} />,
    grain: (
      <>
        <circle cx="7" cy="8" r="1.6" {...p} />
        <circle cx="15" cy="6" r="1.6" {...p} />
        <circle cx="11" cy="13" r="1.6" {...p} />
        <circle cx="17" cy="15" r="1.6" {...p} />
        <circle cx="6" cy="17" r="1.6" {...p} />
      </>
    ),
    gear: (
      <>
        <circle cx="12" cy="12" r="3.2" {...p} />
        <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" {...p} />
      </>
    ),
    shield: <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" {...p} />,
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  )
}

function Chamber({ d, running, still }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = c.clientWidth
    const H = c.clientHeight
    c.width = W * dpr
    c.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    let s = 11
    const rnd = () => ((s = (s * 9301 + 49297) % 233280), s / 233280)
    const speed = 0.25 + d.t * 0.28
    const n = 6 + d.c * 4
    const ps = Array.from({ length: n }, () => {
      const a = rnd() * Math.PI * 2
      return { x: rnd() * W, y: rnd() * H, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, hit: 0 }
    })
    // the other reactant: chunky lumps, or fine powder spread through the chamber
    const solid = d.powder
      ? Array.from({ length: 22 }, () => ({ x: rnd() * W, y: rnd() * H, r: 3 }))
      : [
          { x: W * 0.3, y: H * 0.55, r: 16 },
          { x: W * 0.72, y: H * 0.4, r: 14 },
        ]
    const sites = d.cat ? Array.from({ length: 4 }, (_, i) => ({ x: W * (0.15 + i * 0.23), y: H * (i % 2 ? 0.2 : 0.82) })) : []
    const pReact = sim(d).rate / 5
    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      for (const g of sites) {
        ctx.strokeStyle = 'rgba(232,200,121,0.8)'
        ctx.lineWidth = 2
        ctx.beginPath()
        ctx.moveTo(g.x - 7, g.y)
        ctx.lineTo(g.x, g.y - 7)
        ctx.lineTo(g.x + 7, g.y)
        ctx.lineTo(g.x, g.y + 7)
        ctx.closePath()
        ctx.stroke()
      }
      for (const b of solid) {
        ctx.fillStyle = '#b07a46'
        ctx.beginPath()
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2)
        ctx.fill()
      }
      for (const p of ps) {
        if (running && !still) {
          p.x += p.vx
          p.y += p.vy
          if (p.x < 4 || p.x > W - 4) p.vx *= -1
          if (p.y < 4 || p.y > H - 4) p.vy *= -1
          for (const b of solid) {
            if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 4 && Math.random() < pReact) p.hit = 1
          }
        }
        p.hit = Math.max(0, p.hit - 0.03)
        ctx.fillStyle = p.hit > 0 ? `rgba(255,236,170,${0.5 + p.hit / 2})` : '#8fa0ff'
        ctx.beginPath()
        ctx.arc(p.x, p.y, 3.2 + p.hit * 2, 0, Math.PI * 2)
        ctx.fill()
      }
      if (running && !still) raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [d, running, still])
  return <canvas ref={ref} className="h-36 w-full rounded-sm border border-[var(--color-gold)]/25 bg-[#0e0c2a]" aria-hidden="true" />
}

function Meter({ value, glow, label }) {
  const a = Math.PI * (1 - value)
  return (
    <svg viewBox="0 0 120 70" className="h-20 w-32" role="img" aria-label={label}>
      <path d="M10 62 A50 50 0 0 1 110 62" fill="none" stroke="rgba(232,200,121,0.25)" strokeWidth="8" strokeLinecap="round" />
      <path
        d="M10 62 A50 50 0 0 1 110 62"
        fill="none"
        stroke="#e8c879"
        strokeWidth="8"
        strokeLinecap="round"
        pathLength="1"
        strokeDasharray={`${value} 1`}
        style={{ transition: 'stroke-dasharray 600ms ease', filter: glow ? 'drop-shadow(0 0 6px rgba(232,200,121,0.9))' : undefined }}
      />
      <line x1="60" y1="62" x2={60 + Math.cos(a) * 40} y2={62 - Math.sin(a) * 40} stroke="#f5e6d3" strokeWidth="3" strokeLinecap="round" style={{ transition: 'all 600ms ease' }} />
      <circle cx="60" cy="62" r="4" fill="#f5e6d3" />
    </svg>
  )
}

export default function ReactionDesigner({ block, Inline }) {
  const still = usePrefersReducedMotion()
  const L = block.labels || {}
  const [phase, setPhase] = useState('intro') // intro | design | running | result | limit | redesign | done
  const [lit, setLit] = useState(still ? 4 : 0)
  const [d, setD] = useState({ t: 2, c: 2, powder: false, cat: false })
  const [first, setFirst] = useState(null) // { d, time, rate }
  const [last, setLast] = useState(null)
  const [shown, setShown] = useState(0) // timer display while running
  const [pick, setPick] = useState(null)
  const [round, setRound] = useState(1)
  const box = useRef(null)

  // Screen 1: the controls light up one by one when the panel comes into view.
  useEffect(() => {
    if (still || !box.current) return
    let timers = []
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        io.disconnect()
        timers = [1, 2, 3, 4].map((n) => setTimeout(() => setLit(n), n * 450))
      },
      { threshold: 0.4 }
    )
    io.observe(box.current)
    return () => {
      io.disconnect()
      timers.forEach(clearTimeout)
    }
  }, [still])

  const used = cost(d)
  const over = used > BUDGET
  const safety = risk(d)
  const editable = phase === 'design' || phase === 'redesign'

  const run = () => {
    const r = sim(d)
    const snapshot = { d: { ...d }, ...r, safety }
    setPhase('running')
    const dur = still ? 0 : Math.min(3200, 1200 + r.time * 40)
    const t0 = performance.now()
    const tick = () => {
      const k = dur ? Math.min(1, (performance.now() - t0) / dur) : 1
      setShown(r.time * k)
      if (k < 1) return requestAnimationFrame(tick)
      setLast(snapshot)
      if (!first) setFirst(snapshot)
      setPhase(first ? 'done' : 'result')
      if (first && snapshot.time < first.time && snapshot.safety !== 'risky' && block.progressKey) setProgress(block.progressKey, 'optimized')
    }
    requestAnimationFrame(tick)
  }

  const g = first ? gains(first.d) : null
  const best = g ? Math.max(g.energy, g.collisions, g.catalyst) : 0
  const validLimit = (id) => (best <= 1.15 ? id !== 'orientation' : id !== 'orientation' && g[id] >= best * 0.8 && g[id] > 1.15)
  const choose = (id) => {
    setPick(id)
    if (validLimit(id) && block.progressKey) setProgress(block.progressKey, 'limiting')
  }

  const control = (n, label, icon, children) => (
    <div
      className={`rounded-sm border p-3 transition-all duration-500 ${lit >= n ? 'border-[var(--color-gold)]/60 bg-[#14113a] shadow-[0_0_14px_rgba(232,200,121,0.18)]' : 'border-[var(--color-gold)]/15 bg-[#0e0c2a]/60 opacity-50'}`}
    >
      <p className="flex items-center gap-2 text-sm font-semibold text-[var(--color-paper)]">
        <span className={lit >= n ? 'text-[var(--color-gold)]' : 'text-[var(--color-titanium)]'}>
          <Icon name={icon} className="h-5 w-5" />
        </span>
        {label}
      </p>
      <div className="mt-2">{children}</div>
    </div>
  )
  const slider = (key, label) => (
    <label className="block">
      <span className="sr-only">{label}</span>
      <input
        type="range"
        min="1"
        max="5"
        step="1"
        value={d[key]}
        disabled={!editable}
        onChange={(e) => setD({ ...d, [key]: Number(e.target.value) })}
        className="w-full accent-[#e8c879] disabled:opacity-50"
        aria-valuetext={`${d[key]} of 5`}
      />
      <span className="flex justify-between text-xs text-[var(--color-paper)]/70">
        <span>{L.low}</span>
        <span className="font-semibold text-[var(--color-gold)]">{d[key]}</span>
        <span>{L.high}</span>
      </span>
    </label>
  )
  const toggle = (key, off, on) => (
    <div className="grid grid-cols-2 gap-1.5" role="group">
      {[false, true].map((v) => (
        <button
          key={String(v)}
          type="button"
          disabled={!editable}
          aria-pressed={d[key] === v}
          onClick={() => setD({ ...d, [key]: v })}
          className={`rounded-sm border px-2 py-2 text-sm font-semibold disabled:opacity-50 ${d[key] === v ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
        >
          {v ? on : off}
        </button>
      ))}
    </div>
  )

  const safetyText = { calm: L.safeCalm, watch: L.safeWatch, risky: L.safeRisky }[safety]
  const safetyColor = { calm: 'text-[#9be3b0]', watch: 'text-[#f2c46b]', risky: 'text-[#ff8a73]' }[safety]
  const faster = first && last && phase === 'done' && last.time < first.time
  const success = faster && last.safety !== 'risky'

  return (
    <section ref={box} aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/40 bg-[radial-gradient(ellipse_at_50%_0%,#24205a,#0e0c2a_70%)] p-5">
      <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>
      {phase === 'intro' && <p className="mt-2 whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">{(block.intro || []).join('\n\n')}</p>}

      <div className="mt-4 grid grid-cols-2 gap-2">
        {control(1, L.temperature, 'thermo', slider('t', L.temperature))}
        {control(2, L.concentration, 'flask', slider('c', L.concentration))}
        {control(3, L.surface, 'grain', toggle('powder', L.lumps, L.powder))}
        {control(4, L.catalyst, 'molecule', toggle('cat', L.off, L.on))}
      </div>

      {phase === 'intro' ? (
        <button type="button" onClick={() => (setLit(4), setPhase('design'))} className="mt-5 rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)]">
          {L.start}
        </button>
      ) : (
        <>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-sm border border-[var(--color-gold)]/25 p-3">
              <p className="flex items-center justify-between text-sm text-[var(--color-paper)]">
                <span className="flex items-center gap-1.5">
                  <Icon name="gear" className="h-4 w-4 text-[var(--color-gold)]" />
                  {L.budget}
                </span>
                <span className={over ? 'font-semibold text-[#ff8a73]' : 'font-semibold text-[var(--color-gold)]'}>
                  {(L.budgetUsed || '{n} of {max}').replace('{n}', used).replace('{max}', BUDGET)}
                </span>
              </p>
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full transition-all ${over ? 'bg-[#ff8a73]' : 'bg-[var(--color-gold)]'}`} style={{ width: `${Math.min(100, (used / BUDGET) * 100)}%` }} />
              </div>
              <p className="mt-2 text-xs leading-snug text-[var(--color-paper)]/75">{over ? L.overBudget : L.rule}</p>
            </div>
            <div className="rounded-sm border border-[var(--color-gold)]/25 p-3" aria-live="polite">
              <p className="flex items-center gap-1.5 text-sm text-[var(--color-paper)]">
                <Icon name="shield" className={`h-4 w-4 ${safetyColor}`} />
                {L.safety}: <span className={`font-semibold ${safetyColor}`}>{safetyText}</span>
              </p>
              <p className="mt-2 text-xs leading-snug text-[var(--color-paper)]/75">{L.safetyNote}</p>
            </div>
          </div>

          <div className="mt-4">
            <Chamber
              d={phase === 'running' || phase === 'result' || phase === 'done' || phase === 'limit' ? (last && phase !== 'running' ? last.d : d) : d}
              running={phase === 'running'}
              still={still}
            />
            <div className="mt-2 flex items-center justify-between gap-3">
              <Meter value={phase === 'intro' || (!last && phase !== 'running') ? 0 : needle(phase === 'running' ? sim(d).rate : last.rate)} glow={success} label={L.meter} />
              <p className="text-right text-[var(--color-paper)]" aria-live="polite">
                <span className="block text-xs uppercase tracking-wide text-[var(--color-titanium)]">{L.timer}</span>
                <span className="font-impact text-4xl tabular-nums text-[var(--color-gold)]">{phase === 'running' ? fmt(shown) : last ? fmt(last.time) : '0.0'}</span>
                <span className="ml-1 text-sm">{L.seconds}</span>
              </p>
            </div>
          </div>

          {editable && (
            <button
              type="button"
              disabled={over}
              onClick={run}
              className="mt-4 rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40"
            >
              {L.run}
            </button>
          )}

          {phase === 'result' && (
            <div className="mt-4">
              <p className="font-display text-2xl text-[var(--color-paper)]">{(L.completed || '').replace('{time}', fmt(first.time))}</p>
              {first.safety === 'risky' && <p className="mt-1 text-sm text-[#ff8a73]">{L.riskyRun}</p>}
              <button type="button" onClick={() => setPhase('limit')} className="mt-3 rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)]">
                {L.whatSlowed}
              </button>
            </div>
          )}

          {phase === 'limit' && (
            <div className="mt-4">
              <p className="font-display text-2xl text-[var(--color-paper)]">{L.limitPrompt}</p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {(block.limits || []).map((o) => {
                  const chosen = pick === o.id
                  const ok = chosen && validLimit(o.id)
                  return (
                    <button
                      key={o.id}
                      type="button"
                      aria-pressed={chosen}
                      onClick={() => choose(o.id)}
                      className={`flex flex-col items-center gap-1.5 rounded-sm border px-2 py-3 text-center text-sm font-semibold ${chosen ? (ok ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/20 text-[var(--color-paper)]' : 'border-[#c4402b] bg-[#c4402b]/10 text-[var(--color-paper)]') : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
                    >
                      <Icon name={o.icon} className="h-7 w-7 text-[var(--color-gold)]" />
                      {o.label}
                    </button>
                  )
                })}
              </div>
              <div aria-live="polite">
                {pick && (
                  <p className="mt-3 text-base leading-relaxed text-[var(--color-paper)]/90">
                    <Inline text={validLimit(pick) ? block.limits.find((o) => o.id === pick).yes : block.limits.find((o) => o.id === pick).no} />
                  </p>
                )}
              </div>
              {pick && validLimit(pick) && (
                <button type="button" onClick={() => setPhase('redesign')} className="mt-3 rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)]">
                  {L.adjust}
                </button>
              )}
            </div>
          )}

          {phase === 'done' && (
            <div className="mt-4" aria-live="polite">
              <p className={`whitespace-pre-line font-display text-2xl ${success ? 'text-[var(--color-gold)]' : 'text-[var(--color-paper)]'}`}>
                {success ? L.better : faster ? L.fastButRisky : L.notFaster}
              </p>
              <p className="mt-1 text-sm text-[var(--color-paper)]/80">{(L.compare || '').replace('{a}', fmt(first.time)).replace('{b}', fmt(last.time))}</p>
              {!success && (
                <button
                  type="button"
                  onClick={() => {
                    setRound(round + 1)
                    setPhase('redesign')
                  }}
                  className="mt-3 rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)]"
                >
                  {L.adjust}
                </button>
              )}
            </div>
          )}
        </>
      )}
    </section>
  )
}
