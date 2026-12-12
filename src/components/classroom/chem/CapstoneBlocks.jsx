import { useEffect, useRef, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { setProgress } from '../../../lib/moduleProgress'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import { usePrefersReducedMotion } from '../MediaBlocks'
import SystemIcon from './SystemIcons'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Chemistry Module 11, "Systems of Change: Capstone Challenge" (2026-12-11).
 *   capstonestudio  base44 Screens 1 to 7, one project the scholar builds
 *                   step by step with a progress bar: pathway opening,
 *                   choose a system, map the chemistry (tap or drag each
 *                   concept onto the system diagram), barriers (locks
 *                   appear), propose a change (lightbulb glows), predict
 *                   the outcome (problem to improved), capstone artifact
 *                   (the Portfolio folder opens on the scholar's own system
 *                   map) and Submit Project.
 *   rubriccheck     Screen 9: the scholar-friendly rubric with a self-check
 *                   against the formal levels.
 *   coursecomplete  Screen 12: SoveU logo glowing over a future city.
 * Every step sets a flag (moduleProgress) so the Systems Translator badge
 * unlocks only after the spec's assessment steps. Work in progress is kept
 * in this browser tab (sessionStorage) so a refresh doesn't lose it; the
 * project itself saves to the Portfolio. No Make webhook, no audio.
 */

const goldBtn = 'rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40'
const chip = (on) =>
  `rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${on ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`
const field = 'mt-1 w-full rounded-sm border border-[var(--color-gold)]/40 bg-[#f5e6d3] p-3 text-base text-[#2a1c0d] placeholder:text-[#6b4a22]/70'
const words = (s) => (s || '').trim().split(/\s+/).filter(Boolean).length
const STEPS = ['intro', 'choose', 'map', 'barriers', 'design', 'predict', 'artifact']
const CONCEPTS = ['energy', 'concentration', 'catalysts', 'barriers']

function load(key) {
  try {
    return JSON.parse(sessionStorage.getItem(key) || 'null')
  } catch {
    return null
  }
}

export function CapstoneStudio({ block, Inline, where = {} }) {
  const still = usePrefersReducedMotion()
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const systems = block.systems || []
  const key = `soveu-capstone:${block.progressKey}`
  const saved = load(key) || {}
  const [step, setStep] = useState(saved.step || 'intro')
  const [sys, setSys] = useState(saved.sys || null)
  const [placed, setPlaced] = useState(saved.placed || {}) // slot concept -> true when placed correctly
  const [bars, setBars] = useState(saved.bars || [])
  const [plan, setPlan] = useState(saved.plan || { change: '', why: '', who: '' })
  const [pred, setPred] = useState(saved.pred || {})
  const [predWhy, setPredWhy] = useState(saved.predWhy || '')
  const [extra, setExtra] = useState(saved.extra || '')
  const [held, setHeld] = useState(null)
  const [miss, setMiss] = useState(null)
  const [ghost, setGhost] = useState(null)
  const [status, setStatus] = useState(null)
  const drag = useRef(null)
  const S = systems.find((s) => s.id === sys)

  useEffect(() => {
    try {
      sessionStorage.setItem(key, JSON.stringify({ step, sys, placed, bars, plan, pred, predWhy, extra }))
    } catch {
      /* private mode: keep going without saving the draft */
    }
  }, [key, step, sys, placed, bars, plan, pred, predWhy, extra])

  const go = (s) => {
    setStep(s)
    setStatus(null)
  }
  const n = STEPS.indexOf(step)
  const mappedAll = CONCEPTS.every((c) => placed[c])
  const designedOk = ['change', 'why', 'who'].every((k) => words(plan[k]) >= 3)
  const predictedOk = (block.predict || []).every((p) => pred[p.id]) && words(predWhy) >= 8
  const flag = (f) => block.progressKey && setProgress(block.progressKey, f)

  // Placing a concept on a slot of the diagram: the slot's id is the concept that belongs there.
  const place = (concept, slot) => {
    if (!concept || !slot) return
    if (concept === slot) {
      const next = { ...placed, [slot]: true }
      setPlaced(next)
      setMiss(null)
      if (CONCEPTS.every((c) => next[c])) flag('mapped')
    } else {
      setMiss(slot)
      setTimeout(() => setMiss(null), 900)
    }
    setHeld(null)
  }
  useEffect(() => {
    if (!ghost) return
    const move = (e) => {
      const d = drag.current
      if (!d) return
      if (!d.moved && Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) d.moved = true
      if (d.moved) setGhost({ id: d.id, x: e.clientX, y: e.clientY })
    }
    const up = (e) => {
      const d = drag.current
      drag.current = null
      setGhost(null)
      if (!d || !d.moved) return
      const el = document.elementFromPoint(e.clientX, e.clientY)?.closest('[data-slot]')
      if (el) place(d.id, el.getAttribute('data-slot'))
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  })

  async function submit() {
    flag('submitted')
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const response = [
      `System: ${S.name}`,
      ...CONCEPTS.map((c) => `${L.concepts[c]}: ${S.map[c]}`),
      `Barriers: ${bars.join(', ')}`,
      `${L.change}: ${plan.change.trim()}`,
      `${L.whyHelps}: ${plan.why.trim()}`,
      `${L.whoHelps}: ${plan.who.trim()}`,
      ...(block.predict || []).map((p) => `${p.label}: ${L.levels[pred[p.id]]}`),
      `${L.predictWhy}: ${predWhy.trim()}`,
      extra.trim() && `${L.extraLabel}: ${extra.trim()}`,
    ]
      .filter(Boolean)
      .join('\n')
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['capstone'],
        content: { activity: block.title, prompt: `${block.title}: ${S.name}`, response },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  const improved = Object.values(pred).filter((v) => v === 'better').length / Math.max(1, (block.predict || []).length)

  return (
    <section aria-label={block.title} className="relative my-8 overflow-hidden rounded-sm border border-[var(--color-gold)]/40 bg-[radial-gradient(ellipse_at_50%_0%,#24205a,#0e0c2a_70%)] p-5">
      {/* progress bar */}
      <div className="mb-4">
        <div className="flex justify-between text-xs text-[var(--color-paper)]/70">
          <span>{L.progress}</span>
          <span>
            {n + 1} / {STEPS.length}
          </span>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-[#14113a]" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={n + 1} aria-label={L.progress}>
          <div
            className="h-full rounded-full bg-[var(--color-gold)] shadow-[0_0_10px_rgba(232,200,121,0.7)]"
            style={{ width: `${((n + 1) / STEPS.length) * 100}%`, transition: still ? 'none' : 'width 600ms ease' }}
          />
        </div>
      </div>

      {step === 'intro' && (
        <>
          <p className="whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">
            <Inline text={block.intro} />
          </p>
          <Pathway systems={systems} still={still} />
          <button type="button" onClick={() => go('choose')} className={goldBtn}>
            {L.begin}
          </button>
        </>
      )}

      {step === 'choose' && (
        <>
          <p className="font-display text-2xl text-[var(--color-paper)]">{L.choose}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3" role="radiogroup" aria-label={L.choose}>
            {systems.map((s) => {
              const on = sys === s.id
              return (
                <button
                  key={s.id}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    if (s.id !== sys) {
                      setSys(s.id)
                      setPlaced({})
                    }
                  }}
                  className={`flex flex-col items-center rounded-sm border px-3 py-4 transition-all ${on ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 shadow-[0_0_18px_rgba(232,200,121,0.35)]' : 'border-[var(--color-gold)]/30 bg-[#0e0c2a]/60'}`}
                >
                  <span className="text-[var(--color-gold)]" style={on && !still ? { animation: 'soft-pulse 1.8s ease-in-out infinite' } : undefined}>
                    <SystemIcon name={s.icon} className="h-12 w-12" />
                  </span>
                  <span className="mt-2 text-base font-semibold text-[var(--color-paper)]">{s.name}</span>
                </button>
              )
            })}
          </div>
          <button type="button" disabled={!sys} onClick={() => go('map')} className={`mt-5 ${goldBtn}`}>
            {L.continue}
          </button>
        </>
      )}

      {(step === 'map' || step === 'barriers') && S && (
        <>
          <p className="whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">{step === 'map' ? L.mapPrompt : L.barrierPrompt}</p>
          {step === 'map' && <p className="mt-1 text-sm text-[var(--color-paper)]/75">{L.mapHint}</p>}
          {step === 'map' && (
            <div className="mt-3 flex flex-wrap gap-2" aria-label={L.conceptsLabel}>
              {CONCEPTS.filter((c) => !placed[c]).map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={held === c}
                  onPointerDown={(e) => {
                    drag.current = { id: c, x0: e.clientX, y0: e.clientY, moved: false }
                    setGhost({ id: c, x: e.clientX, y: e.clientY, hidden: true })
                  }}
                  onClick={() => setHeld(held === c ? null : c)}
                  className={`touch-none select-none ${chip(held === c)}`}
                >
                  {L.concepts[c]}
                </button>
              ))}
              {mappedAll && <p className="text-base font-semibold text-[var(--color-gold)]">{L.mapped}</p>}
            </div>
          )}
          {/* the system diagram: the system at the top, its four parts below */}
          <div className="mt-4 flex flex-col items-center" aria-hidden="true">
            <span className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[var(--color-gold)] bg-[#14113a] text-[var(--color-gold)] shadow-[0_0_18px_rgba(232,200,121,0.4)]">
              <SystemIcon name={S.icon} className="h-8 w-8" />
            </span>
            <svg viewBox="0 0 200 18" className="h-4 w-1/2">
              <path d="M100 0 V8 M50 18 V8 H150 V18" fill="none" stroke="#e8c879" strokeOpacity="0.6" strokeWidth="1.5" />
            </svg>
          </div>
          <div className="relative mt-1 grid grid-cols-2 gap-2">
            {CONCEPTS.map((c) => {
              const on = placed[c]
              const locked = step === 'barriers' && CONCEPTS.indexOf(c) < bars.length // one lock per barrier chosen
              return (
                <button
                  key={c}
                  type="button"
                  data-slot={c}
                  disabled={step !== 'map' || on}
                  onClick={() => held && place(held, c)}
                  aria-label={on ? `${L.concepts[c]}: ${S.map[c]}` : `${L.slot}: ${S.map[c]}`}
                  className={`relative rounded-sm border p-3 text-left text-sm leading-snug transition-all ${
                    on
                      ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/12 text-[var(--color-paper)] shadow-[0_0_16px_rgba(232,200,121,0.35)]'
                      : miss === c
                        ? 'border-[#c4402b] bg-[#c4402b]/10 text-[var(--color-paper)]'
                        : 'border-dashed border-[var(--color-gold)]/40 bg-[#0e0c2a]/70 text-[var(--color-paper)]/85'
                  }`}
                >
                  <span className={`block pr-7 text-[11px] font-semibold uppercase tracking-[0.05em] ${on ? 'text-[var(--color-gold)]' : 'text-[var(--color-titanium)]'}`}>
                    {on ? L.concepts[c] : '?'}
                  </span>
                  <span className="mt-1 block">{S.map[c]}</span>
                  {step === 'barriers' && (
                    <span className="absolute right-1.5 top-1.5 text-[var(--color-paper)]" style={{ opacity: locked ? 1 : 0, transition: still ? 'none' : 'opacity 350ms ease' }} aria-hidden="true">
                      <SystemIcon name="lock" className="h-6 w-6" />
                    </span>
                  )}
                </button>
              )
            })}
          </div>
          {miss && <p className="mt-2 text-sm text-[#ff8a73]">{L.notThere}</p>}
          {step === 'map' ? (
            <button type="button" disabled={!mappedAll} onClick={() => go('barriers')} className={`mt-5 ${goldBtn}`}>
              {L.toBarriers}
            </button>
          ) : (
            <>
              <div className="mt-4 flex flex-wrap gap-2">
                {(block.barriers || []).map((b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={bars.includes(b)}
                    onClick={() => setBars(bars.includes(b) ? bars.filter((x) => x !== b) : [...bars, b])}
                    className={chip(bars.includes(b))}
                  >
                    {b}
                  </button>
                ))}
              </div>
              <button
                type="button"
                disabled={!bars.length}
                onClick={() => {
                  flag('barriers')
                  go('design')
                }}
                className={`mt-5 ${goldBtn}`}
              >
                {L.toDesign}
              </button>
            </>
          )}
        </>
      )}

      {step === 'design' && S && (
        <>
          <div className="flex items-start gap-4">
            <Bulb level={['change', 'why', 'who'].filter((k) => words(plan[k]) >= 3).length} still={still} />
            <p className="whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">{L.designPrompt}</p>
          </div>
          {[
            ['change', L.change, L.changePh],
            ['why', L.whyHelps, L.whyPh],
            ['who', L.whoHelps, L.whoPh],
          ].map(([k, label, ph]) => (
            <label key={k} className="mt-4 block">
              <span className="text-base font-semibold text-[var(--color-paper)]">{label}</span>
              <textarea rows={3} value={plan[k]} placeholder={ph} onChange={(e) => setPlan({ ...plan, [k]: e.target.value })} className={field} />
            </label>
          ))}
          <button
            type="button"
            disabled={!designedOk}
            onClick={() => {
              flag('designed')
              go('predict')
            }}
            className={`mt-5 ${goldBtn}`}
          >
            {L.toPredict}
          </button>
        </>
      )}

      {step === 'predict' && S && (
        <>
          <p className="whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">{L.predictPrompt}</p>
          {/* problem to improved */}
          <div className="mt-4" aria-hidden="true">
            <div className="flex justify-between text-xs font-semibold uppercase tracking-[0.12em]">
              <span className="text-[#ff8a73]">{L.problem}</span>
              <span className="text-[#9be3b0]">{L.improved}</span>
            </div>
            <div className="mt-1 h-3 overflow-hidden rounded-full bg-[linear-gradient(90deg,#7a2a1f,#14113a)]">
              <div className="h-full rounded-full bg-[linear-gradient(90deg,#d4a574,#9be3b0)]" style={{ width: `${8 + improved * 92}%`, transition: still ? 'none' : 'width 700ms ease' }} />
            </div>
          </div>
          <div className="mt-4 space-y-3">
            {(block.predict || []).map((p) => (
              <div key={p.id} role="radiogroup" aria-label={p.label}>
                <p className="text-base font-semibold text-[var(--color-paper)]">{p.label}</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  {['better', 'same', 'worse'].map((v) => (
                    <button key={v} type="button" role="radio" aria-checked={pred[p.id] === v} onClick={() => setPred({ ...pred, [p.id]: v })} className={chip(pred[p.id] === v)}>
                      {L.levels[v]}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <label className="mt-4 block">
            <span className="text-base font-semibold text-[var(--color-paper)]">{L.predictWhy}</span>
            <textarea rows={3} value={predWhy} placeholder={L.predictPh} onChange={(e) => setPredWhy(e.target.value)} className={field} />
          </label>
          <button
            type="button"
            disabled={!predictedOk}
            onClick={() => {
              flag('predicted')
              go('artifact')
            }}
            className={`mt-5 ${goldBtn}`}
          >
            {L.toArtifact}
          </button>
        </>
      )}

      {step === 'artifact' && S && (
        <>
          <p className="font-display text-2xl text-[var(--color-paper)]">{L.artifactPrompt}</p>
          <Folder still={still} />
          {/* the scholar's own visual system map, built from their work */}
          <div className="rounded-sm border border-[var(--color-gold)]/50 bg-[#f5e6d3] p-4 text-[#2a1c0d]">
            <p className="flex items-center gap-2 font-display text-xl">
              <span className="text-[#8a6420]">
                <SystemIcon name={S.icon} className="h-7 w-7" />
              </span>
              {L.mapTitle}: {S.name}
            </p>
            <ul className="mt-3 grid gap-1.5 text-sm sm:grid-cols-2">
              {CONCEPTS.map((c) => (
                <li key={c} className="rounded-sm border border-[#8a6420]/40 bg-white/50 p-2">
                  <span className="font-semibold">{L.concepts[c]}:</span> {S.map[c]}
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm">
              <span className="font-semibold">{L.barriersLabel}:</span> {bars.join(', ')}
            </p>
            <p className="mt-2 text-sm">
              <span className="font-semibold">{L.change}:</span> {plan.change}
            </p>
            <p className="mt-1 text-sm">
              <span className="font-semibold">{L.whyHelps}:</span> {plan.why}
            </p>
            <p className="mt-1 text-sm">
              <span className="font-semibold">{L.whoHelps}:</span> {plan.who}
            </p>
            <p className="mt-2 text-sm">{(block.predict || []).map((p) => `${p.label}: ${L.levels[pred[p.id]]}`).join(' · ')}</p>
          </div>
          <label className="mt-4 block">
            <span className="text-base font-semibold text-[var(--color-paper)]">{L.extraLabel}</span>
            <span className="block text-sm text-[var(--color-paper)]/70">{L.extraHint}</span>
            <textarea rows={4} value={extra} placeholder={L.extraPh} onChange={(e) => setExtra(e.target.value)} className={field} />
          </label>
          <button type="button" onClick={submit} disabled={status === 'saving' || status === 'saved'} className={`mt-5 ${goldBtn}`}>
            {status === 'saved' ? L.submitted : L.submit}
          </button>
          <div aria-live="polite">
            {status === 'saved' && <SavedToPortfolio as="p" text={L.savedNote || 'Your capstone is in your Portfolio.'} className="mt-2 text-base text-[var(--color-paper)]" />}
            {status === 'error' && <p className="mt-2 text-sm text-[#e0553d]">{L.error}</p>}
            {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your capstone" className="mt-2 text-sm text-[var(--color-titanium)]" />}
          </div>
        </>
      )}

      {step !== 'intro' && (
        <button type="button" onClick={() => go(STEPS[n - 1])} className="mt-4 block text-sm text-[var(--color-gold)] underline underline-offset-4">
          {L.back}
        </button>
      )}

      {ghost && !ghost.hidden && (
        <span
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--color-gold)] px-3 py-1.5 text-sm font-semibold text-[var(--color-ink-on-gold)] shadow-lg"
          style={{ left: ghost.x, top: ghost.y }}
        >
          {L.concepts[ghost.id]}
        </span>
      )}
    </section>
  )
}

function Pathway({ systems, still }) {
  // A glowing path that branches to every system.
  const xs = systems.map((_, i) => 36 + i * ((360 - 72) / Math.max(1, systems.length - 1)))
  return (
    <div className="relative my-5" aria-hidden="true">
      <svg viewBox="0 0 360 120" className="w-full">
        {xs.map((x, i) => (
          <path
            key={i}
            d={`M180 118 C180 80 ${x} 80 ${x} 44`}
            fill="none"
            stroke="#e8c879"
            strokeWidth="2.2"
            strokeDasharray="5 6"
            style={still ? undefined : { animation: `flow-dash 1.4s linear ${i * 0.15}s infinite`, filter: 'drop-shadow(0 0 4px rgba(232,200,121,0.8))' }}
          />
        ))}
        <circle cx="180" cy="116" r="5" fill="#e8c879" />
      </svg>
      <div className="absolute inset-x-0 top-0 flex justify-between px-1 text-[var(--color-gold)]">
        {systems.map((s) => (
          <span key={s.id} className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--color-gold)] bg-[#14113a]">
            <SystemIcon name={s.icon} className="h-6 w-6" />
          </span>
        ))}
      </div>
    </div>
  )
}

function Bulb({ level, still }) {
  const k = level / 3
  return (
    <svg viewBox="0 0 48 64" className="h-16 w-12 shrink-0" role="img" aria-label={`${level} of 3`}>
      <circle cx="24" cy="22" r="22" fill="#e8c879" opacity={k * 0.35} style={{ transition: still ? 'none' : 'opacity 600ms ease' }} />
      <path
        d="M24 6 A14 14 0 0 0 16 32 C18 34 18 38 18 40 H30 C30 38 30 34 32 32 A14 14 0 0 0 24 6 Z"
        fill={`rgba(243,220,154,${0.15 + k * 0.85})`}
        stroke="#e8c879"
        strokeWidth="2"
        style={{ transition: still ? 'none' : 'fill 600ms ease' }}
      />
      <path d="M18 45 H30 M19 50 H29 M21 55 H27" stroke="#e8c879" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  )
}

function Folder({ still }) {
  const [open, setOpen] = useState(still)
  useEffect(() => {
    if (still) return
    const t = setTimeout(() => setOpen(true), 150)
    return () => clearTimeout(t)
  }, [still])
  return (
    <svg viewBox="0 0 120 70" className="mx-auto my-3 h-20 w-32" aria-hidden="true" style={{ perspective: 400 }}>
      <path d="M10 18 H44 L50 24 H110 V64 H10 Z" fill="#8a6420" />
      <rect x="18" y="14" width="84" height="40" rx="2" fill="#f5e6d3" />
      <path d="M24 24 H80 M24 32 H92 M24 40 H70" stroke="#8a6420" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M10 30 H110 L104 64 H16 Z"
        fill="#d4a574"
        style={{ transformOrigin: '60px 64px', transform: open ? 'rotateX(55deg)' : 'rotateX(0deg)', transition: still ? 'none' : 'transform 900ms cubic-bezier(.2,.7,.2,1)' }}
      />
    </svg>
  )
}

/* Screen 9 -------------------------------------------------------------- */

export function RubricCheck({ block, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const rows = block.rows || []
  const [rate, setRate] = useState({})
  const [status, setStatus] = useState(null)
  const done = rows.every((r) => rate[r.skill])
  async function complete() {
    if (block.progressKey) setProgress(block.progressKey, 'reviewed')
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'reflection',
        prompt_id: block.promptId,
        tags: ['rubric'],
        content: { prompt: block.title, response: rows.map((r) => `${r.skill}: ${rate[r.skill]}`).join('\n') },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>
      <table className="mt-3 w-full border-collapse text-left text-base">
        <thead>
          <tr className="border-b border-[var(--color-gold)]/40 text-[var(--color-gold)]">
            <th className="py-2 pr-3 font-semibold">{L.skill}</th>
            <th className="py-2 font-semibold">{L.means}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.skill} className="border-b border-[var(--color-gold)]/15 text-[var(--color-paper)]">
              <td className="py-2 pr-3 font-semibold">{r.skill}</td>
              <td className="py-2">{r.means}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 font-display text-xl text-[var(--color-paper)]">{L.selfCheck}</p>
      <div className="mt-2 space-y-4">
        {rows.map((r) => (
          <div key={r.skill} role="radiogroup" aria-label={r.skill}>
            <p className="text-base font-semibold text-[var(--color-paper)]">{r.skill}</p>
            <div className="mt-1 grid grid-cols-3 gap-1.5">
              {(block.levels || []).map((lv, i) => (
                <button
                  key={lv}
                  type="button"
                  role="radio"
                  aria-checked={rate[r.skill] === lv}
                  onClick={() => setRate({ ...rate, [r.skill]: lv })}
                  className={`rounded-sm border px-2 py-2 text-left ${rate[r.skill] === lv ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15' : 'border-[var(--color-gold)]/30'}`}
                >
                  <span className="block text-sm font-semibold text-[var(--color-paper)]">{lv}</span>
                  <span className="block text-xs leading-snug text-[var(--color-paper)]/75">{r.levels[i]}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <button type="button" disabled={!done || status === 'saving' || status === 'saved'} onClick={complete} className={`mt-5 ${goldBtn}`}>
        {status === 'saved' ? L.completed : L.complete}
      </button>
      <div aria-live="polite">
        {status === 'error' && <p className="mt-2 text-sm text-[#e0553d]">{L.error}</p>}
        {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your self-check" className="mt-2 text-sm text-[var(--color-titanium)]" />}
      </div>
    </section>
  )
}

/* Screen 12 ------------------------------------------------------------- */

export function CourseComplete({ block }) {
  const still = usePrefersReducedMotion()
  return (
    <section aria-label={block.label} className="relative my-8 overflow-hidden rounded-sm border border-[var(--color-gold)]/40 bg-[linear-gradient(180deg,#0e0c2a,#2b2766)] px-5 pb-0 pt-8 text-center">
      <img
        src={block.logo}
        alt="SoveU"
        className="mx-auto h-28 w-28 object-contain"
        style={{ filter: 'brightness(1.9) saturate(1.2) drop-shadow(0 0 18px rgba(232,200,121,0.75))', animation: still ? undefined : 'soft-glow 3.2s ease-in-out infinite' }}
      />
      <p className="mt-5 whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">{block.text}</p>
      <p className="mt-4 whitespace-pre-line font-display text-xl leading-snug text-[var(--color-gold)]">{block.closing}</p>
      {/* the future city */}
      <svg viewBox="0 0 360 110" className="mt-6 w-full" aria-hidden="true">
        <g fill="#14113a" stroke="#e8c879" strokeOpacity="0.55" strokeWidth="1.5">
          <rect x="8" y="50" width="40" height="60" />
          <path d="M56 110 V40 L74 24 L92 40 V110 Z" />
          <rect x="100" y="60" width="34" height="50" />
          <path d="M142 110 V30 Q160 10 178 30 V110 Z" />
          <rect x="186" y="44" width="46" height="66" />
          <path d="M240 110 V56 L262 38 L284 56 V110 Z" />
          <rect x="292" y="34" width="28" height="76" />
          <rect x="324" y="62" width="30" height="48" />
        </g>
        {[
          [20, 64],
          [34, 80],
          [70, 54],
          [112, 74],
          [156, 44],
          [166, 70],
          [200, 58],
          [218, 84],
          [258, 70],
          [300, 50],
          [306, 88],
          [336, 76],
        ].map(([x, y]) => (
          <rect key={`${x}-${y}`} x={x} y={y} width="5" height="7" fill="#f3dc9a" opacity="0.85" />
        ))}
      </svg>
    </section>
  )
}
