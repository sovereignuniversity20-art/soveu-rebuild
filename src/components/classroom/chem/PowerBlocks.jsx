import { useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import { usePrefersReducedMotion } from '../MediaBlocks'
import SystemIcon from './SystemIcons'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Chemistry Module 10, "Chemistry as Power: Who Controls Change?"
 * (2026-12-11). The base44 spec's screens as native blocks:
 *   powerexplorer  Screens 1 to 4: systems pulse, choose a system, what
 *                  chemistry controls (diagram), who controls access and
 *                  what barriers limit it (locks appear).
 *   waterscenario  Screen 5: unsafe water to clean, what matters most.
 *   leaderchoice   Screen 6: if you were in charge (write, or pick an idea).
 *   futurecity     Screen 8: where scientific power should be used first.
 *   communityweb   Screen 9 visual: community silhouettes joined by light.
 * No Make webhook: answers save only to the scholar's Portfolio. No audio
 * answers until parental consent is approved. No flashing; motion is off
 * for reduced-motion users.
 */

const card = 'my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5'
const goldBtn = 'rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40'
const chip = (on) =>
  `rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${on ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`
const fill = (s, vars) => Object.entries(vars).reduce((t, [k, v]) => t.replaceAll(`{${k}}`, v), s || '')
const list = (a) => (a.length < 2 ? a.join('') : `${a.slice(0, -1).join(', ')} and ${a[a.length - 1]}`)

function useSave(where) {
  const { user, canSaveToVault } = useAuth()
  const [status, setStatus] = useState(null)
  const save = async (promptId, prompt, response, tags = []) => {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'reflection',
        prompt_id: promptId,
        tags,
        content: { prompt, response },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }
  return [status, save, setStatus]
}

function SaveRow({ status, onSave, L, what }) {
  return (
    <>
      <button
        type="button"
        onClick={onSave}
        disabled={status === 'saving' || status === 'saved'}
        className="mt-4 rounded-sm border border-[var(--color-gold)]/60 px-4 py-2 text-base font-semibold text-[var(--color-paper)] disabled:opacity-40"
      >
        {status === 'saved' ? L.saved : L.save}
      </button>
      {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
      {status === 'error' && <p className="mt-2 text-sm text-[#e0553d]">{L.error}</p>}
      {(status === 'guest' || status === 'free') && <VaultNote kind={status} what={what} className="mt-2 text-sm text-[var(--color-titanium)]" />}
    </>
  )
}

/* Screens 1 to 4 ------------------------------------------------------- */

export function PowerExplorer({ block, Inline, where = {} }) {
  const still = usePrefersReducedMotion()
  const L = block.labels || {}
  const systems = block.systems || []
  const [step, setStep] = useState('intro')
  const [sys, setSys] = useState(null)
  const [who, setWho] = useState([])
  const [bars, setBars] = useState([])
  const [status, save, setStatus] = useSave(where)
  const S = systems.find((s) => s.id === sys)
  const toggle = (arr, set, v) => {
    set(arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])
    setStatus(null)
  }
  const pulse = (n) => (still ? undefined : { animation: `soft-pulse 2.6s ease-in-out ${n * 0.35}s infinite` })

  return (
    <section aria-label={block.title} className="my-8 overflow-hidden rounded-sm border border-[var(--color-gold)]/40 bg-[radial-gradient(ellipse_at_50%_0%,#24205a,#0e0c2a_70%)] p-5">
      {step === 'intro' && (
        <>
          <p className="whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">
            <Inline text={block.intro} />
          </p>
          <ul className="mt-5 grid grid-cols-5 gap-1" aria-label={L.systemsLabel}>
            {systems.map((s, n) => (
              <li key={s.id} className="flex flex-col items-center text-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-[var(--color-gold)] text-[var(--color-gold)] sm:h-14 sm:w-14" style={pulse(n)}>
                  <SystemIcon name={s.icon} className="h-7 w-7 sm:h-8 sm:w-8" />
                </span>
                <span className="mt-1.5 text-[10px] font-semibold leading-tight text-[var(--color-paper)] sm:text-xs">{s.name}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setStep('choose')} className={`mt-6 ${goldBtn}`}>
            {L.explore}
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
                  onClick={() => setSys(s.id)}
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
          <button type="button" disabled={!sys} onClick={() => setStep('controls')} className={`mt-5 ${goldBtn}`}>
            {L.continue}
          </button>
        </>
      )}

      {step === 'controls' && S && (
        <>
          <p className="text-xs uppercase tracking-[0.16em] text-[var(--color-gold)]">{S.name}</p>
          <p className="mt-1 font-display text-2xl leading-snug text-[var(--color-paper)]">{S.controls}</p>
          {/* System diagram: three things chemistry controls flow through chemistry into the system. */}
          <div className="mt-5 flex flex-col items-center" aria-hidden="true">
            <div className="flex flex-wrap justify-center gap-2">
              {S.parts.map((p) => (
                <span key={p} className="rounded-sm border border-[var(--color-gold)]/50 bg-[#14113a] px-3 py-1.5 text-sm text-[var(--color-paper)]">
                  {p}
                </span>
              ))}
            </div>
            <Flow still={still} />
            <span className="rounded-full border-2 border-[var(--color-gold)] bg-[var(--color-gold)]/15 px-5 py-2 font-impact text-xl uppercase tracking-wide text-[var(--color-gold)] shadow-[0_0_24px_rgba(232,200,121,0.45)]">
              {L.chemistry}
            </span>
            <Flow still={still} />
            <span className="flex flex-col items-center text-[var(--color-gold)]">
              <SystemIcon name={S.icon} className="h-14 w-14" />
              <span className="mt-1 text-sm font-semibold text-[var(--color-paper)]">{S.name}</span>
            </span>
          </div>
          <p className="mt-5 rounded-sm border-l-4 border-[var(--color-gold)] bg-[#0e0c2a]/70 px-3 py-2 text-base leading-relaxed text-[var(--color-paper)]/90">
            <Inline text={S.example} />
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => setStep('access')} className={goldBtn}>
              {L.access}
            </button>
            <button type="button" onClick={() => setStep('choose')} className="text-sm text-[var(--color-gold)] underline underline-offset-4">
              {L.another}
            </button>
          </div>
        </>
      )}

      {(step === 'access' || step === 'done') && S && (
        <>
          {/* Locks appear around the system, one for each barrier chosen. */}
          <div className="relative mx-auto h-36 w-36" aria-hidden="true">
            <span className="absolute inset-0 m-auto flex h-20 w-20 items-center justify-center rounded-full border-2 border-[var(--color-gold)] text-[var(--color-gold)]">
              <SystemIcon name={S.icon} className="h-11 w-11" />
            </span>
            {(block.barriers || []).map((b, n) => {
              const a = (n / 5) * Math.PI * 2 - Math.PI / 2
              const on = bars.includes(b)
              return (
                <span
                  key={b}
                  className="absolute text-[var(--color-paper)]"
                  style={{
                    left: `calc(50% + ${Math.cos(a) * 58}px - 14px)`,
                    top: `calc(50% + ${Math.sin(a) * 58}px - 14px)`,
                    opacity: on ? 1 : 0,
                    transform: on ? 'scale(1)' : 'scale(0.4)',
                    transition: still ? 'none' : 'opacity 350ms ease, transform 350ms ease',
                  }}
                >
                  <SystemIcon name="lock" className="h-7 w-7" />
                </span>
              )
            })}
          </div>
          <fieldset className="mt-4">
            <legend className="font-display text-xl text-[var(--color-paper)]">{fill(L.whoControls, { system: S.name.toLowerCase() })}</legend>
            <p className="mt-1 text-sm text-[var(--color-paper)]/70">{L.multiHint}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(block.controllers || []).map((c) => (
                <button key={c} type="button" aria-pressed={who.includes(c)} onClick={() => toggle(who, setWho, c)} className={chip(who.includes(c))}>
                  {c}
                </button>
              ))}
            </div>
          </fieldset>
          <fieldset className="mt-5">
            <legend className="font-display text-xl text-[var(--color-paper)]">{L.whatBarriers}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {(block.barriers || []).map((b) => (
                <button key={b} type="button" aria-pressed={bars.includes(b)} onClick={() => toggle(bars, setBars, b)} className={chip(bars.includes(b))}>
                  {b}
                </button>
              ))}
            </div>
          </fieldset>
          {step === 'access' ? (
            <button type="button" disabled={!who.length || !bars.length} onClick={() => setStep('done')} className={`mt-5 ${goldBtn}`}>
              {L.think}
            </button>
          ) : (
            <div aria-live="polite" className="mt-5 rounded-sm border border-[var(--color-gold)]/50 bg-[#0e0c2a]/80 p-4">
              <p className="text-base leading-relaxed text-[var(--color-paper)]">
                {fill(L.summary, { system: S.name.toLowerCase(), who: list(who.map((w) => w.toLowerCase())), barriers: list(bars.map((b) => b.toLowerCase())) })}
              </p>
              <p className="mt-2 whitespace-pre-line text-base leading-relaxed text-[var(--color-paper)]/85">
                <Inline text={L.noSingle} />
              </p>
              <SaveRow
                status={status}
                L={L}
                what="your thinking"
                onSave={() => save(block.promptId, `${block.title}: ${S.name}`, `System: ${S.name}. Who controls access: ${who.join(', ')}. Barriers: ${bars.join(', ')}.`, ['systems'])}
              />
            </div>
          )}
        </>
      )}
    </section>
  )
}

function Flow({ still }) {
  return (
    <svg viewBox="0 0 10 40" className="my-1 h-10 w-3" aria-hidden="true">
      <line x1="5" y1="0" x2="5" y2="40" stroke="#e8c879" strokeWidth="2" strokeDasharray="4 5" style={still ? undefined : { animation: 'flow-dash 1.2s linear infinite' }} />
    </svg>
  )
}

/* Screen 5 -------------------------------------------------------------- */

export function WaterScenario({ block, Inline, where = {} }) {
  const still = usePrefersReducedMotion()
  const L = block.labels || {}
  const [pick, setPick] = useState(null)
  const [status, save, setStatus] = useSave(where)
  const opt = (block.options || []).find((o) => o.label === pick)
  const k = pick ? 1 : 0
  const water = k ? '#3b9fd6' : '#8a6a3a'
  const ease = still ? 'none' : 'fill 1600ms ease, opacity 1600ms ease'
  return (
    <section aria-label={block.title} className={card}>
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <p className="mt-2 whitespace-pre-line text-lg leading-relaxed text-[var(--color-paper)]">
        <Inline text={block.text} />
      </p>
      {/* Water system: source, test, filter, disinfect, tap. Shifts from unsafe to clean once a choice is made. */}
      <svg viewBox="0 0 360 130" className="mt-4 w-full" role="img" aria-label={k ? L.clean : L.unsafe}>
        <rect x="0" y="0" width="360" height="130" rx="4" fill="#0e0c2a" />
        <path d="M20 70 H340" stroke="#4a4580" strokeWidth="14" strokeLinecap="round" />
        <path
          d="M20 70 H340"
          stroke={water}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray="10 8"
          style={{ transition: ease, animation: still ? undefined : 'flow-dash-x 1.4s linear infinite' }}
        />
        {(L.steps || []).map((s, n) => {
          const x = 90 + n * 90
          return (
            <g key={s}>
              <circle cx={x} cy="70" r="20" fill="#14113a" stroke={k ? '#e8c879' : '#6b6699'} strokeWidth="2.5" style={{ transition: still ? 'none' : `stroke 600ms ease ${n * 400}ms` }} />
              <text x={x} y="112" textAnchor="middle" fontSize="13" fill="#f3ead8">
                {s}
              </text>
            </g>
          )
        })}
        <path d="M20 40 C20 40 10 52 10 58 A10 10 0 0 0 30 58 C30 52 20 40 20 40 Z" fill={water} style={{ transition: ease }} />
        <path d="M340 40 C340 40 330 52 330 58 A10 10 0 0 0 350 58 C350 52 340 40 340 40 Z" fill={water} style={{ transition: ease }} />
        <text x="20" y="25" textAnchor="middle" fontSize="12" fill={k ? '#9be3b0' : '#ff8a73'}>
          {k ? L.clean : L.unsafe}
        </text>
      </svg>
      <p className="mt-4 font-display text-2xl text-[var(--color-paper)]">{block.prompt}</p>
      <div className="mt-3 flex flex-wrap gap-2" role="radiogroup" aria-label={block.prompt}>
        {(block.options || []).map((o) => (
          <button
            key={o.label}
            type="button"
            role="radio"
            aria-checked={pick === o.label}
            onClick={() => {
              setPick(o.label)
              setStatus(null)
            }}
            className={chip(pick === o.label)}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {opt && (
          <div className="mt-4 rounded-sm border border-[var(--color-gold)]/50 bg-[#0e0c2a]/80 p-4">
            <p className="text-base leading-relaxed text-[var(--color-paper)]">
              <Inline text={opt.why} />
            </p>
            <p className="mt-2 text-base leading-relaxed text-[var(--color-paper)]/85">
              <Inline text={L.after} />
            </p>
            <SaveRow status={status} L={L} what="your choice" onSave={() => save(block.promptId, block.prompt, pick, ['scenario'])} />
          </div>
        )}
      </div>
    </section>
  )
}

/* Screen 6 -------------------------------------------------------------- */

export function LeaderChoice({ block, where = {} }) {
  const L = block.labels || {}
  const [mode, setMode] = useState('write')
  const [text, setText] = useState('')
  const [pick, setPick] = useState(null)
  const [status, save, setStatus] = useSave(where)
  const answer = mode === 'write' ? text.trim() : pick
  return (
    <section aria-label={block.title} className={card}>
      {/* A young leader facing the five systems. */}
      <div className="relative overflow-hidden rounded-sm bg-[radial-gradient(ellipse_at_50%_100%,rgba(232,200,121,0.3),transparent_70%)] pt-3" aria-hidden="true">
        <div className="flex items-start justify-around px-2 text-[var(--color-gold)]">
          {['food', 'water', 'energy', 'medicine', 'chip'].map((ic, n) => (
            <span key={ic} style={{ marginTop: Math.abs(n - 2) * 10 }}>
              <SystemIcon name={ic} className="h-9 w-9" strokeWidth={2.2} />
            </span>
          ))}
        </div>
        <svg viewBox="0 0 360 70" className="mt-1 w-full">
          <circle cx="180" cy="28" r="13" fill="#05040f" stroke="#e8c879" strokeOpacity="0.4" />
          <path d="M148 70 C148 50 160 42 180 42 C200 42 212 50 212 70 Z" fill="#05040f" stroke="#e8c879" strokeOpacity="0.4" />
        </svg>
      </div>
      <p className="mt-2 whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">{block.prompt}</p>
      <div className="mt-3 flex gap-2" role="tablist" aria-label={L.how}>
        {['write', 'pick'].map((m) => (
          <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => (setMode(m), setStatus(null))} className={chip(mode === m)}>
            {m === 'write' ? L.write : L.pick}
          </button>
        ))}
      </div>
      {mode === 'write' ? (
        <textarea
          value={text}
          onChange={(e) => (setText(e.target.value), setStatus(null))}
          rows={4}
          placeholder={L.placeholder}
          aria-label={block.prompt}
          className="mt-3 w-full rounded-sm border border-[var(--color-gold)]/40 bg-[#f5e6d3] p-3 text-base text-[#2a1c0d] placeholder:text-[#6b4a22]/70"
        />
      ) : (
        <div className="mt-3 grid gap-2" role="radiogroup" aria-label={block.prompt}>
          {(block.options || []).map((o) => (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={pick === o}
              onClick={() => (setPick(o), setStatus(null))}
              className={`rounded-sm border px-3 py-2.5 text-left text-base ${pick === o ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-paper)]' : 'border-[var(--color-gold)]/30 text-[var(--color-paper)]/90'}`}
            >
              {o}
            </button>
          ))}
        </div>
      )}
      {answer && <SaveRow status={status} L={L} what="your answer" onSave={() => save(block.promptId, block.prompt, answer, ['reflection'])} />}
    </section>
  )
}

/* Screen 8 -------------------------------------------------------------- */

export function FutureCity({ block, Inline, where = {} }) {
  const still = usePrefersReducedMotion()
  const L = block.labels || {}
  const [pick, setPick] = useState(null)
  const [status, save, setStatus] = useSave(where)
  const opt = (block.options || []).find((o) => o.id === pick)
  const lit = (id) => ({
    opacity: !pick || pick === id ? 1 : 0.3,
    filter: pick === id ? 'drop-shadow(0 0 8px rgba(232,200,121,0.9))' : 'none',
    transition: still ? 'none' : 'opacity 700ms ease, filter 700ms ease',
  })
  const stroke = (id) => (pick === id ? '#f3dc9a' : '#8f88c9')
  return (
    <section aria-label={block.title} className={card}>
      <p className="whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">{block.prompt}</p>
      <svg viewBox="0 0 360 170" className="mt-4 w-full rounded-sm" role="img" aria-label={opt ? opt.label : L.city}>
        <defs>
          <linearGradient id="fc-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0e0c2a" />
            <stop offset="1" stopColor="#2b2766" />
          </linearGradient>
        </defs>
        <rect width="360" height="170" fill="url(#fc-sky)" />
        <path d="M0 150 H360 V170 H0 Z" fill="#14113a" />
        {/* health: a clinic with a cross */}
        <g style={lit('health')} fill="none" stroke={stroke('health')} strokeWidth="2.5">
          <rect x="14" y="80" width="70" height="70" />
          <path d="M49 95 V125 M34 110 H64" strokeWidth="5" />
        </g>
        {/* environment: trees, a solar panel, a wind turbine */}
        <g style={lit('environment')} fill="none" stroke={stroke('environment')} strokeWidth="2.5">
          <path d="M100 150 V128 M92 132 L100 108 L108 132 Z M122 150 V124 M113 128 L122 100 L131 128 Z" />
          <path d="M140 150 V60 M140 60 L128 44 M140 60 L158 56 M140 60 L136 82" />
          <path d="M150 150 L156 132 H176 L170 150" />
        </g>
        {/* education: a school with steps and a pediment */}
        <g style={lit('education')} fill="none" stroke={stroke('education')} strokeWidth="2.5">
          <path d="M188 90 L226 66 L264 90 Z" />
          <path d="M194 90 V146 M210 90 V146 M242 90 V146 M258 90 V146" />
          <path d="M186 146 H266 M182 150 H270" />
          <circle cx="226" cy="80" r="4" />
        </g>
        {/* technology: a tower with an antenna and lit windows */}
        <g style={lit('technology')} fill="none" stroke={stroke('technology')} strokeWidth="2.5">
          <rect x="284" y="50" width="56" height="100" />
          <path d="M312 50 V22 M304 30 Q312 22 320 30 M298 24 Q312 10 326 24" />
          <path d="M294 64 H304 M318 64 H330 M294 84 H304 M318 84 H330 M294 104 H304 M318 104 H330 M294 124 H304 M318 124 H330" />
        </g>
        {[30, 90, 170, 250, 330].map((x, n) => (
          <circle key={x} cx={x} cy={18 + (n % 2) * 14} r="1.3" fill="#f3ead8" opacity="0.8" />
        ))}
      </svg>
      <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label={block.prompt}>
        {(block.options || []).map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={pick === o.id} onClick={() => (setPick(o.id), setStatus(null))} className={chip(pick === o.id)}>
            {o.label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {opt && (
          <div className="mt-4 rounded-sm border border-[var(--color-gold)]/50 bg-[#0e0c2a]/80 p-4">
            <p className="text-base leading-relaxed text-[var(--color-paper)]">
              <Inline text={opt.line} />
            </p>
            <SaveRow status={status} L={L} what="your choice" onSave={() => save(block.promptId, block.prompt, opt.label, ['future'])} />
          </div>
        )}
      </div>
    </section>
  )
}

/* Screen 9 visual ------------------------------------------------------- */

export function CommunityWeb({ block }) {
  const still = usePrefersReducedMotion()
  const pts = [
    [40, 92],
    [98, 60],
    [150, 100],
    [205, 58],
    [258, 96],
    [318, 64],
  ]
  return (
    <div className="my-6" role="img" aria-label={block.label}>
      <svg viewBox="0 0 360 150" className="w-full">
        {pts.slice(0, -1).map(([x, y], n) => {
          const [x2, y2] = pts[n + 1]
          return (
            <line
              key={n}
              x1={x}
              y1={y - 22}
              x2={x2}
              y2={y2 - 22}
              stroke="#e8c879"
              strokeWidth="2"
              strokeDasharray="5 6"
              opacity="0.85"
              style={still ? undefined : { animation: `flow-dash 1.6s linear ${n * 0.2}s infinite`, filter: 'drop-shadow(0 0 4px rgba(232,200,121,0.8))' }}
            />
          )
        })}
        <line x1={pts[0][0]} y1={pts[0][1] - 22} x2={pts[2][0]} y2={pts[2][1] - 22} stroke="#e8c879" strokeWidth="1.2" opacity="0.4" />
        <line x1={pts[3][0]} y1={pts[3][1] - 22} x2={pts[5][0]} y2={pts[5][1] - 22} stroke="#e8c879" strokeWidth="1.2" opacity="0.4" />
        {pts.map(([x, y]) => (
          <g key={x} fill="#05040f" stroke="#e8c879" strokeOpacity="0.5" strokeWidth="1.2">
            <circle cx={x} cy={y - 22} r="9" />
            <path d={`M${x - 18} ${y + 20} C${x - 18} ${y - 2} ${x - 9} ${y - 9} ${x} ${y - 9} C${x + 9} ${y - 9} ${x + 18} ${y - 2} ${x + 18} ${y + 20} Z`} />
          </g>
        ))}
      </svg>
    </div>
  )
}
