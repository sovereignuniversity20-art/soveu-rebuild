import { useEffect, useState } from 'react'

import { WORLD_H, WORLD_LAND, WORLD_W, worldX, worldY } from '../../../content/worldLand'
import { BODY, BTN, PILL_OFF, PILL_ON, useLabSave, useReducedMotion } from './RootsLabs'
import { Pill, Shell } from './RootsPlants'

/**
 * Roots and Resilience Module 5, "Crop Care Systems: Water, Pests and
 * Compost" (2026-12-13). Ten small interactives drawn in code. No audio, no
 * names, no outside map service. Nothing leaves the page except a Portfolio
 * save the scholar chooses.
 */

const GREEN = '#58b04a'
const SOIL = '#5a4128'

export function Meter({ label, value, hint, color = '#e0b85a' }) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div>
      <div className="flex items-baseline justify-between text-sm">
        <span className="font-semibold text-[var(--color-paper)]">{label}</span>
        {hint && <span className="text-[var(--color-titanium)]">{hint}</span>}
      </div>
      <div className="mt-1 h-3 overflow-hidden rounded-full bg-white/10" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={v}>
        <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${v}%`, background: color }} />
      </div>
    </div>
  )
}

const word = (v) => (v < 34 ? 'low' : v < 67 ? 'medium' : 'high')

export function Choices({ label, items, value, onPick }) {
  return (
    <div role="radiogroup" aria-label={label} className="mt-2 flex flex-wrap gap-2">
      {items.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onPick(o.id)}
          className={`rounded-full border px-3 py-1.5 text-sm ${value === o.id ? PILL_ON : PILL_OFF}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 1. Irrigation                                                        */

function IrrigPlant({ state, mode, rain, still }) {
  const wilt = state === 'wilting'
  const sick = state === 'disease'
  const leaf = wilt ? '#a7a24a' : sick ? '#6fa44a' : GREEN
  const lean = wilt ? 38 : 0
  const drops = mode === 'overhead' ? [30, 60, 90, 130, 160, 190] : mode === 'drip' ? [112] : []
  return (
    <svg
      viewBox="0 0 220 200"
      className="w-full rounded border border-white/15 bg-[#1b2a3a]"
      role="img"
      aria-label={`A plant that is ${wilt ? 'wilting' : sick ? 'developing leaf disease' : 'healthy'}`}
    >
      <rect y="150" width="220" height="50" fill={SOIL} />
      {rain && [20, 55, 95, 135, 175, 205].map((x, i) => <line key={x} x1={x} y1={6 + (i % 2) * 8} x2={x - 3} y2={26 + (i % 2) * 8} stroke="#9fd0f0" strokeWidth="1.5" strokeLinecap="round" />)}
      {!rain && <circle cx="190" cy="26" r="11" fill="#f2d48a" />}
      {mode === 'drip' && <rect x="20" y="146" width="180" height="4" rx="2" fill="#2a2a2a" />}
      {mode === 'overhead' && <path d="M20 34 H200" stroke="#7a8a96" strokeWidth="3" />}
      {drops.map((x, i) => (
        <ellipse key={x} cx={x} cy={mode === 'drip' ? 156 : 50 + (i % 3) * 22} rx="2.2" ry="3.4" fill="#9fd0f0" opacity="0.9">
          {!still && (
            <animate
              attributeName="cy"
              values={mode === 'drip' ? '150;164;150' : `${46 + (i % 3) * 18};${120 + (i % 2) * 8};${46 + (i % 3) * 18}`}
              dur={`${1.8 + (i % 3) * 0.3}s`}
              repeatCount="indefinite"
            />
          )}
        </ellipse>
      ))}
      {mode === 'overhead' &&
        !rain &&
        [50, 120, 170].map((x) => <path key={x} d={`M${x} 90 q4 -10 0 -20 q-4 -10 0 -20`} stroke="#cfe6f5" strokeWidth="1.4" fill="none" opacity="0.5" strokeLinecap="round" />)}
      <path d={`M110 150 V${wilt ? 108 : 86}`} stroke={leaf} strokeWidth="6" strokeLinecap="round" fill="none" />
      {[0.35, 0.65, 0.95].map((f, i) => {
        const y = 150 - (wilt ? 42 : 64) * f
        return (
          <g key={i}>
            <path d="M0 0 C 12 -12 28 -9 36 0 C 28 10 12 12 0 0 Z" transform={`translate(112 ${y}) rotate(${-25 + lean})`} fill={leaf} stroke="#2f5a22" strokeWidth="0.8" />
            <path d="M0 0 C 12 -12 28 -9 36 0 C 28 10 12 12 0 0 Z" transform={`translate(108 ${y + 4}) rotate(${205 - lean})`} fill={leaf} stroke="#2f5a22" strokeWidth="0.8" />
            {sick && <circle cx={120 + i * 4} cy={y - 4} r="3" fill="#d8d2c0" opacity="0.9" />}
          </g>
        )
      })}
      <path d="M110 150 V176 M110 158 Q94 168 86 188 M110 158 Q126 170 136 190" stroke="#e8d3a8" strokeWidth="2" fill="none" strokeLinecap="round" opacity={wilt ? 0.5 : 1} />
    </svg>
  )
}

/**
 * { type: 'irrigation', title, intro, modes: [{id, label}], weather: [{id, label}],
 *   outcomes: { mode: { weather: { state: 'healthy'|'wilting'|'disease', title, text } } }, done }
 */
export function Irrigation({ block }) {
  const [mode, setMode] = useState('drip')
  const [wx, setWx] = useState('dry')
  const [seen, setSeen] = useState({ 'drip|dry': true })
  const still = useReducedMotion()
  const out = block.outcomes[mode][wx]
  const pick = (m, w) => {
    setMode(m)
    setWx(w)
    setSeen((s) => ({ ...s, [`${m}|${w}`]: true }))
  }
  const all = Object.keys(block.outcomes).length * block.weather.length
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <IrrigPlant state={out.state} mode={mode} rain={wx === 'rain'} still={still} />
        <div>
          <p className="font-semibold text-[var(--color-paper)]">How do you water?</p>
          <Choices label="Irrigation type" items={block.modes} value={mode} onPick={(m) => pick(m, wx)} />
          <p className="mt-4 font-semibold text-[var(--color-paper)]">What is the weather?</p>
          <Choices label="Weather" items={block.weather} value={wx} onPick={(w) => pick(mode, w)} />
          <div className="mt-4 rounded border border-white/15 p-3" aria-live="polite">
            <p className="font-display text-lg text-[var(--color-paper)]">{out.title}</p>
            <p className={`${BODY} mt-1 text-sm`}>{out.text}</p>
          </div>
        </div>
      </div>
      {Object.keys(seen).length >= all && <p className={`${BODY} mt-3`}>{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Water wisdom map                                                  */

/**
 * { type: 'waterwisdom', title, intro, promptId, methods: [{id, name, where, pins: [[lon, lat]], how, why, impact}],
 *   ask, drought: {id: text}, after }
 */
export function WaterWisdom({ block, where }) {
  const [open, setOpen] = useState(null)
  const [pick, setPick] = useState(null)
  const { status, setStatus, save, note } = useLabSave(where)
  const m = block.methods.find((x) => x.id === open)
  return (
    <Shell block={block}>
      <div className="relative mt-4 overflow-hidden rounded border border-white/15 bg-[#14202c]" style={{ aspectRatio: `${WORLD_W} / ${WORLD_H}` }}>
        <svg viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} className="absolute inset-0 h-full w-full" role="img" aria-label="A flat map of the world with five water saving traditions marked">
          <path d={WORLD_LAND} fill="#5b7048" stroke="#7d9566" strokeWidth="0.6" />
        </svg>
        {block.methods.flatMap((x) =>
          x.pins.map(([lon, lat], i) => (
            <button
              key={`${x.id}${i}`}
              type="button"
              onClick={() => setOpen(x.id)}
              aria-label={`${x.name}, ${x.where}`}
              aria-pressed={open === x.id}
              className="absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center"
              style={{ left: `${(worldX(lon) / WORLD_W) * 100}%`, top: `${(worldY(lat) / WORLD_H) * 100}%` }}
            >
              <span className={`block h-4 w-4 rounded-full border-2 ${open === x.id ? 'border-white bg-[#e0b85a]' : 'border-[#1d1610] bg-[#e0b85a]/90'} shadow`} />
            </button>
          ))
        )}
      </div>
      <p className="mt-2 text-sm text-[var(--color-titanium)]">Tap a gold dot. Or pick from the list: </p>
      <div className="mt-1 flex flex-wrap gap-2">
        {block.methods.map((x) => (
          <Pill key={x.id} on={open === x.id} onClick={() => setOpen(x.id)}>
            {x.name}
          </Pill>
        ))}
      </div>
      <div className="mt-4 min-h-[6rem] rounded border border-white/15 p-4" aria-live="polite">
        {m ? (
          <>
            <p className="font-display text-lg text-[var(--color-paper)]">
              {m.name} <span className="text-sm font-normal text-[#e0b85a]">{m.where}</span>
            </p>
            <dl className="mt-2 space-y-2 text-sm">
              {[
                ['How it works', m.how],
                ['Why it saves water', m.why],
                ['What it does for the system', m.impact],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-semibold text-[#e0b85a]">{k}</dt>
                  <dd className="text-[var(--color-titanium)]">{v}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className={BODY}>Pick a place to see how people there keep water on the land.</p>
        )}
      </div>
      <p className="mt-5 font-semibold text-[var(--color-paper)]">{block.ask}</p>
      <Choices label="Drought choice" items={block.methods.map((x) => ({ id: x.id, label: x.name }))} value={pick} onPick={(id) => (setPick(id), status === 'saved' && setStatus(null))} />
      {pick && (
        <div className="mt-3 rounded border border-[#c9a24b]/40 p-3" aria-live="polite">
          <p className={BODY}>{block.drought[pick]}</p>
          <p className={`${BODY} mt-2`}>{block.after}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={BTN}
              disabled={status === 'saving'}
              onClick={() => save(block.promptId, { lab: block.title, water_method_choice: block.methods.find((x) => x.id === pick).name })}
            >
              {status === 'saving' ? 'Saving' : 'Save my choice'}
            </button>
            {note}
          </div>
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Mulch lab                                                         */

function Bed({ mulched, moisture, label }) {
  const straws = Array.from({ length: 26 }, (_, i) => {
    const r = Math.sin(i * 12.9898) * 43758.5453
    const f = r - Math.floor(r)
    return [12 + ((i * 41) % 156), 10 + (i % 3) * 3 + f * 3, 10 + f * 14, f * 40 - 20]
  })
  return (
    <svg
      viewBox="0 0 180 120"
      className="w-full rounded border border-white/15 bg-[#1b2a3a]"
      role="img"
      aria-label={`${label}, ${mulched ? 'covered with mulch' : 'bare'}, soil moisture ${Math.round(moisture)} percent`}
    >
      <rect y="40" width="180" height="80" fill={SOIL} />
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x="0" y={44 + i * 18} width="180" height="16" fill="#1d3a55" opacity={Math.max(0, (moisture / 100) * 0.55 - i * 0.04)} />
      ))}
      <circle cx="150" cy="18" r="10" fill="#f2d48a" />
      {mulched && straws.map(([x, y, l, a], i) => <line key={i} x1={x} y1={30 + (i % 4) * 3} x2={x + l} y2={30 + (i % 4) * 3 + a / 10} stroke="#d9b45a" strokeWidth="2.4" strokeLinecap="round" />)}
      <path d="M90 40 v-16 M90 32 q-8 -2 -10 -8 M90 28 q8 -2 10 -8" stroke={moisture < 25 && !mulched ? '#a7a24a' : GREEN} strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  )
}

/**
 * { type: 'mulchlab', title, intro, days: [labels], bare: [moisture per day], mulch: [moisture per day], notes: [text per day], rules, done }
 */
export function MulchLab({ block }) {
  const [on, setOn] = useState(false)
  const [d, setD] = useState(0)
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <Bed mulched={false} moisture={block.bare[d]} label="Bare soil" />
          <p className="mt-1 text-center text-sm font-semibold text-[var(--color-paper)]">Bare soil</p>
          <Meter label="Soil moisture" value={block.bare[d]} hint={word(block.bare[d])} color="#6aa6d8" />
        </div>
        <div>
          <Bed mulched={on} moisture={on ? block.mulch[d] : block.bare[d]} label="Your bed" />
          <p className="mt-1 text-center text-sm font-semibold text-[var(--color-paper)]">{on ? 'Mulched soil' : 'Your bed (no mulch yet)'}</p>
          <Meter label="Soil moisture" value={on ? block.mulch[d] : block.bare[d]} hint={word(on ? block.mulch[d] : block.bare[d])} color="#6aa6d8" />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={BTN} onClick={() => setOn(!on)}>
          {on ? 'Take the mulch off' : 'Spread mulch on your bed'}
        </button>
      </div>
      <label className="mt-4 block">
        <span className="font-semibold text-[var(--color-paper)]">
          Days since the last rain: <span className="text-[#e0b85a]">{block.days[d]}</span>
        </span>
        <input
          type="range"
          min="0"
          max={block.days.length - 1}
          step="1"
          value={d}
          onChange={(e) => setD(Number(e.target.value))}
          className="mt-1 w-full accent-[#e0b85a]"
          aria-valuetext={`${block.days[d]} days`}
        />
      </label>
      <p className={`${BODY} mt-2`} aria-live="polite">
        {block.notes[d]}
      </p>
      <p className="mt-2 text-xs text-[var(--color-titanium)]">{block.caveat}</p>
      {on && d >= 3 && <p className={`${BODY} mt-3`}>{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Aphid choice                                                      */

function AphidLeaf({ aphids, helpers, label }) {
  const dot = (i, k) => {
    const r = Math.sin((i + 1) * 78.233 + k * 19.19) * 43758.5453
    return r - Math.floor(r)
  }
  return (
    <svg viewBox="0 0 160 100" className="w-full rounded border border-white/15 bg-[#1f2e22]" role="img" aria-label={`${label}: ${aphids} aphids and ${helpers} ladybugs`}>
      <path d="M8 50 C 40 6 112 6 152 50 C 112 94 40 94 8 50 Z" fill="#4f9a45" stroke="#2f5a22" />
      <path d="M8 50 H146" stroke="#2f6a2a" strokeWidth="2.4" />
      {Array.from({ length: aphids }, (_, i) => (
        <ellipse key={i} cx={30 + dot(i, 1) * 100} cy={32 + dot(i, 2) * 36} rx="3.6" ry="2.6" fill="#9ccf3c" stroke="#3f6a12" strokeWidth="0.6" />
      ))}
      {Array.from({ length: helpers }, (_, i) => (
        <g key={i} transform={`translate(${36 + dot(i, 5) * 86} ${30 + dot(i, 6) * 40})`}>
          <ellipse rx="6" ry="5" fill="#d33a2c" />
          <path d="M0 -5 V5" stroke="#1d1610" strokeWidth="0.8" />
          <circle cx="-2" cy="-1" r="1" fill="#1d1610" />
          <circle cx="2.2" cy="1.6" r="1" fill="#1d1610" />
        </g>
      ))}
    </svg>
  )
}

/**
 * { type: 'aphidchoice', title, intro, ask, choices: [{id, label, title, now, later, nowAphids, nowHelpers, laterAphids, laterHelpers}], note, after }
 */
export function AphidChoice({ block }) {
  const [sel, setSel] = useState(null)
  const [seen, setSeen] = useState({})
  const c = block.choices.find((x) => x.id === sel)
  return (
    <Shell block={block}>
      <p className="mt-4 font-semibold text-[var(--color-paper)]">{block.ask}</p>
      <Choices label="What you do about aphids" items={block.choices} value={sel} onPick={(id) => (setSel(id), setSeen((s) => ({ ...s, [id]: true })))} />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <AphidLeaf aphids={c ? c.nowAphids : block.start.aphids} helpers={c ? c.nowHelpers : block.start.helpers} label="Right away" />
          <p className="mt-1 text-center text-sm font-semibold text-[var(--color-paper)]">{c ? 'Right away' : 'The leaf today'}</p>
        </div>
        <div>
          {c ? (
            <>
              <AphidLeaf aphids={c.laterAphids} helpers={c.laterHelpers} label="A few weeks later" />
              <p className="mt-1 text-center text-sm font-semibold text-[var(--color-paper)]">A few weeks later</p>
            </>
          ) : (
            <div className="grid h-full min-h-[8rem] place-items-center rounded border border-dashed border-white/20 p-3 text-center text-sm text-[var(--color-titanium)]">
              Pick a choice to see the next few weeks.
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 min-h-[5rem] rounded border border-white/15 p-4" aria-live="polite">
        {c ? (
          <>
            <p className="font-display text-lg text-[var(--color-paper)]">{c.title}</p>
            <p className={`${BODY} mt-1`}>
              <span className="font-semibold text-[#e0b85a]">Short term:</span> {c.now}
            </p>
            <p className={`${BODY} mt-1`}>
              <span className="font-semibold text-[#e0b85a]">Long term:</span> {c.later}
            </p>
          </>
        ) : (
          <p className={BODY}>Every choice has a short-term and a long-term effect. See both.</p>
        )}
      </div>
      <p className="mt-2 text-xs text-[var(--color-titanium)]">{block.note}</p>
      {block.choices.every((x) => seen[x.id]) && <p className={`${BODY} mt-3`}>{block.after}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 5. Pest match                                                        */

/**
 * { type: 'pestmatch', title, intro, promptId, pests: [{id, text, answer}], solutions: [{id, name, text}], right: {pestId: text}, wrong, done }
 */
export function PestMatch({ block, where }) {
  const [pest, setPest] = useState(null)
  const [done, setDone] = useState({})
  const [msg, setMsg] = useState(block.first || 'Pick a pest first.')
  const { status, setStatus, save, note } = useLabSave(where)
  const total = block.pests.length
  const count = Object.keys(done).length
  const pickSolution = (s) => {
    if (!pest || done[pest]) return
    const p = block.pests.find((x) => x.id === pest)
    if (p.answer === s.id) {
      setDone((d) => ({ ...d, [pest]: s.id }))
      setMsg(block.right[pest])
      setPest(null)
    } else {
      setMsg(`${block.wrong} ${block.hints?.[pest] || ''}`.trim())
    }
  }
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <p className="font-semibold text-[var(--color-paper)]">The problem</p>
          <ul className="mt-2 space-y-2">
            {block.pests.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  disabled={!!done[p.id]}
                  aria-pressed={pest === p.id}
                  onClick={() => (setPest(p.id), setMsg('Now pick the solution that fits.'))}
                  className={`w-full rounded border p-3 text-left text-sm ${done[p.id] ? 'border-[#58b04a]/60 bg-[#58b04a]/10 text-[var(--color-paper)]' : pest === p.id ? PILL_ON : PILL_OFF}`}
                >
                  {p.text}
                  {done[p.id] && <span className="mt-1 block font-semibold text-[#9ccf7a]">Matched: {block.solutions.find((s) => s.id === done[p.id]).name}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold text-[var(--color-paper)]">The natural solution</p>
          <ul className="mt-2 space-y-2">
            {block.solutions.map((s) => {
              const used = Object.values(done).includes(s.id)
              return (
                <li key={s.id}>
                  <button type="button" disabled={used || !pest} onClick={() => pickSolution(s)} className={`w-full rounded border p-3 text-left text-sm disabled:opacity-60 ${PILL_OFF}`}>
                    <span className="font-semibold text-[var(--color-paper)]">{s.name}</span>
                    <span className="mt-0.5 block">{s.text}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <p className={`${BODY} mt-3`} aria-live="polite">
        {msg}
      </p>
      {count === total && (
        <>
          <p className={`${BODY} mt-2`}>{block.done}</p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={BTN}
              disabled={status === 'saving'}
              onClick={() =>
                save(block.promptId, { lab: block.title, pest_control_matches: block.pests.map((p) => ({ problem: p.text, solution: block.solutions.find((s) => s.id === done[p.id]).name })) })
              }
            >
              {status === 'saving' ? 'Saving' : 'Save my matches'}
            </button>
            {note}
          </div>
        </>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 6. IPM cases                                                         */

/**
 * { type: 'ipmcase', title, intro, steps: [text], cases: [{id, label, clue, choices: [{id, label, grade: 'best'|'ok'|'poor', text}]}], done }
 */
export function IpmCase({ block }) {
  const [caseId, setCaseId] = useState(block.cases[0].id)
  const [picked, setPicked] = useState({})
  const c = block.cases.find((x) => x.id === caseId)
  const ch = c.choices.find((x) => x.id === picked[caseId])
  const solved = block.cases.filter((x) => x.choices.find((y) => y.id === picked[x.id])?.grade === 'best').length
  return (
    <Shell block={block}>
      <ol className="mt-3 flex flex-wrap gap-2 text-sm">
        {block.steps.map((s, i) => (
          <li key={s} className="rounded-full border border-[#c9a24b]/40 px-3 py-1 text-[var(--color-titanium)]">
            <span className="font-semibold text-[#e0b85a]">{i + 1}.</span> {s}
          </li>
        ))}
      </ol>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="What you see in the field">
        {block.cases.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={caseId === x.id}
            onClick={() => setCaseId(x.id)}
            className={`rounded-full border px-3 py-1.5 text-sm ${caseId === x.id ? PILL_ON : PILL_OFF}`}
          >
            {x.label}
            {block.cases.find((y) => y.id === x.id) && picked[x.id] && x.choices.find((y) => y.id === picked[x.id])?.grade === 'best' ? ' ✓' : ''}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded border border-white/15 p-4">
        <p className={BODY}>{c.clue}</p>
        <p className="mt-3 font-semibold text-[var(--color-paper)]">What do you do?</p>
        <ul className="mt-2 space-y-2">
          {c.choices.map((y) => (
            <li key={y.id}>
              <button
                type="button"
                aria-pressed={picked[caseId] === y.id}
                onClick={() => setPicked((p) => ({ ...p, [caseId]: y.id }))}
                className={`w-full rounded border p-3 text-left text-sm ${picked[caseId] === y.id ? PILL_ON : PILL_OFF}`}
              >
                {y.label}
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-3 min-h-[3rem]" aria-live="polite">
          {ch && (
            <p className={BODY}>
              <span className={`font-semibold ${ch.grade === 'best' ? 'text-[#9ccf7a]' : ch.grade === 'ok' ? 'text-[#e0b85a]' : 'text-[#f0a08a]'}`}>
                {ch.grade === 'best' ? 'A strong move. ' : ch.grade === 'ok' ? 'Possible, with a catch. ' : 'Hold on. '}
              </span>
              {ch.text}
            </p>
          )}
        </div>
      </div>
      {solved === block.cases.length && <p className={`${BODY} mt-3`}>{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 7. Compost pile                                                      */

export function compostModel({ scraps, manure, leaves, water, air }) {
  const greens = scraps + manure
  const total = greens + leaves
  const why = []
  let temp = 70
  if (greens === 0) {
    why.push('none')
    return { temp, state: 'cold', why }
  }
  const ratio = leaves / greens
  let n = 1
  if (ratio < 2) {
    n = 0.7
    why.push('greens')
  } else if (ratio > 4.5) {
    n = 0.35
    why.push('browns')
  }
  const w = water === 1 ? 1 : water === 0 ? 0.4 : 0.5
  if (water === 0) why.push('dry')
  if (water === 2) why.push('soggy')
  const a = [0.55, 0.85, 1][air]
  if (air === 0) why.push('air')
  const s = total >= 9 ? 1 : total >= 6 ? 0.7 : 0.35
  if (total < 9) why.push(total < 6 ? 'tiny' : 'small')
  temp = Math.round(70 + 75 * n * w * a * s)
  const state = temp >= 130 ? 'hot' : temp >= 100 ? 'warm' : 'cold'
  return { temp, state, why }
}

/**
 * { type: 'compostpile', title, intro, rules, verdicts: {cold, warm, hot}, reasons: {key: text}, done }
 */
export function CompostPile({ block }) {
  const [scraps, setScraps] = useState(1)
  const [manure, setManure] = useState(0)
  const [leaves, setLeaves] = useState(2)
  const [water, setWater] = useState(1)
  const [air, setAir] = useState(1)
  const [fast, setFast] = useState(false)
  const [hotOnce, setHotOnce] = useState(false)
  const m = compostModel({ scraps, manure, leaves, water, air })
  useEffect(() => {
    if (m.state === 'hot') setHotOnce(true)
  }, [m.state])
  const level = Math.max(0, Math.min(100, ((m.temp - 70) / 80) * 100))
  const rows = [
    ['Food scraps (vegetable peels, fruit, coffee grounds)', scraps, setScraps, 4],
    ['Animal manure', manure, setManure, 3],
    ['Dry leaves and straw', leaves, setLeaves, 10],
  ]
  const sc = Math.round(((m.temp - 32) * 5) / 9)
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div>
          <svg viewBox="0 0 220 190" className="w-full rounded border border-white/15 bg-[#1b2a3a]" role="img" aria-label={`A compost pile at about ${m.temp} degrees Fahrenheit, ${m.state}`}>
            <rect y="150" width="220" height="40" fill={SOIL} />
            <path d="M30 150 Q110 20 190 150 Z" fill={m.state === 'hot' ? '#3a2a1d' : '#6b5338'} stroke="#2a1d12" strokeWidth="1.4" />
            {Array.from({ length: scraps + manure + leaves }, (_, i) => {
              const r = Math.sin(i * 51.7 + 3) * 9999
              const f = r - Math.floor(r)
              const col = i < leaves ? '#c8a55a' : i < leaves + scraps ? '#8fbf4a' : '#4a3426'
              return <circle key={i} cx={70 + f * 80} cy={120 + (i % 5) * 5 - f * 36} r="4" fill={col} opacity="0.9" />
            })}
            {m.state === 'hot' &&
              [90, 110, 130].map((x, i) => (
                <path key={x} d={`M${x} 50 q6 -12 0 -22 q-6 -10 0 -20`} stroke="#e8e0d0" strokeWidth="2" fill="none" opacity="0.6" strokeLinecap="round">
                  <animate attributeName="opacity" values="0.15;0.7;0.15" dur={`${2.2 + i * 0.4}s`} repeatCount="indefinite" />
                </path>
              ))}
          </svg>
          <div className="mt-3">
            <Meter label="Inside the pile" value={level} hint={`about ${m.temp} °F (${sc} °C)`} color={m.state === 'hot' ? '#d9603a' : m.state === 'warm' ? '#e0b85a' : '#6aa6d8'} />
          </div>
          <p className="font-display mt-2 text-lg text-[var(--color-paper)]" aria-live="polite">
            {m.state === 'hot' ? 'Hot and working' : m.state === 'warm' ? 'Warming up' : 'Cold and slow'}
          </p>
        </div>
        <div className="space-y-3">
          {rows.map(([name, val, set, max]) => (
            <label key={name} className="block">
              <span className="text-sm font-semibold text-[var(--color-paper)]">
                {name}: <span className="text-[#e0b85a]">{val}</span> {val === 1 ? 'bucket' : 'buckets'}
              </span>
              <input
                type="range"
                min="0"
                max={max}
                step="1"
                value={val}
                onChange={(e) => (set(Number(e.target.value)), setFast(false))}
                className="mt-1 w-full accent-[#e0b85a]"
                aria-valuetext={`${val} buckets`}
              />
            </label>
          ))}
          <div>
            <p className="text-sm font-semibold text-[var(--color-paper)]">Water</p>
            <Choices label="Water" items={block.waterOptions} value={['dry', 'damp', 'soggy'][water]} onPick={(id) => (setWater(['dry', 'damp', 'soggy'].indexOf(id)), setFast(false))} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[var(--color-paper)]">Air (turning the pile)</p>
            <Choices label="Air" items={block.airOptions} value={['never', 'sometimes', 'often'][air]} onPick={(id) => (setAir(['never', 'sometimes', 'often'].indexOf(id)), setFast(false))} />
          </div>
        </div>
      </div>
      <p className={`${BODY} mt-3`}>{block.verdicts[m.state]}</p>
      {m.why.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-sm text-[var(--color-titanium)]">
          {m.why.map((w) => (
            <li key={w}>{block.reasons[w]}</li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className={BTN} onClick={() => setFast(true)}>
          Fast forward 6 weeks
        </button>
        {fast && (
          <p className={BODY} aria-live="polite">
            {m.state === 'hot' ? block.fast.hot : m.state === 'warm' ? block.fast.warm : block.fast.cold}
          </p>
        )}
      </div>
      <p className="mt-2 text-xs text-[var(--color-titanium)]">{block.caveat}</p>
      {hotOnce && <p className={`${BODY} mt-3`}>{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 8. Soil fertility picker                                             */

/**
 * { type: 'fertilitypicker', title, intro, promptId, options: [{id, name, where, text, caution, nutrients, moisture, carbon}], note, after }
 */
export function FertilityPicker({ block, where }) {
  const [sel, setSel] = useState(null)
  const [seen, setSeen] = useState({})
  const { status, setStatus, save, note } = useLabSave(where)
  const o = block.options.find((x) => x.id === sel)
  return (
    <Shell block={block}>
      <Choices
        label="Soil fertility method"
        items={block.options.map((x) => ({ id: x.id, label: x.name }))}
        value={sel}
        onPick={(id) => (setSel(id), setSeen((s) => ({ ...s, [id]: true })), status === 'saved' && setStatus(null))}
      />
      <div className="mt-4 min-h-[8rem] rounded border border-white/15 p-4" aria-live="polite">
        {o ? (
          <>
            <p className="font-display text-lg text-[var(--color-paper)]">
              {o.name} <span className="text-sm font-normal text-[#e0b85a]">{o.where}</span>
            </p>
            <p className={`${BODY} mt-1`}>{o.text}</p>
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <Meter label="Nutrients" value={o.nutrients} hint={word(o.nutrients)} color="#58b04a" />
              <Meter label="Moisture held" value={o.moisture} hint={word(o.moisture)} color="#6aa6d8" />
              <Meter label="Carbon stored" value={o.carbon} hint={word(o.carbon)} color="#8a6a4a" />
            </div>
            {o.caution && <p className="mt-3 text-sm text-[var(--color-titanium)]">{o.caution}</p>}
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <button type="button" className={BTN} disabled={status === 'saving'} onClick={() => save(block.promptId, { lab: block.title, fertility_method_choice: o.name })}>
                {status === 'saving' ? 'Saving' : 'Save my pick'}
              </button>
              {note}
            </div>
          </>
        ) : (
          <p className={BODY}>Pick a method to see what it does for nutrients, water and carbon.</p>
        )}
      </div>
      <p className="mt-2 text-xs text-[var(--color-titanium)]">{block.note}</p>
      {block.options.every((x) => seen[x.id]) && <p className={`${BODY} mt-3`}>{block.after}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 9. Nutrient cycle loop                                               */

/**
 * { type: 'cycleloop', title, intro, nodes: [{title, text}] (4), ask, done }
 */
export function CycleLoop({ block }) {
  const [i, setI] = useState(0)
  const [seen, setSeen] = useState({ 0: true })
  const still = useReducedMotion()
  const pos = [
    [110, 24],
    [196, 100],
    [110, 176],
    [24, 100],
  ]
  const icons = ['#c8a55a', '#6b5338', '#4a3426', '#58b04a']
  const go = (n) => {
    setI(n)
    setSeen((s) => ({ ...s, [n]: true }))
  }
  const [x, y] = pos[i]
  return (
    <Shell block={block}>
      <div className="mt-4 grid items-center gap-4 sm:grid-cols-2">
        <svg viewBox="0 0 220 200" className="mx-auto w-full max-w-[300px]" role="img" aria-label="A loop: plant waste, compost, soil, plant, and back to plant waste">
          <circle cx="110" cy="100" r="76" fill="none" stroke="#c9a24b" strokeOpacity="0.4" strokeWidth="2" strokeDasharray="4 6" />
          {pos.map(([cx, cy], n) => {
            const [nx, ny] = pos[(n + 1) % 4]
            const mx = (cx + nx) / 2 + (cx + nx - 220) * 0.08
            const my = (cy + ny) / 2 + (cy + ny - 200) * 0.08
            return <path key={n} d={`M${cx} ${cy} Q${mx} ${my} ${nx} ${ny}`} fill="none" stroke="#e0b85a" strokeOpacity="0.5" strokeWidth="1.6" markerEnd="url(#cl-arrow)" />
          })}
          <defs>
            <marker id="cl-arrow" markerWidth="8" markerHeight="8" refX="14" refY="4" orient="auto">
              <path d="M0 0 L8 4 L0 8 Z" fill="#e0b85a" />
            </marker>
          </defs>
          {pos.map(([cx, cy], n) => (
            <g key={n} onClick={() => go(n)} style={{ cursor: 'pointer' }}>
              <circle cx={cx} cy={cy} r={i === n ? 20 : 16} fill={icons[n]} stroke={i === n ? '#fff' : '#1d1610'} strokeWidth="2.5" />
              <text x={cx} y={cy + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill="#1d1610">
                {n + 1}
              </text>
            </g>
          ))}
          <circle cx={x} cy={y} r="5" fill="#fff" opacity="0.9">
            {!still && <animate attributeName="r" values="4;8;4" dur="1.6s" repeatCount="indefinite" />}
          </circle>
        </svg>
        <div aria-live="polite">
          <p className="font-display text-xl text-[var(--color-paper)]">
            {i + 1}. {block.nodes[i].title}
          </p>
          <p className={`${BODY} mt-1`}>{block.nodes[i].text}</p>
          <div className="mt-3 flex gap-2">
            <button type="button" className={BTN} onClick={() => go((i + 1) % 4)}>
              {i === 3 ? 'Back to the start' : 'Next step'}
            </button>
          </div>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {block.nodes.map((n, k) => (
          <Pill key={n.title} on={i === k} onClick={() => go(k)}>
            {n.title}
          </Pill>
        ))}
      </div>
      <p className="mt-4 font-semibold text-[var(--color-paper)]">{block.ask}</p>
      {Object.keys(seen).length === 4 && <p className={`${BODY} mt-2`}>{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 10. Farm system simulator (core)                                     */

export function farmModel({ water, pests, compost, mulch, helpers }) {
  const why = []
  let waterScore = [mulch ? 60 : 30, 100, 40][water]
  if (water === 0) why.push(mulch ? 'dry_mulch' : 'dry')
  if (water === 2) why.push('flood')
  let pestScore = [100, helpers ? 90 : 65, helpers ? 65 : 30][pests]
  if (pests > 0) why.push(helpers ? 'pest_helpers' : 'pest_open')
  const soil = Math.min(100, [30, 65, 90][compost] + (mulch ? 10 : 0))
  why.push(['soil_low', 'soil_mid', 'soil_high'][compost])
  if (mulch && water !== 0) why.push('mulch')
  const health = Math.round(waterScore * 0.4 + pestScore * 0.4 + soil * 0.2)
  const yieldScore = Math.round(health * 0.65 + soil * 0.35)
  return { health, soil, yieldScore, why }
}

/**
 * { type: 'farmsim', title, intro, promptId, reasons: {key: text}, done }
 */
export function FarmSim({ block, where }) {
  const [water, setWater] = useState(1)
  const [pests, setPests] = useState(1)
  const [compost, setCompost] = useState(1)
  const [mulch, setMulch] = useState(false)
  const [helpers, setHelpers] = useState(false)
  const { status, setStatus, save, note } = useLabSave(where)
  const m = farmModel({ water, pests, compost, mulch, helpers })
  const touch = () => status === 'saved' && setStatus(null)
  const lv = ['Low', 'Medium', 'High']
  const tier = (v) => (v < 45 ? 'weak' : v < 75 ? 'fair' : 'strong')
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="space-y-4">
          <div>
            <p className="font-semibold text-[var(--color-paper)]">Water level</p>
            <Choices
              label="Water level"
              items={[
                { id: 0, label: 'Dry' },
                { id: 1, label: 'Just right' },
                { id: 2, label: 'Flooded' },
              ]}
              value={water}
              onPick={(v) => (setWater(v), touch())}
            />
          </div>
          <div>
            <p className="font-semibold text-[var(--color-paper)]">Pest pressure</p>
            <Choices label="Pest pressure" items={lv.map((l, i) => ({ id: i, label: l }))} value={pests} onPick={(v) => (setPests(v), touch())} />
          </div>
          <div>
            <p className="font-semibold text-[var(--color-paper)]">Compost added</p>
            <Choices
              label="Compost added"
              items={[
                { id: 0, label: 'None' },
                { id: 1, label: 'Some' },
                { id: 2, label: 'Lots' },
              ]}
              value={compost}
              onPick={(v) => (setCompost(v), touch())}
            />
          </div>
          <div>
            <p className="font-semibold text-[var(--color-paper)]">Natural methods</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Pill on={mulch} onClick={() => (setMulch(!mulch), touch())}>
                Mulch
              </Pill>
              <Pill on={helpers} onClick={() => (setHelpers(!helpers), touch())}>
                Companion plants and helpful insects
              </Pill>
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <Meter label="Crop health" value={m.health} hint={tier(m.health)} color="#58b04a" />
          <Meter label="Soil quality" value={m.soil} hint={tier(m.soil)} color="#8a6a4a" />
          <Meter label="Yield" value={m.yieldScore} hint={tier(m.yieldScore)} color="#e0b85a" />
          <ul className="list-disc pl-5 text-sm text-[var(--color-titanium)]" aria-live="polite">
            {m.why.map((w) => (
              <li key={w}>{block.reasons[w]}</li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-3 text-xs text-[var(--color-titanium)]">{block.caveat}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={BTN}
          disabled={status === 'saving'}
          onClick={() =>
            save(block.promptId, {
              lab: block.title,
              farm_sim_settings: {
                water: ['dry', 'just right', 'flooded'][water],
                pest_pressure: lv[pests].toLowerCase(),
                compost: ['none', 'some', 'lots'][compost],
                mulch,
                companion_plants_and_helpful_insects: helpers,
                crop_health: tier(m.health),
                soil_quality: tier(m.soil),
                yield: tier(m.yieldScore),
              },
            })
          }
        >
          {status === 'saving' ? 'Saving' : 'Save my settings'}
        </button>
        {note}
      </div>
      {m.health >= 75 && m.soil >= 75 && <p className={`${BODY} mt-3`}>{block.done}</p>}
    </Shell>
  )
}
