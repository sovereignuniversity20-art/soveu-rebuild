import { useEffect, useRef, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { useLearningLayer } from '../../../lib/learningLayer'
import { MODES, useLearnMode } from '../../../lib/learnMode'
import { setProgress } from '../../../lib/moduleProgress'
import { saveVaultEntry } from '../../../lib/vault'
import SavedToPortfolio from '../../vault/SavedToPortfolio'
import VaultNote from '../../vault/VaultNote'

/**
 * Roots and Resilience labs (2026-12-12): the soil descent scroll scene,
 * the grow lab (Simulation / Kitchen / Garden), the jar test, and the
 * Systems Ledger with the scholar's living plot. Drawn in code (v1) so
 * they work before Hero's scene art exists.
 */

export const CARD = 'rounded-md border border-[#c9a24b]/35 bg-[#1d1610]/70'
export const H = 'font-display text-xl font-semibold text-[var(--color-paper)]'
export const BODY = 'text-base leading-relaxed text-[var(--color-titanium)]'
export const PILL_ON = 'border-[#e0b85a] bg-[#e0b85a]/15 text-[var(--color-paper)]'
export const PILL_OFF = 'border-white/15 text-[var(--color-titanium)] hover:border-[#e0b85a]/60'
export const BTN = 'rounded-full bg-[#e0b85a] px-5 py-2 text-sm font-semibold text-[#1d1610] disabled:opacity-40'
export const FIELD = 'mt-1 w-full rounded border border-white/20 bg-[#14100b] p-3 text-[var(--color-paper)] focus:border-[#e0b85a] focus:outline-none'

export function useReducedMotion() {
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const m = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!m) return
    const on = () => setR(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return r
}

/** Save one activity entry to the Portfolio, with guest and Origins notes. */
export function useLabSave(where) {
  const { user, canSaveToVault } = useAuth()
  const [status, setStatus] = useState(null)
  async function save(promptId, content) {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const { ok } = await saveVaultEntry(
      { source_app: 'soveu-classroom', module_id: null, entry_type: 'activity', prompt_id: promptId, tags: [], content, vault_version: '1.0', client_timestamp: new Date().toISOString() },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }
  const note =
    status === 'saved' ? (
      <SavedToPortfolio className="text-sm text-[var(--color-titanium)]" />
    ) : status === 'guest' || status === 'free' ? (
      <VaultNote kind={status} what="your work" className="text-sm text-[var(--color-titanium)]" />
    ) : status === 'error' ? (
      <span className="text-sm text-[#f0a08a]">That did not save. Check your connection and try again.</span>
    ) : null
  return { status, setStatus, save, note }
}

export function ModeSwitch({ only }) {
  const [mode, setMode] = useLearnMode()
  const list = only ? MODES.filter((m) => only.includes(m.value)) : MODES
  return (
    <div role="radiogroup" aria-label="Lab version" className="flex flex-wrap gap-2">
      {list.map((m) => (
        <button
          key={m.value}
          type="button"
          role="radio"
          aria-checked={(mode || 'simulation') === m.value}
          onClick={() => setMode(m.value)}
          className={`rounded-full border px-3 py-1.5 text-sm ${(mode || 'simulation') === m.value ? PILL_ON : PILL_OFF}`}
        >
          {m.label}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Soil descent                                                         */

/**
 * { type: 'soildescent', title, intro, layers: [{ name, depth, color, text }], end }
 * Scroll down through the horizons. Roots, stones and water drift at
 * different speeds; the current layer names itself.
 */
export function SoilDescent({ block }) {
  const ref = useRef(null)
  const [p, setP] = useState(0)
  const reduced = useReducedMotion()
  const layers = block.layers

  useEffect(() => {
    if (reduced) return
    let raf = 0
    const read = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const span = r.height - window.innerHeight
      setP(Math.min(1, Math.max(0, -r.top / (span || 1))))
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [reduced])

  if (reduced) {
    return (
      <section className={`${CARD} my-8 overflow-hidden`} aria-label={block.title}>
        <p className={`${H} p-5 pb-2`}>{block.title}</p>
        {layers.map((l) => (
          <div key={l.name} className="px-5 py-4" style={{ background: l.color }}>
            <p className="font-display text-lg text-white drop-shadow">{l.name}</p>
            <p className="text-sm text-white/90 drop-shadow">{l.text}</p>
          </div>
        ))}
      </section>
    )
  }

  // The column is 100% tall per layer; the sky sits above it.
  const total = layers.length
  const shift = p * (total - 0.25) // in layer heights
  const idx = Math.min(total - 1, Math.floor(p * total * 0.999))
  const current = p < 0.04 ? null : layers[idx]

  return (
    <section ref={ref} className="relative my-8" style={{ height: `${120 + total * 55}vh` }} aria-label={block.title}>
      <div className="sticky top-0 h-[100svh] overflow-hidden rounded-md border border-[#c9a24b]/35">
        <div className="absolute inset-x-0 top-0" style={{ height: `${(total + 1) * 100}%`, transform: `translateY(${-(shift / (total + 1)) * 100}%)` }}>
          <div style={{ height: `${100 / (total + 1)}%` }} className="relative bg-gradient-to-b from-[#3a5f86] via-[#7aa3c2] to-[#c7d6b0]">
            <p className="absolute inset-x-0 top-[18%] px-6 text-center font-display text-2xl text-white drop-shadow md:text-3xl">{block.title}</p>
            <p className="absolute inset-x-0 top-[30%] mx-auto max-w-md px-6 text-center text-base text-white/95 drop-shadow">{block.intro}</p>
            <GrassEdge />
          </div>
          {layers.map((l, i) => (
            <div key={l.name} style={{ height: `${100 / (total + 1)}%`, background: `linear-gradient(${l.color}, ${layers[i + 1]?.color || l.color})` }} className="relative">
              <LayerTexture kind={l.kind} seed={i} />
            </div>
          ))}
        </div>

        {/* Mid layer: roots and stones, slower than the soil. */}
        <svg viewBox="0 0 100 300" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" style={{ transform: `translateY(${-p * 55}%)` }}>
          <g stroke="#e8d3a8" strokeOpacity="0.55" fill="none" strokeLinecap="round">
            <path d="M22 0 C 24 30, 18 50, 23 80 S 20 120, 26 150" strokeWidth="0.9" />
            <path d="M23 40 C 30 50, 33 62, 38 70" strokeWidth="0.5" />
            <path d="M70 0 C 68 25, 74 45, 69 70 S 72 100, 70 118" strokeWidth="0.8" />
            <path d="M69 30 C 60 42, 56 50, 52 62" strokeWidth="0.45" />
          </g>
        </svg>
        {/* Front layer: water drops sinking, faster than the soil. */}
        <svg viewBox="0 0 100 400" preserveAspectRatio="none" aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" style={{ transform: `translateY(${-p * 30}%)` }}>
          {[8, 34, 57, 81, 92, 15, 46, 75].map((x, i) => (
            <ellipse key={i} cx={x} cy={40 + i * 38 + p * 60} rx="0.9" ry="1.6" fill="#9fd0f0" opacity="0.55" />
          ))}
        </svg>

        <div aria-live="polite" className="absolute inset-x-3 bottom-4 mx-auto max-w-lg rounded-md bg-black/60 p-4 backdrop-blur-sm md:bottom-8">
          {current ? (
            <>
              <p className="font-display text-xl text-[#f2d48a]">{current.name}</p>
              <p className="text-xs text-white/70">{current.depth}</p>
              <p className="mt-1 text-[0.95rem] leading-relaxed text-white/90">{current.text}</p>
            </>
          ) : (
            <p className="text-center text-sm text-white/85">Scroll down to dig.</p>
          )}
        </div>
        <div className="absolute right-2 top-1/2 flex -translate-y-1/2 flex-col gap-1.5" aria-hidden="true">
          {layers.map((l, i) => (
            <span key={l.name} className="h-2.5 w-2.5 rounded-full border border-white/60" style={{ background: current && i <= idx ? '#f2d48a' : 'transparent' }} />
          ))}
        </div>
      </div>
    </section>
  )
}

function GrassEdge() {
  return (
    <svg viewBox="0 0 100 10" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[8%] w-full">
      <path
        d="M0 10 L0 6 Q2 1 3 6 Q5 0 6 6 Q8 2 9 6 Q11 1 13 6 Q14 3 16 6 Q18 0 20 6 Q22 2 24 6 Q26 1 28 6 Q30 3 32 6 Q34 0 36 6 Q38 2 40 6 Q42 1 44 6 Q46 3 48 6 Q50 0 52 6 Q54 2 56 6 Q58 1 60 6 Q62 3 64 6 Q66 0 68 6 Q70 2 72 6 Q74 1 76 6 Q78 3 80 6 Q82 0 84 6 Q86 2 88 6 Q90 1 92 6 Q94 3 96 6 Q98 0 100 6 L100 10 Z"
        fill="#4c6b2f"
      />
    </svg>
  )
}

function LayerTexture({ kind, seed }) {
  const rnd = (n) => {
    const x = Math.sin((seed + 1) * 97.13 + n * 12.9898) * 43758.5453
    return x - Math.floor(x)
  }
  const dots = Array.from({ length: kind === 'rock' ? 10 : 26 }, (_, i) => i)
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
      {kind === 'litter' &&
        dots.map((i) => (
          <ellipse
            key={i}
            cx={rnd(i) * 100}
            cy={rnd(i + 50) * 100}
            rx={2 + rnd(i + 9) * 2}
            ry="0.9"
            transform={`rotate(${rnd(i + 3) * 180} ${rnd(i) * 100} ${rnd(i + 50) * 100})`}
            fill={i % 3 ? '#8a5a2b' : '#a77a3a'}
            opacity="0.8"
          />
        ))}
      {kind === 'topsoil' &&
        dots.map((i) =>
          i % 9 === 0 ? (
            <path key={i} d={`M${rnd(i) * 90} ${rnd(i + 5) * 90} q4 -2 8 0 t8 0`} stroke="#c98a7a" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          ) : (
            <circle key={i} cx={rnd(i) * 100} cy={rnd(i + 7) * 100} r={0.4 + rnd(i + 2) * 0.7} fill="#120c07" opacity="0.6" />
          )
        )}
      {kind === 'subsoil' && dots.map((i) => <circle key={i} cx={rnd(i) * 100} cy={rnd(i + 7) * 100} r={0.5 + rnd(i + 2) * 1.2} fill="#d9a066" opacity="0.45" />)}
      {kind === 'parent' && dots.map((i) => <rect key={i} x={rnd(i) * 100} y={rnd(i + 4) * 100} width={2 + rnd(i + 1) * 4} height={1.5 + rnd(i + 8) * 3} rx="0.8" fill="#a39a8c" opacity="0.7" />)}
      {kind === 'rock' && dots.map((i) => <path key={i} d={`M${rnd(i) * 100} ${rnd(i + 6) * 100} l${6 + rnd(i) * 8} ${rnd(i + 3) * 6 - 3}`} stroke="#3e3a36" strokeWidth="0.5" />)}
    </svg>
  )
}

/* ------------------------------------------------------------------ */
/* Grow lab                                                             */

const SOILS = [
  { value: 'sand', label: 'Sand', color: '#d8c08a', k: 0.5, note: 'Water drains away fast and few nutrients stay, so roots go thirsty.' },
  { value: 'clay', label: 'Clay', color: '#a0674a', k: 0.45, note: 'Holds lots of water but packs tight, so roots struggle to get air.' },
  { value: 'compost', label: 'Compost', color: '#3b2a1c', k: 0.9, note: 'Rich in organic matter and nutrients, and holds water well.' },
  { value: 'potting', label: 'Potting soil', color: '#2c2118', k: 1, note: 'A loose, balanced mix made for growing in containers.' },
]
const SEEDS = [
  { value: 'bean', label: 'Bean', sprout: 5, max: 16 },
  { value: 'lettuce', label: 'Lettuce', sprout: 4, max: 5 },
  { value: 'tomato', label: 'Tomato', sprout: 7, max: 7 },
]
function heightOn(day, seed, soil) {
  const sprout = seed.sprout + (1 - soil.k) * 3
  if (day < sprout) return 0
  const t = day - sprout
  return Math.round(seed.max * soil.k * (1 - Math.exp(-t / 4)) * 10) / 10
}

/** { type: 'growlab', promptId, title, safety, kitchen: [], garden: [], note } */
export function GrowLab({ block, where }) {
  const [mode] = useLearnMode()
  const shown = mode || 'simulation'
  const [safe, setSafe] = useState(false)
  const [soil, setSoil] = useState('')
  const [seed, setSeed] = useState('')
  const [prediction, setPrediction] = useState('')
  const [seen, setSeen] = useState('')
  const [questions, setQuestions] = useState('')
  const [day, setDay] = useState(0)
  const [playing, setPlaying] = useState(false)
  const { status, setStatus, save, note } = useLabSave(where)
  const seedObj = SEEDS.find((s) => s.value === seed) || SEEDS[0]

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setDay((d) => (d >= 14 ? (setPlaying(false), 14) : d + 1)), 450)
    return () => clearInterval(id)
  }, [playing])

  const ready = soil && seed && prediction.trim()
  const touched = () => status === 'saved' && setStatus(null)

  return (
    <section className={`${CARD} my-8 p-5`}>
      <p className={H}>{block.title}</p>

      <div className="mt-4 rounded-md border border-[#f0a08a]/50 bg-[#f0a08a]/10 p-4">
        <p className="font-semibold text-[var(--color-paper)]">Safety first</p>
        <p className={`${BODY} mt-1 text-[0.95rem]`}>{block.safety}</p>
        <label className="mt-3 flex items-center gap-3 text-[var(--color-paper)]">
          <input type="checkbox" className="h-5 w-5 accent-[#e0b85a]" checked={safe} onChange={(e) => setSafe(e.target.checked)} />I read this and I will follow it.
        </label>
      </div>

      <fieldset disabled={!safe} className={`mt-5 space-y-4 ${safe ? '' : 'opacity-50'}`}>
        <legend className="font-display text-lg text-[var(--color-paper)]">Set up your test</legend>
        <div>
          <p className="text-sm text-[var(--color-titanium)]">Soil</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {SOILS.map((s) => (
              <button
                key={s.value}
                type="button"
                aria-pressed={soil === s.value}
                onClick={() => (setSoil(s.value), touched())}
                className={`rounded-full border px-3 py-1.5 text-sm ${soil === s.value ? PILL_ON : PILL_OFF}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm text-[var(--color-titanium)]">Seed</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {SEEDS.map((s) => (
              <button
                key={s.value}
                type="button"
                aria-pressed={seed === s.value}
                onClick={() => (setSeed(s.value), touched())}
                className={`rounded-full border px-3 py-1.5 text-sm ${seed === s.value ? PILL_ON : PILL_OFF}`}
              >
                {s.label}
              </button>
            ))}
          </div>
        </div>
        <label className="block">
          <span className="font-semibold text-[var(--color-paper)]">Prediction.</span> <span className="text-[var(--color-titanium)]">I predict ____ will grow best because ____.</span>
          <textarea rows={2} value={prediction} onChange={(e) => (setPrediction(e.target.value), touched())} className={FIELD} />
        </label>
      </fieldset>

      <div className="mt-6">
        <p className="text-sm text-[var(--color-titanium)]">Your lab version (you can switch anytime)</p>
        <div className="mt-1">
          <ModeSwitch />
        </div>
      </div>

      {shown === 'simulation' && (
        <div className="mt-4">
          <p className={BODY}>Your {seedObj.label.toLowerCase()} seed is planted in all four soils. Press play and watch 14 days pass.</p>
          <div className="mt-3 grid grid-cols-4 items-end gap-2 rounded-md bg-gradient-to-b from-[#1f2d3a] to-[#2a3326] p-3 pt-6" style={{ minHeight: '15rem' }}>
            {SOILS.map((s) => {
              const h = heightOn(day, seedObj, s)
              const pct = Math.min(100, (h / 16) * 100)
              return (
                <div key={s.value} className="flex flex-col items-center">
                  <span className="mb-1 text-xs text-white/85">{h ? `${h} cm` : day ? 'not yet' : ''}</span>
                  <svg viewBox="0 0 40 120" className="w-full max-w-[5rem]" aria-label={`${s.label}: ${h} centimeters on day ${day}`} role="img">
                    {h > 0 && (
                      <g>
                        <line x1="20" y1="92" x2="20" y2={92 - pct * 0.8} stroke="#6fa34a" strokeWidth="2" />
                        <ellipse cx={15} cy={92 - pct * 0.8 + 3} rx="6" ry="3" fill="#7fbf55" transform={`rotate(-25 15 ${92 - pct * 0.8 + 3})`} />
                        <ellipse cx={25} cy={92 - pct * 0.8 + 3} rx="6" ry="3" fill="#7fbf55" transform={`rotate(25 25 ${92 - pct * 0.8 + 3})`} />
                        {pct > 45 && <ellipse cx={14} cy={92 - pct * 0.4} rx="5" ry="2.5" fill="#6fae49" transform={`rotate(-20 14 ${92 - pct * 0.4})`} />}
                      </g>
                    )}
                    <path d="M6 92 L34 92 L30 118 L10 118 Z" fill="#9c5b3b" />
                    <rect x="5" y="89" width="30" height="5" rx="1" fill={s.color} />
                  </svg>
                  <span className="mt-1 text-center text-xs text-white">{s.label}</span>
                </div>
              )
            })}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" className={BTN} onClick={() => (day >= 14 && setDay(0), setPlaying((v) => !v))}>
              {playing ? 'Pause' : day >= 14 ? 'Plant again' : 'Play'}
            </button>
            <label className="flex flex-1 items-center gap-2 text-sm text-[var(--color-titanium)]">
              Day {day}
              <input type="range" min="0" max="14" value={day} onChange={(e) => (setPlaying(false), setDay(Number(e.target.value)))} className="flex-1 accent-[#e0b85a]" aria-label="Day" />
            </label>
          </div>
          {day >= 14 && (
            <ul className="mt-3 space-y-1">
              {SOILS.map((s) => (
                <li key={s.value} className="text-sm text-[var(--color-titanium)]">
                  <strong className="text-[var(--color-paper)]">{s.label}:</strong> {s.note}
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-[var(--color-titanium)]">{block.note}</p>
        </div>
      )}
      {shown === 'kitchen' && <Steps items={block.kitchen} />}
      {shown === 'garden' && <Steps items={block.garden} />}

      <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
        <p className="font-display text-lg text-[var(--color-paper)]">Observation log</p>
        <label className="block text-[var(--color-titanium)]">
          What did you see? (sprouting day, height, leaf color)
          <textarea rows={3} value={seen} onChange={(e) => (setSeen(e.target.value), touched())} className={FIELD} />
        </label>
        <label className="block text-[var(--color-titanium)]">
          What questions do you have now?
          <textarea rows={2} value={questions} onChange={(e) => (setQuestions(e.target.value), touched())} className={FIELD} />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!ready || status === 'saving'}
            className={BTN}
            onClick={() => save(block.promptId, { lab: block.title, mode: shown, soil, seed, prediction: prediction.trim(), observations: seen.trim(), questions: questions.trim() })}
          >
            {status === 'saving' ? 'Saving' : 'Save my lab'}
          </button>
          {!ready && <span className="text-xs text-[var(--color-titanium)]">Choose a soil and seed and write a prediction to save.</span>}
          {note}
        </div>
      </div>
    </section>
  )
}

export function Steps({ items }) {
  return (
    <ol className="mt-4 list-decimal space-y-2 pl-6">
      {items.map((s, i) => (
        <li key={i} className={BODY}>
          {s}
        </li>
      ))}
    </ol>
  )
}

/* ------------------------------------------------------------------ */
/* Jar test                                                             */

const JAR_SOILS = [
  { value: 'sandy', label: 'Sandy soil', mix: { sand: 70, silt: 20, clay: 10 } },
  { value: 'loam', label: 'Loam', mix: { sand: 40, silt: 40, clay: 20 } },
  { value: 'clayey', label: 'Clay soil', mix: { sand: 20, silt: 30, clay: 50 } },
]
const STAGES = [
  { label: 'Just shaken', t: 0 },
  { label: '1 minute', t: 1 },
  { label: '2 hours', t: 2 },
  { label: '1 day or more', t: 3 },
]

/** { type: 'jartest', title, steps: [], prompt } */
export function JarTest({ block }) {
  const { layer } = useLearningLayer()
  const [soilKey, setSoilKey] = useState('loam')
  const [stage, setStage] = useState(0)
  const [mine, setMine] = useState('')
  const mix = JAR_SOILS.find((s) => s.value === soilKey).mix
  const settled = { sand: stage >= 1, silt: stage >= 2, clay: stage >= 3 }
  const H_SOIL = 60 // soil fills 60 of 150 jar units once settled
  const hh = (k) => (settled[k] ? (mix[k] / 100) * H_SOIL : 0)
  const murk = 1 - [0, 0.45, 0.8, 1][stage]
  const bottom = 170
  const ySand = bottom - hh('sand')
  const ySilt = ySand - hh('silt')
  const yClay = ySilt - hh('clay')

  return (
    <section className={`${CARD} my-8 p-5`}>
      <p className={H}>{block.title}</p>
      <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]">
        <ol className="list-decimal space-y-2 pl-6">
          {block.steps.map((s, i) => (
            <li key={i} className={BODY}>
              {s}
            </li>
          ))}
        </ol>
        <div>
          <svg viewBox="0 0 120 190" className="mx-auto w-full max-w-[12rem]" role="img" aria-label={`Jar test, ${STAGES[stage].label}`}>
            <rect x="22" y="8" width="76" height="12" rx="3" fill="#8c8c8c" />
            <path d="M20 22 h80 v148 q0 12 -12 12 h-56 q-12 0 -12 -12 Z" fill="#cfe6f0" fillOpacity="0.18" stroke="#e6f2f7" strokeWidth="2" />
            <rect x="22" y="50" width="76" height={bottom - 50} fill="#9cc3d6" opacity="0.28" />
            <rect x="22" y="50" width="76" height={bottom - 50} fill="#8a6a48" opacity={0.85 * murk} />
            {settled.sand && <rect x="22" y={ySand} width="76" height={hh('sand')} fill="#d8c08a" />}
            {settled.silt && <rect x="22" y={ySilt} width="76" height={hh('silt')} fill="#a88a6a" />}
            {settled.clay && <rect x="22" y={yClay} width="76" height={hh('clay')} fill="#7a5a48" />}
            {stage === 3 && (
              <g fontSize="7" fill="#fff">
                <text x="102" y={ySand + hh('sand') / 2 + 2}>
                  sand
                </text>
                <text x="102" y={ySilt + hh('silt') / 2 + 2}>
                  silt
                </text>
                <text x="102" y={yClay + hh('clay') / 2 + 2}>
                  clay
                </text>
              </g>
            )}
          </svg>
          <div className="mt-2 flex flex-wrap justify-center gap-1.5">
            {JAR_SOILS.map((s) => (
              <button
                key={s.value}
                type="button"
                aria-pressed={soilKey === s.value}
                onClick={() => (setSoilKey(s.value), setStage(0))}
                className={`rounded-full border px-2.5 py-1 text-xs ${soilKey === s.value ? PILL_ON : PILL_OFF}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <div className="mt-2 flex items-center justify-center gap-2">
            <button type="button" className="rounded-full border border-[#e0b85a]/60 px-3 py-1 text-sm text-[var(--color-paper)]" onClick={() => setStage(0)}>
              Shake
            </button>
            <button type="button" className={BTN} disabled={stage === 3} onClick={() => setStage((s) => Math.min(3, s + 1))}>
              Wait
            </button>
          </div>
          <p aria-live="polite" className="mt-1 text-center text-sm text-[var(--color-titanium)]">
            {STAGES[stage].label}
          </p>
          {layer === 'explorer' && stage === 3 && (
            <p className="mt-2 text-center text-xs text-[var(--color-titanium)]">
              Deep Dive: sand {mix.sand}%, silt {mix.silt}%, clay {mix.clay}%. Layer height divided by total soil height, times 100.
            </p>
          )}
        </div>
      </div>
      <div className="mt-5">
        <p className="text-[var(--color-paper)]">{block.prompt}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {['Sand', 'Silt', 'Clay'].map((v) => (
            <button key={v} type="button" aria-pressed={mine === v} onClick={() => setMine(v)} className={`rounded-full border px-3 py-1.5 text-sm ${mine === v ? PILL_ON : PILL_OFF}`}>
              {v}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Systems Ledger and the living plot                                   */

const LEDGER_KEY = 'soveu_roots_ledger'
export function readLedger() {
  try {
    return JSON.parse(localStorage.getItem(LEDGER_KEY) || '{}') || {}
  } catch {
    return {}
  }
}

/**
 * { type: 'systemsledger', promptId, moduleOrder, title, intro,
 *   levels: [{ key, label, options: [] }], writes: [{ key, label }], plotNote }
 */
export function SystemsLedger({ block, where }) {
  const stored = readLedger()[block.moduleOrder] || {}
  const [levels, setLevels] = useState(stored.levels || {})
  const [writes, setWrites] = useState(stored.writes || {})
  const { status, setStatus, save, note } = useLabSave(where)

  useEffect(() => {
    try {
      const all = readLedger()
      all[block.moduleOrder] = { levels, writes }
      localStorage.setItem(LEDGER_KEY, JSON.stringify(all))
    } catch {
      /* still works for this visit */
    }
  }, [levels, writes, block.moduleOrder])

  const touched = () => status === 'saved' && setStatus(null)
  const anything = Object.keys(levels).length || Object.values(writes).some((v) => v?.trim())

  return (
    <section className={`${CARD} my-8 p-5`}>
      <p className={H}>{block.title}</p>
      {block.intro && <p className={`${BODY} mt-1`}>{block.intro}</p>}
      <div className={`mt-4 grid gap-5 ${block.noPlot ? '' : 'md:grid-cols-[minmax(0,1fr)_minmax(0,17rem)]'}`}>
        <div className="space-y-4">
          {block.levels.map((l) => (
            <div key={l.key}>
              <p className="font-semibold text-[var(--color-paper)]">{l.label}</p>
              <div role="radiogroup" aria-label={l.label} className="mt-1 flex flex-wrap gap-2">
                {l.options.map((o, i) => (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={levels[l.key] === i}
                    onClick={() => (setLevels((v) => ({ ...v, [l.key]: i })), touched())}
                    className={`rounded-full border px-3 py-1.5 text-sm ${levels[l.key] === i ? PILL_ON : PILL_OFF}`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
        {!block.noPlot && (
          <figure>
            <LivingPlot levels={levels} />
            <figcaption className="mt-1 text-center text-xs text-[var(--color-titanium)]">{block.plotNote}</figcaption>
          </figure>
        )}
      </div>
      <div className="mt-5 space-y-3">
        {block.writes.map((w) => (
          <label key={w.key} className="block text-[var(--color-titanium)]">
            <span className="font-semibold text-[var(--color-paper)]">{w.label}</span> {w.hint}
            <textarea rows={2} value={writes[w.key] || ''} onChange={(e) => (setWrites((v) => ({ ...v, [w.key]: e.target.value })), touched())} className={FIELD} />
          </label>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={BTN}
          disabled={!anything || status === 'saving'}
          onClick={() => {
            if (block.progressKey) setProgress(block.progressKey, 'ledger')
            save(block.promptId, {
              ledger: block.title,
              levels: Object.fromEntries(block.levels.map((l) => [l.label, l.options[levels[l.key]] ?? null])),
              writes: Object.fromEntries(block.writes.map((w) => [w.label, (writes[w.key] || '').trim()])),
            })
          }}
        >
          {status === 'saving' ? 'Saving' : 'Save my ledger'}
        </button>
        {note}
      </div>
    </section>
  )
}

/** The scholar's plot, drawn from Ledger levels (0 low, 1 medium, 2 high; water 0 slow, 1 medium, 2 fast). */
export function LivingPlot({ levels }) {
  const om = levels.organic ?? -1
  const life = levels.life ?? -1
  const water = levels.water ?? -1
  const soilTop = ['#8b6a4a', '#5e4430', '#3a2a1d'][om] || '#9a7a58'
  const soilBottom = ['#a07c58', '#7a5a40', '#5a4230'][om] || '#ab8b68'
  const crumbs = om < 0 ? 0 : [6, 16, 30][om]
  const strength = (levels.nutrients ?? -1) >= 0 ? levels.nutrients : (levels.energy ?? -1)
  const growth = levels.growth ?? -1
  const plants = strength < 0 ? 0 : [1, 2, 4][strength]
  const worms = life < 0 ? 0 : [0, 2, 5][life]
  const roots = life < 0 ? 0 : [0, 2, 4][life]
  const r = (n) => {
    const x = Math.sin(n * 91.7) * 9999
    return x - Math.floor(x)
  }
  return (
    <svg viewBox="0 0 200 160" className="w-full rounded border border-white/15" role="img" aria-label="Your plot of land">
      <defs>
        <linearGradient id="plot-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={soilTop} />
          <stop offset="1" stopColor={soilBottom} />
        </linearGradient>
        <linearGradient id="plot-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#25405e" />
          <stop offset="1" stopColor="#8fb0c8" />
        </linearGradient>
      </defs>
      <rect width="200" height="60" fill="url(#plot-sky)" />
      <circle cx="168" cy="20" r="9" fill="#f2d48a" />
      <rect y="60" width="200" height="100" fill="url(#plot-soil)" />
      {Array.from({ length: crumbs }, (_, i) => (
        <circle key={i} cx={r(i + 1) * 200} cy={64 + r(i + 40) * 92} r={0.8 + r(i + 7) * 1.4} fill="#1b130c" opacity="0.55" />
      ))}
      {Array.from({ length: roots }, (_, i) => (
        <path key={i} d={`M${30 + i * 45} 60 q${-6 + r(i) * 12} 20 ${-3 + r(i + 2) * 6} 45`} stroke="#e8d3a8" strokeOpacity="0.6" strokeWidth="1" fill="none" />
      ))}
      {Array.from({ length: worms }, (_, i) => (
        <path key={i} d={`M${20 + r(i + 11) * 150} ${80 + r(i + 13) * 60} q5 -4 10 0 t10 0`} stroke="#d4908a" strokeWidth="2.6" strokeLinecap="round" fill="none" />
      ))}
      {Array.from({ length: plants }, (_, i) => {
        const x = 30 + (i + 0.5) * (150 / plants)
        const h = strength === 0 ? 10 : strength === 1 ? 18 : 28
        return (
          <g key={`pl${i}`} stroke={growth === 2 ? '#b08a3a' : growth === 0 || strength === 0 ? '#9aa35a' : '#6fb04f'} fill="none" strokeWidth="1.6" strokeLinecap="round">
            <path d={`M${x} 60 v${-h}`} />
            <path d={`M${x} ${60 - h * 0.55} q${-7} ${-3} ${-9} ${-8} M${x} ${60 - h * 0.8} q${7} ${-3} ${9} ${-8}`} />
          </g>
        )
      })}
      {water === 0 && <ellipse cx="80" cy="60" rx="34" ry="3.5" fill="#9fd0f0" opacity="0.85" />}
      {water === 1 && [40, 90, 140, 170].map((x, i) => <ellipse key={i} cx={x} cy={78 + (i % 2) * 18} rx="1.5" ry="2.5" fill="#9fd0f0" opacity="0.8" />)}
      {water === 2 && [35, 85, 135, 175].map((x, i) => <line key={i} x1={x} y1="62" x2={x - 2} y2="150" stroke="#9fd0f0" strokeWidth="1.2" strokeDasharray="3 4" opacity="0.8" />)}
      <path d="M0 60 L200 60" stroke="#6d5236" strokeWidth="1.5" />
    </svg>
  )
}
