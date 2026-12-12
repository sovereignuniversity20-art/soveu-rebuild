import { useEffect, useMemo, useRef, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import { usePrefersReducedMotion } from '../MediaBlocks'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Reaction Rate Simulator (2026-12-10), Chemistry Module 5, the native
 * version of Hero's base44 simulator. Screens: opening beaker (slow, then
 * fast), the four controls (each explained), the run (particles move,
 * collide and react while a speed meter fills and a stopwatch counts),
 * results, experiment mode (a log of every run that says what changed),
 * and the under-10-seconds challenge with a points budget, so scholars
 * cannot max every control and must choose wisely. Drawn in code.
 *
 * Model: time = BASE / (temperature x concentration x surface x catalyst).
 * The factors are teaching values, not lab data. With a budget of 10 points
 * the challenge can only be won with both the catalyst and the powder.
 *
 * { type: 'ratesim', title, promptId, text: {...}, controls: { temp, conc, surface, catalyst: { label, about, ... } } }
 */
const BASE = 600
const TEMP = { values: [20, 40, 60, 80, 100], f: [1, 1.5, 2, 3, 4] }
const CONC = { f: [1, 1.5, 2, 2.5, 3] }
const SURF = { chunk: 1, powder: 3 }
const CAT = { off: 1, on: 4 }
const BUDGET = 10
const TARGET = 10

export const simTime = (s) => BASE / (TEMP.f[s.temp - 1] * CONC.f[s.conc - 1] * SURF[s.surface] * CAT[s.catalyst])
const cost = (s) => s.temp - 1 + (s.conc - 1) + (s.surface === 'powder' ? 2 : 0) + (s.catalyst === 'on' ? 3 : 0)
const realSeconds = (t) => Math.min(8, Math.max(2.4, 1.5 + 2.2 * Math.log10(t)))
const fmt = (t) => (t >= 100 ? Math.round(t).toString() : t.toFixed(1))

function rand(seed) {
  let x = seed
  return () => {
    x = (x * 16807) % 2147483647
    return (x - 1) / 2147483646
  }
}

/** Builds the particles for one run. B (the solid) clumps together when it is a chunk. */
function makeParticles(s) {
  const r = rand(7 + s.conc * 31 + s.temp)
  const n = 5 + s.conc * 3
  const A = Array.from({ length: n }, () => ({ x: 40 + r() * 220, y: 40 + r() * 120, a: r() * Math.PI * 2 }))
  let B
  if (s.surface === 'chunk') {
    const cols = Math.ceil(Math.sqrt(n))
    B = Array.from({ length: n }, (_, i) => ({ x: 150 - (cols * 9) / 2 + (i % cols) * 9 + 4, y: 166 - Math.floor(i / cols) * 9, a: 0, fixed: true }))
    // Outer pieces of a chunk react first: only the surface can be reached.
    const cx = 150
    const cy = 166 - ((Math.ceil(n / cols) - 1) * 9) / 2
    B.forEach((b) => (b.order = -Math.max(Math.abs(b.x - cx), Math.abs(b.y - cy))))
  } else {
    B = Array.from({ length: n }, () => ({ x: 40 + r() * 220, y: 40 + r() * 120, a: r() * Math.PI * 2, order: r() }))
  }
  const rank = B.map((b, i) => [b.order, i])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1])
  const C = s.catalyst === 'on' ? Array.from({ length: 3 }, () => ({ x: 60 + r() * 180, y: 50 + r() * 100, a: r() * Math.PI * 2 })) : []
  return { A, B, C, rank, n }
}

function Beaker({ s, progress = 0, running = false, demo = false }) {
  const still = usePrefersReducedMotion()
  const init = useMemo(() => makeParticles(s), [s.temp, s.conc, s.surface, s.catalyst]) // eslint-disable-line react-hooks/exhaustive-deps
  const ref = useRef(null)
  const [, tick] = useState(0)
  const sparks = useRef([])
  const done = useRef(0)
  if (!ref.current || ref.current.src !== init) {
    ref.current = { src: init, A: init.A.map((p) => ({ ...p })), B: init.B.map((p) => ({ ...p })), C: init.C.map((p) => ({ ...p })) }
    done.current = 0
    sparks.current = []
  }
  const converted = Math.round(progress * init.n)
  if (converted > done.current) {
    for (let k = done.current; k < converted; k++) {
      const bi = init.rank[k]
      const b = ref.current.B[bi]
      sparks.current.push({ x: b.x, y: b.y, t: performance.now() })
    }
    done.current = converted
  }
  useEffect(() => {
    if (still) return
    let raf
    let last = performance.now()
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const speed = demo ? 30 + 90 * (0.5 + 0.5 * Math.sin(now / 1400)) : 25 * TEMP.f[s.temp - 1]
      const move = (p) => {
        if (p.fixed) return
        p.a += Math.sin(now / 500 + p.x) * 0.6 * dt
        p.x += Math.cos(p.a) * speed * dt
        p.y += Math.sin(p.a) * speed * dt
        if (p.x < 34 || p.x > 266) {
          p.a = Math.PI - p.a
          p.x = Math.min(266, Math.max(34, p.x))
        }
        if (p.y < 34 || p.y > 176) {
          p.a = -p.a
          p.y = Math.min(176, Math.max(34, p.y))
        }
      }
      ref.current.A.forEach(move)
      ref.current.B.forEach(move)
      ref.current.C.forEach((p) => {
        p.a += 0.2 * dt
        move(p)
      })
      sparks.current = sparks.current.filter((k) => now - k.t < 600)
      tick((t) => t + 1)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [still, demo, s.temp])

  const { A, B, C } = ref.current
  const goneB = new Set(init.rank.slice(0, converted))
  const now = performance.now()
  return (
    <svg viewBox="0 0 300 200" className="h-auto w-full" role="img" aria-label="A beaker of moving particles">
      <defs>
        <radialGradient id="rs-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d4a574" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#d4a574" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M26 20 V176 Q26 188 38 188 H262 Q274 188 274 176 V20" fill="#0c0a1c" stroke="#d4a574" strokeOpacity="0.6" strokeWidth="2" />
      <path d="M20 20 H34 M266 20 H280" stroke="#d4a574" strokeOpacity="0.6" strokeWidth="2" />
      {running && <rect x="28" y="30" width="244" height="156" fill="url(#rs-glow)" opacity={0.4 + 0.4 * progress} />}
      {C.map((p, i) => (
        <rect key={`c${i}`} x={p.x - 5} y={p.y - 5} width="10" height="10" transform={`rotate(45 ${p.x} ${p.y})`} fill="#c4b5fd" opacity="0.85" style={{ filter: 'drop-shadow(0 0 4px #c4b5fd)' }} />
      ))}
      {B.map((p, i) => (goneB.has(i) ? null : <circle key={`b${i}`} cx={p.x} cy={p.y} r="4" fill="#d4a574" />))}
      {A.map((p, i) => (
        <circle key={`a${i}`} cx={p.x} cy={p.y} r={i < converted ? 5.5 : 4} fill={i < converted ? '#8bd3a0' : '#7dd3fc'} />
      ))}
      {sparks.current.map((k, i) => {
        const age = (now - k.t) / 600
        return <circle key={`s${i}`} cx={k.x} cy={k.y} r={4 + 12 * age} fill="none" stroke="#f3c46b" strokeOpacity={0.8 * (1 - age)} strokeWidth="1.5" />
      })}
    </svg>
  )
}

function Legend({ L }) {
  const dot = (c, sq) => <span className="inline-block h-2.5 w-2.5" style={{ background: c, borderRadius: sq ? 2 : 999, transform: sq ? 'rotate(45deg)' : 'none' }} />
  return (
    <p className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--color-titanium)]">
      <span className="flex items-center gap-1.5">
        {dot('#7dd3fc')} {L.legendA}
      </span>
      <span className="flex items-center gap-1.5">
        {dot('#d4a574')} {L.legendB}
      </span>
      <span className="flex items-center gap-1.5">
        {dot('#8bd3a0')} {L.legendP}
      </span>
      <span className="flex items-center gap-1.5">
        {dot('#c4b5fd', true)} {L.legendC}
      </span>
    </p>
  )
}

function Stopwatch({ t, frozen }) {
  return (
    <div className="flex items-center gap-3">
      <svg viewBox="0 0 40 44" className="h-12 w-11" aria-hidden="true">
        <rect x="16" y="1" width="8" height="5" rx="1" fill="#d4a574" />
        <circle cx="20" cy="25" r="17" fill="none" stroke="#d4a574" strokeWidth="2.5" />
        <line x1="20" y1="25" x2={20 + 12 * Math.sin(((t % 60) / 60) * 2 * Math.PI)} y2={25 - 12 * Math.cos(((t % 60) / 60) * 2 * Math.PI)} stroke="#f5e6d3" strokeWidth="2" strokeLinecap="round" />
      </svg>
      <span className={`font-display text-4xl tabular-nums ${frozen ? 'text-[var(--color-gold)]' : 'text-[var(--color-paper)]'}`}>{fmt(t)} s</span>
    </div>
  )
}

const START = { temp: 1, conc: 1, surface: 'chunk', catalyst: 'off' }

export default function RateSimulator({ block, Inline, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const T = block.text || {}
  const K = block.controls || {}
  const L = block.labels || {}
  const sectionRef = useRef(null)
  const [screen, setScreen] = useState('intro') // intro | controls | run | results | challenge | crun | cresults
  const [s, setS] = useState(START)
  const [glow, setGlow] = useState(null)
  const [progress, setProgress] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [runs, setRuns] = useState([])
  const [best, setBest] = useState(null)
  const [status, setStatus] = useState(null)
  const challenge = screen === 'challenge' || screen === 'crun' || screen === 'cresults'
  const total = simTime(s)

  const touch = (k, v) => {
    setS((o) => ({ ...o, [k]: v }))
    setGlow(k)
    setStatus(null)
  }
  useEffect(() => {
    if (!glow) return
    const t = setTimeout(() => setGlow(null), 1200)
    return () => clearTimeout(t)
  }, [glow, s])

  // Run the reaction: progress over a real duration scaled from the simulated time.
  useEffect(() => {
    if (screen !== 'run' && screen !== 'crun') return
    const dur = realSeconds(total) * 1000
    const t0 = performance.now()
    let raf
    const loop = (now) => {
      const p = Math.min(1, (now - t0) / dur)
      const eased = 1 - (1 - p) ** 2
      setProgress(eased)
      setElapsed(total * p)
      if (p < 1) raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [screen, total])

  const go = (next) => {
    setScreen(next)
    sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const run = () => {
    setProgress(0)
    setElapsed(0)
    go(challenge ? 'crun' : 'run')
  }
  const finish = () => {
    const entry = { ...s, time: total, challenge }
    setRuns((r) => [...r, entry])
    if (challenge && (best == null || total < best)) setBest(total)
    go(challenge ? 'cresults' : 'results')
  }
  const finished = progress >= 1

  const describe = (x) =>
    `${TEMP.values[x.temp - 1]}°C, ${K.conc.levels[x.conc - 1]}, ${x.surface === 'powder' ? K.surface.on : K.surface.off}, ${K.catalyst.label} ${x.catalyst === 'on' ? L.on : L.off}`
  const practice = runs.filter((r) => !r.challenge)
  const insight = (() => {
    if (practice.length < 2) return null
    const a = practice[practice.length - 2]
    const b = practice[practice.length - 1]
    const changed = ['temp', 'conc', 'surface', 'catalyst'].filter((k) => a[k] !== b[k])
    if (changed.length !== 1) return changed.length > 1 ? L.manyChanged : null
    const ratio = a.time / b.time
    const name = { temp: K.temp.label, conc: K.conc.label, surface: K.surface.label, catalyst: K.catalyst.label }[changed[0]].toLowerCase()
    return (ratio >= 1 ? L.oneFaster : L.oneSlower).replace('{name}', name).replace('{x}', (ratio >= 1 ? ratio : 1 / ratio).toFixed(1))
  })()

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const lines = runs.map((r, i) => `${r.challenge ? L.challengeRun : L.runLog} ${i + 1}: ${describe(r)}, ${fmt(r.time)} s`)
    if (best != null) lines.push(`${L.bestChallenge}: ${fmt(best)} s${best < TARGET ? ` (${T.win})` : ''}`)
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['reaction-rate-simulator'],
        content: { activity: block.title, prompt: `${block.title}: ${runs.length} runs`, response: lines.join('\n') },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  const btn = 'rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40'
  const ghost = 'rounded-sm border border-[var(--color-gold)]/50 px-4 py-2.5 text-base font-semibold text-[var(--color-paper)]'
  const used = cost(s)
  const over = challenge && used > BUDGET

  const card = (k, icon, value, children) => (
    <div
      key={k}
      className={`rounded-sm border p-4 transition-all duration-500 ${glow === k ? 'border-[var(--color-gold)] shadow-[0_0_22px_rgba(212,165,116,0.45)]' : 'border-[var(--color-gold)]/25'}`}
      style={{ background: glow === k ? 'rgba(212,165,116,0.08)' : '#0c0a1c' }}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 font-display text-xl text-[var(--color-paper)]">
          <span aria-hidden="true">{icon}</span>
          {K[k].label}
        </p>
        <span className="text-sm font-semibold text-[var(--color-gold)]">{value}</span>
      </div>
      <div className="mt-3">{children}</div>
      <p className="mt-3 text-base leading-relaxed text-[var(--color-paper)]/85">
        <Inline text={K[k].about} />
      </p>
      {challenge && K[k].cost && <p className="mt-1 text-xs text-[var(--color-titanium)]">{K[k].cost}</p>}
    </div>
  )
  const toggle = (k, a, b, la, lb) => (
    <div className="grid grid-cols-2 gap-2">
      {[
        [a, la],
        [b, lb],
      ].map(([v, l]) => (
        <button
          key={v}
          type="button"
          aria-pressed={s[k] === v}
          onClick={() => touch(k, v)}
          className={`rounded-sm border px-3 py-2 text-sm font-semibold ${s[k] === v ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
        >
          {l}
        </button>
      ))}
    </div>
  )
  const slider = (k, labels) => (
    <div>
      <input
        type="range"
        min="1"
        max="5"
        step="1"
        value={s[k]}
        onChange={(e) => touch(k, Number(e.target.value))}
        aria-label={K[k].label}
        aria-valuetext={labels[s[k] - 1]}
        className="w-full accent-[#d4a574]"
      />
      <div className="flex justify-between text-[10px] text-[var(--color-titanium)]">
        <span>{labels[0]}</span>
        <span>{labels[4]}</span>
      </div>
    </div>
  )

  const controls = (
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      {card(
        'temp',
        '🌡️',
        `${TEMP.values[s.temp - 1]}°C`,
        slider(
          'temp',
          TEMP.values.map((v) => `${v}°C`)
        )
      )}
      {card('conc', '🧪', K.conc.levels[s.conc - 1], slider('conc', K.conc.levels))}
      {card('surface', '🧊', s.surface === 'powder' ? K.surface.on : K.surface.off, toggle('surface', 'chunk', 'powder', K.surface.off, K.surface.on))}
      {card('catalyst', '✨', s.catalyst === 'on' ? L.on : L.off, toggle('catalyst', 'off', 'on', L.off, L.on))}
    </div>
  )

  return (
    <section ref={sectionRef} aria-label={block.title} className="my-8 scroll-mt-20 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}

      {screen === 'intro' && (
        <div className="mt-3">
          <p className="font-display text-3xl leading-snug text-[var(--color-paper)]">
            <Inline text={T.introQuestion} />
          </p>
          <p className="mt-2 text-lg text-[var(--color-gold)]">{T.introGo}</p>
          <div className="mx-auto mt-3 max-w-md">
            <Beaker s={{ temp: 3, conc: 4, surface: 'powder', catalyst: 'off' }} demo />
          </div>
          <button type="button" onClick={() => go('controls')} className={`mt-4 ${btn}`}>
            {L.enter}
          </button>
        </div>
      )}

      {(screen === 'controls' || screen === 'challenge') && (
        <div className="mt-3">
          {screen === 'challenge' ? (
            <>
              <p className="font-display text-2xl text-[var(--color-paper)]">
                <Inline text={T.challenge} />
              </p>
              <ul className="mt-2 list-disc pl-5 text-base text-[var(--color-paper)]/90">
                {(T.rules || []).map((r) => (
                  <li key={r}>
                    <Inline text={r} />
                  </li>
                ))}
              </ul>
              <div className="mt-3 rounded-sm border border-[var(--color-gold)]/30 bg-[#0c0a1c] p-3" aria-live="polite">
                <div className="flex justify-between text-sm text-[var(--color-paper)]">
                  <span>{L.budget}</span>
                  <span className={over ? 'font-semibold text-[#f0a3a3]' : 'text-[var(--color-gold)]'}>
                    {used} {L.of} {BUDGET} {L.points}
                  </span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.min(100, (used / BUDGET) * 100)}%`, background: over ? '#f0a3a3' : '#d4a574' }} />
                </div>
                {over && <p className="mt-2 text-sm text-[#f0a3a3]">{L.overBudget}</p>}
              </div>
            </>
          ) : (
            <p className="font-display text-2xl text-[var(--color-paper)]">
              <Inline text={T.controls} />
            </p>
          )}
          {controls}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={run} disabled={over} className={btn}>
              {screen === 'challenge' ? L.runChallenge : L.run}
            </button>
            {screen === 'challenge' && (
              <button type="button" onClick={() => go('controls')} className={ghost}>
                {L.backToLab}
              </button>
            )}
          </div>
        </div>
      )}

      {(screen === 'run' || screen === 'crun') && (
        <div className="mt-3">
          <p className="text-sm text-[var(--color-titanium)]">{describe(s)}</p>
          <div className="mx-auto mt-2 max-w-md">
            <Beaker s={s} progress={progress} running />
            <Legend L={L} />
          </div>
          <div className="mt-3">
            <div className="flex justify-between text-sm text-[var(--color-paper)]">
              <span>{finished ? L.complete : T.inProgress}</span>
              <span>{Math.round(progress * 100)}%</span>
            </div>
            <div
              className="mt-1 h-3 w-full overflow-hidden rounded-full bg-white/10"
              role="progressbar"
              aria-valuenow={Math.round(progress * 100)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={L.meter}
            >
              <div className="h-full rounded-full bg-gradient-to-r from-[#7dd3fc] via-[#d4a574] to-[#8bd3a0]" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <Stopwatch t={elapsed} />
            {screen === 'crun' && (
              <span className={`text-sm font-semibold ${elapsed < TARGET ? 'text-[#8bd3a0]' : 'text-[#f0a3a3]'}`}>{elapsed < TARGET ? `${L.countdown} ${fmt(TARGET - elapsed)} s` : L.pastTarget}</span>
            )}
          </div>
          <button type="button" onClick={finish} disabled={!finished} className={`mt-4 ${btn}`}>
            {L.seeResults}
          </button>
        </div>
      )}

      {screen === 'results' && (
        <div className="mt-3">
          <p className="text-lg text-[var(--color-paper)]">{T.finishedIn}</p>
          <div className="mt-2">
            <Stopwatch t={total} frozen />
          </div>
          <p className="mt-1 text-sm text-[var(--color-titanium)]">{describe(s)}</p>

          {practice.length >= 1 && (
            <div className="mt-5 border-t border-[var(--color-gold)]/20 pt-4">
              <p className="font-display text-xl text-[var(--color-gold)]">{T.experimentTitle}</p>
              <p className="mt-1 text-base text-[var(--color-paper)]/90">
                <Inline text={T.experiment} />
              </p>
              <ol className="mt-3 space-y-1.5">
                {practice.map((r, i) => {
                  const prev = practice[i - 1]
                  const ch = (k) => prev && prev[k] !== r[k]
                  const cell = (k, txt) => <span className={ch(k) ? 'font-semibold text-[var(--color-gold)]' : ''}>{txt}</span>
                  return (
                    <li key={i} className="flex flex-wrap justify-between gap-x-3 border-b border-[var(--color-titanium)]/15 pb-1.5 text-sm text-[var(--color-paper)]">
                      <span>
                        {L.runLog} {i + 1}: {cell('temp', `${TEMP.values[r.temp - 1]}°C`)}, {cell('conc', K.conc.levels[r.conc - 1])},{' '}
                        {cell('surface', r.surface === 'powder' ? K.surface.on : K.surface.off)}, {cell('catalyst', `${K.catalyst.label} ${r.catalyst === 'on' ? L.on : L.off}`)}
                      </span>
                      <span className="font-semibold tabular-nums">{fmt(r.time)} s</span>
                    </li>
                  )
                })}
              </ol>
              {insight && <p className="mt-3 rounded-sm border-l-2 border-[var(--color-gold)] pl-3 text-base text-[var(--color-paper)]">{insight}</p>}
              <p className="mt-3 text-lg font-semibold text-[var(--color-gold)]">{T.changing}</p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap gap-3">
            <button type="button" onClick={() => go('controls')} className={btn}>
              {L.tryAgain}
            </button>
            {practice.length >= 2 && (
              <button
                type="button"
                onClick={() => {
                  setS(START)
                  go('challenge')
                }}
                className={ghost}
              >
                {L.challengeMode}
              </button>
            )}
          </div>
          {practice.length < 2 && <p className="mt-2 text-sm text-[var(--color-titanium)]">{L.unlock}</p>}
        </div>
      )}

      {screen === 'cresults' && (
        <div className="mt-3">
          <p className="text-lg text-[var(--color-paper)]">{L.finalTime}</p>
          <div className="mt-2">
            <Stopwatch t={total} frozen />
          </div>
          <p className="mt-1 text-sm text-[var(--color-titanium)]">
            {describe(s)} · {used} {L.points}
          </p>
          <p className={`mt-3 font-display text-3xl ${total < TARGET ? 'text-[#8bd3a0]' : 'text-[var(--color-gold)]'}`}>{total < TARGET ? T.win : T.lose}</p>
          {total < TARGET && T.winNote && (
            <p className="mt-2 text-base text-[var(--color-paper)]/90">
              <Inline text={T.winNote} />
            </p>
          )}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => go('challenge')} className={ghost}>
              {L.tryAgain}
            </button>
            <button type="button" onClick={save} disabled={status === 'saving' || status === 'saved'} className={ghost}>
              {status === 'saved' ? L.saved : L.save}
            </button>
            {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
            <button type="button" onClick={() => sectionRef.current?.nextElementSibling?.scrollIntoView({ behavior: 'smooth', block: 'start' })} className={btn}>
              {L.reflect}
            </button>
          </div>
          {status === 'error' && <p className="mt-2 text-sm text-[var(--color-titanium)]">{L.error}</p>}
          {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your runs" className="mt-2 text-sm text-[var(--color-titanium)]" />}
        </div>
      )}
    </section>
  )
}
