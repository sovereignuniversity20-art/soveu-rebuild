import { useEffect, useRef, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import { usePrefersReducedMotion } from '../MediaBlocks'
import SystemIcon from './SystemIcons'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Systems Remix lab (2026-12-10), Chemistry Module 6, base44 Screens 2 to 5
 * in one place so each step builds on the system the scholar picked:
 *   2. Choose a system (five cards with icons).
 *   3. The chemistry ideas toolbox (energy, concentration, catalyst, barrier).
 *   4. Map the system: drag (or tap, then tap) each idea onto an example.
 *      Feedback: "Systems change when their conditions change."
 *   5. What controls the system? Pick what speeds it up and what slows it
 *      down; the system's gear turns faster or slower to match.
 * Refinements on top of base44 (nothing removed): every example says whether
 * it is real chemistry or a comparison (a model), the cooking catalyst is
 * yeast's enzymes, not salt (salt actually slows yeast), and Music Streaming
 * and Energy Grids get their own examples. Saves to the Portfolio; no
 * webhook (removed by Hero's privacy rule).
 *
 * { type: 'systemsremix', title, promptId, text: {...}, ideas: [{ id, name, icon, meaning }],
 *   systems: [{ id, name, icon, kind: 'real' | 'model', kindNote, slots: [{ idea, example, why }], note }],
 *   speedOptions: [], slowOptions: [] }
 */
const STEPS = ['choose', 'toolbox', 'map', 'speed', 'done']

export default function SystemsRemix({ block, Inline, where = {} }) {
  const T = block.text || {}
  const ideas = block.ideas || []
  const systems = block.systems || []
  const still = usePrefersReducedMotion()
  const { user, canSaveToVault } = useAuth()
  const root = useRef(null)

  const [step, setStep] = useState('choose')
  const [sysId, setSysId] = useState(null)
  const sys = systems.find((s) => s.id === sysId)
  const [placed, setPlaced] = useState({}) // slot index -> idea id
  const [held, setHeld] = useState(null) // idea id picked up by tap
  const [checked, setChecked] = useState(false)
  const [ups, setUps] = useState([])
  const [downs, setDowns] = useState([])
  const [status, setStatus] = useState(null)

  const go = (s) => {
    setStep(s)
    requestAnimationFrame(() => root.current?.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' }))
  }

  // ---- drag (pointer) with tap fallback, keyboard via buttons ----
  const slotRefs = useRef([])
  const dragRef = useRef(null)
  const [ghost, setGhost] = useState(null)
  const slotAt = (x, y) =>
    slotRefs.current.findIndex((el) => {
      const r = el?.getBoundingClientRect()
      return r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
    })
  useEffect(() => {
    if (!ghost) return
    const move = (e) => {
      const d = dragRef.current
      if (!d) return
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) d.moved = true
      if (d.moved) setGhost({ idea: d.idea, x: e.clientX, y: e.clientY, over: slotAt(e.clientX, e.clientY) })
    }
    const up = (e) => {
      const d = dragRef.current
      if (d?.moved) {
        const i = slotAt(e.clientX, e.clientY)
        if (i >= 0) place(i, d.idea)
      }
      setGhost(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  })
  const startDrag = (e, idea) => {
    dragRef.current = { idea, x0: e.clientX, y0: e.clientY, moved: false }
    setGhost({ idea, x: e.clientX, y: e.clientY, over: -1, hidden: true })
  }
  const tapIdea = (idea) => {
    if (dragRef.current?.moved) {
      dragRef.current = null
      return
    }
    setHeld((h) => (h === idea ? null : idea))
  }
  const place = (i, idea) => {
    setChecked(false)
    setPlaced((p) => {
      const n = { ...p }
      for (const k of Object.keys(n)) if (n[k] === idea) delete n[k]
      n[i] = idea
      return n
    })
    setHeld(null)
  }
  const tapSlot = (i) => {
    if (held) return place(i, held)
    if (placed[i]) {
      setChecked(false)
      setPlaced((p) => {
        const n = { ...p }
        delete n[i]
        return n
      })
    }
  }

  const slots = sys?.slots || []
  const allPlaced = slots.length > 0 && slots.every((_, i) => placed[i])
  const right = slots.filter((s, i) => placed[i] === s.idea).length
  const allRight = checked && right === slots.length
  const ideaOf = (id) => ideas.find((d) => d.id === id)

  // ---- speed: the gear turns faster or slower ----
  const factor = Math.min(4, Math.max(0.25, 1 + 0.6 * ups.length - 0.45 * downs.length))
  const pace = factor > 1.15 ? T.faster : factor < 0.85 ? T.slower : T.steady
  const toggle = (list, set, o) => set(list.includes(o) ? list.filter((x) => x !== o) : [...list, o])

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const lines = [
      `${T.savedSystem}: ${sys.name}`,
      ...slots.map((s) => `${ideaOf(s.idea)?.name}: ${s.example}`),
      `${T.speedPrompt} ${ups.join(', ') || '-'}`,
      `${T.slowPrompt} ${downs.join(', ') || '-'}`,
    ]
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['systems-remix'],
        content: { activity: block.title, prompt: `${block.title}: ${sys.name}`, response: lines.join('\n') },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  const btn = 'rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40'
  const ghostBtn = 'rounded-sm border border-[var(--color-gold)]/50 px-4 py-2.5 text-base font-semibold text-[var(--color-paper)]'
  const stepNo = STEPS.indexOf(step) + 1

  return (
    <section ref={root} aria-label={block.title} className="my-8 scroll-mt-24 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      <div className="flex items-baseline justify-between gap-3">
        {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
        {step !== 'done' && (
          <span className="text-xs text-[var(--color-titanium)]">
            {T.stepLabel} {stepNo} / 4
          </span>
        )}
      </div>

      {step === 'choose' && (
        <div>
          <p className="mt-2 font-display text-2xl text-[var(--color-paper)]">{T.choosePrompt}</p>
          <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
            {systems.map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={sysId === s.id}
                onClick={() => {
                  setSysId(s.id)
                  setPlaced({})
                  setChecked(false)
                  setUps([])
                  setDowns([])
                  setStatus(null)
                }}
                className={`group flex flex-col items-center gap-2 rounded-sm border px-3 py-4 text-base font-semibold transition-colors ${
                  sysId === s.id
                    ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-paper)] shadow-[0_0_18px_rgba(232,200,121,0.35)]'
                    : 'border-[var(--color-gold)]/30 text-[var(--color-paper)]/90'
                }`}
              >
                <span className={`text-[var(--color-gold)] ${still ? '' : 'transition-transform duration-500 group-hover:-translate-y-0.5'} ${sysId === s.id && !still ? 'animate-pulse' : ''}`}>
                  <SystemIcon name={s.icon} className="h-12 w-12" />
                </span>
                {s.name}
              </button>
            ))}
          </div>
          <div className="mt-5">
            <button type="button" className={btn} disabled={!sys} onClick={() => go('toolbox')}>
              {T.continue}
            </button>
          </div>
        </div>
      )}

      {step === 'toolbox' && (
        <div>
          <p className="mt-2 font-display text-2xl text-[var(--color-paper)]">{T.toolboxIntro}</p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {ideas.map((d) => (
              <li key={d.id} className="flex gap-3 rounded-sm border border-[var(--color-gold)]/30 bg-[#0e0c2a]/70 p-3">
                <span className="text-[var(--color-gold)]">
                  <SystemIcon name={d.icon} className="h-10 w-10" />
                </span>
                <span>
                  <span className="block text-lg font-semibold text-[var(--color-paper)]">{d.name}</span>
                  <span className="block text-sm leading-relaxed text-[var(--color-paper)]/85">
                    <Inline text={d.meaning} />
                  </span>
                </span>
              </li>
            ))}
          </ul>
          {T.toolboxNote && (
            <p className="mt-3 text-sm leading-relaxed text-[var(--color-titanium)]">
              <Inline text={T.toolboxNote} />
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={() => go('map')}>
              {T.mapGo}
            </button>
            <button type="button" className={ghostBtn} onClick={() => go('choose')}>
              {T.back}
            </button>
          </div>
        </div>
      )}

      {step === 'map' && sys && (
        <div>
          <div className="mt-2 flex items-center gap-3">
            <span className="text-[var(--color-gold)]">
              <SystemIcon name={sys.icon} className="h-10 w-10" />
            </span>
            <p className="font-display text-2xl text-[var(--color-paper)]">{sys.name}</p>
          </div>
          <p className="mt-2 text-base text-[var(--color-paper)]/90">{T.mapHint}</p>
          {/* idea chips */}
          <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label={T.ideasLabel}>
            {ideas.map((d) => {
              const used = Object.values(placed).includes(d.id)
              return (
                <button
                  key={d.id}
                  type="button"
                  aria-pressed={held === d.id}
                  onPointerDown={(e) => startDrag(e, d.id)}
                  onClick={() => tapIdea(d.id)}
                  className={`flex touch-none select-none items-center gap-2 rounded-full border px-3 py-2 text-base font-semibold ${
                    held === d.id
                      ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]'
                      : used
                        ? 'border-[var(--color-gold)]/20 text-[var(--color-paper)]/50'
                        : 'border-[var(--color-gold)]/60 text-[var(--color-paper)]'
                  }`}
                >
                  <SystemIcon name={d.icon} className="h-6 w-6" />
                  {d.name}
                </button>
              )
            })}
          </div>
          {/* example slots */}
          <ul className="mt-4 grid gap-2">
            {slots.map((s, i) => {
              const d = ideaOf(placed[i])
              const ok = checked && placed[i] === s.idea
              const bad = checked && placed[i] && placed[i] !== s.idea
              return (
                <li key={i}>
                  <button
                    ref={(el) => (slotRefs.current[i] = el)}
                    type="button"
                    onClick={() => tapSlot(i)}
                    aria-label={`${s.example}: ${d ? d.name : T.emptySlot}`}
                    className={`flex w-full items-center gap-3 rounded-sm border p-3 text-left transition-shadow ${
                      ok
                        ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/10 shadow-[0_0_16px_rgba(232,200,121,0.45)]'
                        : bad
                          ? 'border-[#c4402b]/80 bg-[#c4402b]/10'
                          : ghost?.over === i || held
                            ? 'border-dashed border-[var(--color-gold)]'
                            : 'border-dashed border-[var(--color-gold)]/35'
                    }`}
                  >
                    <span className="flex h-11 w-36 shrink-0 items-center justify-center gap-1 rounded-full border border-[var(--color-gold)]/40 bg-[#0e0c2a] text-sm font-semibold text-[var(--color-paper)]">
                      {d ? (
                        <>
                          <SystemIcon name={d.icon} className="h-5 w-5 text-[var(--color-gold)]" />
                          {d.name}
                        </>
                      ) : (
                        <span className="text-[var(--color-titanium)]">?</span>
                      )}
                    </span>
                    <span className="text-base text-[var(--color-paper)]">{s.example}</span>
                  </button>
                  {checked && placed[i] === s.idea && s.why && (
                    <p className="mt-1 pl-2 text-sm leading-relaxed text-[var(--color-paper)]/80">
                      <Inline text={s.why} />
                    </p>
                  )}
                </li>
              )
            })}
          </ul>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            {!allRight && (
              <button type="button" className={btn} disabled={!allPlaced} onClick={() => setChecked(true)}>
                {T.check}
              </button>
            )}
            {checked && !allRight && <span className="text-base text-[var(--color-paper)]">{T.tryAgain.replace('{n}', right).replace('{total}', slots.length)}</span>}
          </div>
          {allRight && (
            <div className="mt-4 rounded-sm border border-[var(--color-gold)]/50 bg-[#0e0c2a]/80 p-4">
              <p className="whitespace-pre-line font-display text-2xl text-[var(--color-gold)]">{T.feedback}</p>
              <p className="mt-3 text-sm leading-relaxed text-[var(--color-paper)]/90">
                <span className="mr-2 rounded-full border border-[var(--color-gold)]/50 px-2 py-0.5 text-xs font-semibold text-[var(--color-gold)]">
                  {sys.kind === 'real' ? T.kindReal : T.kindModel}
                </span>
                <Inline text={sys.kindNote} />
              </p>
              {sys.note && (
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-paper)]/90">
                  <Inline text={sys.note} />
                </p>
              )}
              <button type="button" className={`${btn} mt-4`} onClick={() => go('speed')}>
                {T.speedGo}
              </button>
            </div>
          )}
        </div>
      )}

      {step === 'speed' && sys && (
        <div>
          <div className="mt-3 flex items-center justify-center gap-4 rounded-sm bg-[#0c0a1c] py-5" aria-live="polite">
            <span className="relative text-[var(--color-gold)]">
              <span className="block" style={still ? undefined : { animation: `gear-turn ${(6 / factor).toFixed(2)}s linear infinite` }}>
                <SystemIcon name="gear" className="h-16 w-16" />
              </span>
            </span>
            <span className="text-[var(--color-gold)]">
              <SystemIcon name={sys.icon} className="h-14 w-14" />
            </span>
            <span className="min-w-[7rem]">
              <span className="block text-xs uppercase tracking-[0.14em] text-[var(--color-titanium)]">{sys.name}</span>
              <span className="block font-display text-2xl text-[var(--color-paper)]">{pace}</span>
              <span className="mt-1 block h-1.5 w-28 overflow-hidden rounded-full bg-[var(--color-titanium)]/20">
                <span className="block h-full rounded-full bg-[var(--color-gold)] transition-[width] duration-500" style={{ width: `${(factor / 4) * 100}%` }} />
              </span>
            </span>
          </div>
          <fieldset className="mt-4">
            <legend className="font-display text-xl text-[var(--color-paper)]">{T.speedPrompt}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(block.speedOptions || []).map((o) => (
                <button
                  key={o}
                  type="button"
                  aria-pressed={ups.includes(o)}
                  onClick={() => toggle(ups, setUps, o)}
                  className={`rounded-full border px-3 py-2 text-base font-semibold ${ups.includes(o) ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
                >
                  {o}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-4">
            <legend className="font-display text-xl text-[var(--color-paper)]">{T.slowPrompt}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(block.slowOptions || []).map((o) => (
                <button
                  key={o}
                  type="button"
                  aria-pressed={downs.includes(o)}
                  onClick={() => toggle(downs, setDowns, o)}
                  className={`rounded-full border px-3 py-2 text-base font-semibold ${downs.includes(o) ? 'border-[#d4a574] bg-[#3d2914] text-[var(--color-paper)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
                >
                  {o}
                </button>
              ))}
            </div>
          </fieldset>
          {T.speedNote && (
            <p className="mt-4 text-sm leading-relaxed text-[var(--color-titanium)]">
              <Inline text={T.speedNote} />
            </p>
          )}
          <div className="mt-5">
            <button type="button" className={btn} disabled={!ups.length && !downs.length} onClick={() => go('done')}>
              {T.done}
            </button>
          </div>
        </div>
      )}

      {step === 'done' && sys && (
        <div>
          <p className="mt-2 font-display text-2xl text-[var(--color-paper)]">{T.summaryTitle}</p>
          <ul className="mt-3 space-y-1 text-base text-[var(--color-paper)]/90">
            <li>
              <span className="text-[var(--color-gold)]">{T.savedSystem}:</span> {sys.name}
            </li>
            {slots.map((s, i) => (
              <li key={i}>
                <span className="text-[var(--color-gold)]">{ideaOf(s.idea)?.name}:</span> {s.example}
              </li>
            ))}
            <li>
              <span className="text-[var(--color-gold)]">{T.speedPrompt}</span> {ups.join(', ') || '-'}
            </li>
            <li>
              <span className="text-[var(--color-gold)]">{T.slowPrompt}</span> {downs.join(', ') || '-'}
            </li>
          </ul>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            <button type="button" className={btn} onClick={save} disabled={status === 'saving' || status === 'saved'}>
              {status === 'saved' ? T.saved : T.save}
            </button>
            {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
            <button
              type="button"
              className={ghostBtn}
              onClick={() => {
                setStep('choose')
                setSysId(null)
                setPlaced({})
                setChecked(false)
                setUps([])
                setDowns([])
                setStatus(null)
              }}
            >
              {T.again}
            </button>
          </div>
          {status === 'error' && <p className="mt-2 text-sm text-[#e0553d]">{T.error}</p>}
          {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your remix" className="mt-2 text-sm text-[var(--color-titanium)]" />}
        </div>
      )}

      {ghost && !ghost.hidden && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-[var(--color-gold)] px-3 py-2 text-base font-semibold text-[var(--color-ink-on-gold)]"
          style={{ left: ghost.x, top: ghost.y, boxShadow: '0 0 18px rgba(243,196,107,0.7)' }}
        >
          <SystemIcon name={ideaOf(ghost.idea)?.icon} className="h-5 w-5" />
          {ideaOf(ghost.idea)?.name}
        </div>
      )}
    </section>
  )
}
