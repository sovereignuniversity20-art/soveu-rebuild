import { useState } from 'react'

import { BODY, BTN, PILL_OFF, PILL_ON, useLabSave } from './RootsLabs'
import { Choices, Meter } from './RootsCare'
import { Shell } from './RootsPlants'

/**
 * Roots and Resilience Module 7, "George Washington Carver: Science for
 * Liberation" (2026-12-13). Five interactives drawn in code. The numbers in
 * them are simple teaching models, labeled as such on the page. Nothing
 * leaves the page except a Portfolio save the scholar chooses.
 */

const GOLD = '#e0b85a'
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v))

function lerp(a, b, t) {
  return Math.round(a + (b - a) * t)
}

function Saver({ save, status, note, promptId, payload, label = 'Save to my Portfolio', disabled }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button type="button" className={BTN} disabled={disabled || status === 'saving'} onClick={() => save(promptId, payload)}>
        {status === 'saving' ? 'Saving' : label}
      </button>
      {note}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 1. Cotton crisis                                                     */

function Field({ nitrogen, harvest }) {
  const t = clamp(nitrogen) / 100
  const soil = `rgb(${lerp(190, 90, t)}, ${lerp(160, 64, t)}, ${lerp(110, 40, t)})`
  const plants = [30, 75, 120, 165, 210, 255]
  const h = 14 + (harvest / 100) * 48
  return (
    <svg
      viewBox="0 0 300 140"
      className="w-full rounded border border-white/15 bg-[#1b2a3a]"
      role="img"
      aria-label={`A cotton field. Soil nitrogen ${Math.round(nitrogen)} out of 100. Harvest ${Math.round(harvest)} out of 100.`}
    >
      <circle cx="255" cy="26" r="12" fill="#f2d48a" />
      <rect y="86" width="300" height="54" fill={soil} />
      {nitrogen < 35 && <path d="M0 120 Q60 112 120 122 T240 118 T300 124" stroke="#6d5233" strokeWidth="2" fill="none" opacity="0.6" />}
      {plants.map((x) => (
        <g key={x}>
          <path d={`M${x} 86 V${86 - h}`} stroke={harvest < 40 ? '#9c9a4a' : '#58b04a'} strokeWidth="3" strokeLinecap="round" />
          <path d={`M${x} ${86 - h * 0.6} q-9 -3 -11 -9 M${x} ${86 - h * 0.8} q9 -3 11 -9`} stroke={harvest < 40 ? '#9c9a4a' : '#58b04a'} strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {harvest > 20 && <circle cx={x} cy={86 - h - 3} r={3 + harvest / 30} fill="#f4ead6" />}
        </g>
      ))}
    </svg>
  )
}

/**
 * { type: 'cottoncrisis', title, intro, years: [{ n, nitrogen, harvest, money, text }], caution, real }
 */
export function CottonCrisis({ block }) {
  const [yr, setYr] = useState(1)
  const y = block.years[yr - 1]
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <Field nitrogen={y.nitrogen} harvest={y.harvest} />
        <div className="space-y-3">
          <label className="block text-sm font-semibold text-[var(--color-paper)]" htmlFor="cotton-years">
            Years of cotton in a row: {yr}
          </label>
          <input
            id="cotton-years"
            type="range"
            min="1"
            max={block.years.length}
            step="1"
            value={yr}
            onChange={(e) => setYr(Number(e.target.value))}
            className="w-full accent-[#e0b85a]"
            aria-label="Years of cotton in a row"
          />
          <Meter label="Soil nitrogen" value={y.nitrogen} />
          <Meter label="Cotton harvest" value={y.harvest} />
          <Meter label="Money left for the family" value={y.money} />
        </div>
      </div>
      <p className={`${BODY} mt-3`} aria-live="polite">
        {y.text}
      </p>
      <p className="mt-2 text-sm text-[var(--color-titanium)]">{block.caution}</p>
      {yr === block.years.length && (
        <div className="mt-3 rounded border border-[#c9a24b]/40 p-3">
          <p className={`${BODY} text-sm`}>{block.real}</p>
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Rotation wheel                                                    */

const EFFECT_TONE = { takes: '#d79a5a', little: '#e0b85a', adds: '#7fc47a' }

/**
 * { type: 'rotationwheel', title, intro, start, stages: [{ id, year, crop, effect: 'takes'|'little'|'adds', delta, label, text, color }], caution, done }
 */
export function RotationWheel({ block }) {
  const [i, setI] = useState(0)
  let n = block.start
  const levels = block.stages.map((s) => (n = clamp(n + s.delta)))
  const s = block.stages[i]
  const before = i === 0 ? block.start : levels[i - 1]
  return (
    <Shell block={block}>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Years of the rotation">
        {block.stages.map((x, k) => (
          <button key={x.id} type="button" role="tab" aria-selected={i === k} onClick={() => setI(k)} className={`rounded-full border px-3 py-1.5 text-sm ${i === k ? PILL_ON : PILL_OFF}`}>
            {x.year}: {x.crop}
          </button>
        ))}
      </div>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        <svg
          viewBox="0 0 300 130"
          className="w-full rounded border border-white/15 bg-[#1b2a3a]"
          role="img"
          aria-label={`${s.crop} growing. Soil nitrogen goes from ${before} to ${levels[i]} out of 100.`}
        >
          <circle cx="258" cy="24" r="11" fill="#f2d48a" />
          <rect y="80" width="300" height="50" fill={`rgb(${lerp(190, 90, levels[i] / 100)}, ${lerp(160, 64, levels[i] / 100)}, ${lerp(110, 40, levels[i] / 100)})`} />
          {[40, 100, 160, 220].map((x) => (
            <g key={x}>
              <path d={`M${x} 80 V46`} stroke={s.color} strokeWidth="3" strokeLinecap="round" />
              <path d={`M${x} 62 q-12 -4 -14 -12 M${x} 56 q12 -4 14 -12`} stroke={s.color} strokeWidth="2.6" fill="none" strokeLinecap="round" />
              {s.effect === 'adds' && <circle cx={x} cy={96} r="4" fill="#d9577a" opacity="0.85" />}
              {s.effect === 'adds' && <path d={`M${x} 92 V84`} stroke="#d9577a" strokeWidth="1.6" />}
            </g>
          ))}
        </svg>
        <div className="space-y-3">
          <Meter label="Soil nitrogen" value={levels[i]} hint={`${before} to ${levels[i]}`} color={EFFECT_TONE[s.effect]} />
          <p className="text-sm font-semibold" style={{ color: EFFECT_TONE[s.effect] }}>
            {s.label}
          </p>
        </div>
      </div>
      <p className={`${BODY} mt-3`} aria-live="polite">
        {s.text}
      </p>
      <p className="mt-2 text-sm text-[var(--color-titanium)]">{block.caution}</p>
      {i === block.stages.length - 1 && <p className={`${BODY} mt-2`}>{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Nitrogen delivery                                                 */

/**
 * { type: 'nitrogenlab', title, intro, count, steps: [{ id, title, text }], done }
 * Tap an N2 molecule in the air, then tap the root nodule to deliver it.
 */
export function NitrogenLab({ block }) {
  const [held, setHeld] = useState(null)
  const [given, setGiven] = useState([])
  const [step, setStep] = useState(0)
  const all = given.length >= block.count
  const atoms = Array.from({ length: block.count }, (_, k) => k)
  const deliver = () => {
    if (held === null || given.includes(held)) return
    setGiven((g) => [...g, held])
    setHeld(null)
  }
  return (
    <Shell block={block}>
      <p className="mt-3 text-sm font-semibold text-[var(--color-paper)]">1. Tap a nitrogen molecule in the air.</p>
      <div className="mt-2 flex flex-wrap gap-2 rounded border border-white/15 bg-[#1b2a3a] p-3" aria-label="Air">
        {atoms.map((k) => (
          <button
            key={k}
            type="button"
            disabled={given.includes(k)}
            aria-pressed={held === k}
            aria-label={`Nitrogen molecule ${k + 1}${given.includes(k) ? ', delivered' : ''}`}
            onClick={() => setHeld(k)}
            className={`grid h-12 w-12 place-items-center rounded-full border-2 text-sm font-semibold ${given.includes(k) ? 'border-white/10 text-white/20' : held === k ? 'border-white bg-[#e0b85a] text-[#1d1610]' : 'border-[#e0b85a]/70 text-[var(--color-paper)]'}`}
          >
            N<sub>2</sub>
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm font-semibold text-[var(--color-paper)]">2. Tap the root nodule to deliver it.</p>
      <button
        type="button"
        onClick={deliver}
        disabled={held === null}
        className={`mt-2 w-full rounded border p-3 text-left text-sm ${held !== null ? PILL_ON : PILL_OFF}`}
        aria-label="Root nodule with bacteria"
      >
        <span className="block font-semibold text-[var(--color-paper)]">Root nodule</span>
        <span className="block text-[var(--color-titanium)]">
          A small bump on a legume root, full of bacteria. Delivered so far: {given.length} of {block.count}
        </span>
      </button>
      {all && (
        <div className="mt-4" aria-live="polite">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="What happens next">
            {block.steps.map((x, k) => (
              <button
                key={x.id}
                type="button"
                role="tab"
                aria-selected={step === k}
                onClick={() => setStep(k)}
                className={`rounded-full border px-3 py-1.5 text-sm ${step === k ? PILL_ON : PILL_OFF}`}
              >
                {x.title}
              </button>
            ))}
          </div>
          <div className="mt-3 rounded border border-white/15 p-3" role="tabpanel">
            <p className={`${BODY} text-sm`}>{block.steps[step].text}</p>
          </div>
          <p className={`${BODY} mt-3`}>{block.done}</p>
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Liberation match                                                  */

/**
 * { type: 'liberationmatch', title, intro, promptId, problems: [{ id, problem, solution, outcome, why }], solutions: [{id,label}], outcomes: [{id,label}], done }
 */
export function LiberationMatch({ block, where }) {
  const [picks, setPicks] = useState({})
  const [checked, setChecked] = useState(false)
  const { status, setStatus, save, note } = useLabSave(where)
  const set = (pid, key, v) => {
    setPicks((p) => ({ ...p, [pid]: { ...p[pid], [key]: v } }))
    setChecked(false)
    status === 'saved' && setStatus(null)
  }
  const ready = block.problems.every((p) => picks[p.id]?.solution && picks[p.id]?.outcome)
  const score = block.problems.filter((p) => picks[p.id]?.solution === p.solution && picks[p.id]?.outcome === p.outcome).length
  const lab = (list, id) => list.find((x) => x.id === id)?.label
  return (
    <Shell block={block}>
      <div className="mt-4 space-y-5">
        {block.problems.map((p, n) => {
          const ok = picks[p.id]?.solution === p.solution && picks[p.id]?.outcome === p.outcome
          return (
            <div key={p.id} className="rounded border border-white/15 p-3">
              <p className="font-semibold text-[var(--color-paper)]">
                {n + 1}. Problem: {p.problem}
              </p>
              <p className="mt-2 text-sm text-[var(--color-titanium)]">Scientific solution:</p>
              <Choices label={`Solution for ${p.problem}`} items={block.solutions} value={picks[p.id]?.solution} onPick={(v) => set(p.id, 'solution', v)} />
              <p className="mt-3 text-sm text-[var(--color-titanium)]">Community outcome:</p>
              <Choices label={`Outcome for ${p.problem}`} items={block.outcomes} value={picks[p.id]?.outcome} onPick={(v) => set(p.id, 'outcome', v)} />
              {checked && (
                <p className="mt-3 rounded border border-[#c9a24b]/40 p-2 text-sm text-[var(--color-titanium)]" aria-live="polite">
                  <span className="font-semibold text-[var(--color-paper)]">
                    {ok ? 'That chain holds.' : `A stronger chain: ${lab(block.solutions, p.solution)}, leading to ${lab(block.outcomes, p.outcome)}.`}
                  </span>{' '}
                  {p.why}
                </p>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={BTN} disabled={!ready} onClick={() => setChecked(true)}>
          Check my matches
        </button>
        {checked && (
          <span className="text-sm text-[var(--color-titanium)]" aria-live="polite">
            {score} of {block.problems.length} chains hold.
          </span>
        )}
      </div>
      {checked && (
        <div aria-live="polite">
          <p className={`${BODY} mt-3`}>{block.done}</p>
          <Saver
            save={save}
            status={status}
            note={note}
            promptId={block.promptId}
            payload={{
              lab: block.title,
              liberation_match_results: block.problems.map((p) => ({
                problem: p.problem,
                my_solution: lab(block.solutions, picks[p.id].solution),
                my_outcome: lab(block.outcomes, picks[p.id].outcome),
              })),
            }}
          />
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 5. Rotation planner                                                  */

/**
 * { type: 'rotationplanner', title, intro, promptId, start, crops: [{ id, label, n, price, food, tone, note }], cover: {n, cost, note}, fert: {boost, cost, note}, caution, tips }
 */
export function RotationPlanner({ block, where }) {
  const [plan, setPlan] = useState([block.crops[0].id, block.crops[0].id, block.crops[0].id])
  const [cover, setCover] = useState([false, false, false])
  const [fert, setFert] = useState([false, false, false])
  const { status, setStatus, save, note } = useLabSave(where)
  const touch = () => status === 'saved' && setStatus(null)
  const sim = () => {
    let n = block.start
    const rows = []
    plan.forEach((id, y) => {
      const c = block.crops.find((x) => x.id === id)
      const hungry = c.n < -10
      let f = hungry ? 0.35 + 0.65 * Math.min(1, n / 60) : c.n > 10 ? 0.8 + 0.2 * Math.min(1, n / 60) : 0.6 + 0.4 * Math.min(1, n / 60)
      if (fert[y]) f = Math.min(1, f + block.fert.boost)
      if (y > 0 && plan[y - 1] === id) f *= 0.8
      const yld = Math.round(f * 100)
      const income = Math.round((yld / 100) * c.price - (fert[y] ? block.fert.cost : 0) - (cover[y] ? block.cover.cost : 0))
      const nBefore = n
      n = clamp(n + c.n + (cover[y] ? block.cover.n : 0))
      rows.push({ id, crop: c, yld, income, nBefore, nAfter: n })
    })
    return rows
  }
  const rows = sim()
  const finalN = rows[2].nAfter
  const total = rows.reduce((a, r) => a + r.income, 0)
  const avg = Math.round(rows.reduce((a, r) => a + r.yld, 0) / 3)
  const food = rows.filter((r) => r.crop.food).length
  const debt = fert.filter(Boolean).length
  const soilWord = finalN < 25 ? 'worn out' : finalN < 55 ? 'recovering' : 'rich'
  const verdict =
    finalN > block.start && food > 0 && debt === 0
      ? 'Your soil ends richer than it started, food grows on your own land, and you owe nothing for fertilizer. That is the independence Carver was after.'
      : finalN > block.start
        ? 'Your soil ends richer than it started. Look at your fertilizer choices and the food on your table to see if you can also build more independence.'
        : 'Your soil ends no richer than it started. Try a legume, and notice what a year of cotton or corn takes out.'
  return (
    <Shell block={block}>
      <p className={`${BODY} mt-2 text-sm`}>Your soil starts worn out, at {block.start} out of 100. You farm with little money for fertilizer, like many farmers around Tuskegee. Plan three years.</p>
      <div className="mt-4 space-y-4">
        {plan.map((id, y) => (
          <div key={y} className="rounded border border-white/15 p-3">
            <p className="font-semibold text-[var(--color-paper)]">Year {y + 1} crop</p>
            <Choices
              label={`Year ${y + 1} crop`}
              items={block.crops.map((c) => ({ id: c.id, label: c.label }))}
              value={id}
              onPick={(v) => {
                setPlan((p) => p.map((x, k) => (k === y ? v : x)))
                touch()
              }}
            />
            <div className="mt-2 flex flex-wrap gap-4 text-sm text-[var(--color-titanium)]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={cover[y]}
                  onChange={(e) => {
                    setCover((c) => c.map((x, k) => (k === y ? e.target.checked : x)))
                    touch()
                  }}
                  className="accent-[#e0b85a]"
                />
                Add a winter legume cover crop
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={fert[y]}
                  onChange={(e) => {
                    setFert((c) => c.map((x, k) => (k === y ? e.target.checked : x)))
                    touch()
                  }}
                  className="accent-[#e0b85a]"
                />
                Buy fertilizer on credit
              </label>
            </div>
            <p className="mt-2 text-xs text-[var(--color-titanium)]">{block.crops.find((c) => c.id === id).note}</p>
          </div>
        ))}
      </div>
      <div className="mt-5 rounded border border-white/15 p-4" aria-live="polite">
        <p className="font-display text-lg text-[var(--color-paper)]">Your three years</p>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left text-sm text-[var(--color-titanium)]">
            <thead>
              <tr className="text-[#e0b85a]">
                <th className="py-1 pr-3 font-semibold">Year</th>
                <th className="py-1 pr-3 font-semibold">Crop</th>
                <th className="py-1 pr-3 font-semibold">Yield</th>
                <th className="py-1 pr-3 font-semibold">Income</th>
                <th className="py-1 font-semibold">Soil nitrogen</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, k) => (
                <tr key={k}>
                  <td className="py-1 pr-3">{k + 1}</td>
                  <td className="py-1 pr-3">{r.crop.label}</td>
                  <td className="py-1 pr-3">{r.yld}</td>
                  <td className="py-1 pr-3">{r.income}</td>
                  <td className="py-1">
                    {r.nBefore} to {r.nAfter}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <Meter label="Soil health" value={finalN} hint={soilWord} color={finalN < 25 ? '#d79a5a' : '#7fc47a'} />
          <Meter label="Average yield" value={avg} />
          <Meter label="Total income" value={clamp(total * 2.5)} hint={`${total} units`} />
        </div>
        <p className="mt-3 text-sm text-[var(--color-titanium)]">
          Food crops on your land: {food} of 3 years. Years with fertilizer bought on credit: {debt}.
        </p>
        <p className={`${BODY} mt-2`}>{verdict}</p>
      </div>
      <p className="mt-2 text-xs text-[var(--color-titanium)]">{block.caution}</p>
      <Saver
        save={save}
        status={status}
        note={note}
        promptId={block.promptId}
        payload={{
          lab: block.title,
          rotation_plan: {
            years: rows.map((r, k) => ({ year: k + 1, crop: r.crop.label, winter_cover: cover[k], fertilizer_on_credit: fert[k], yield_score: r.yld, income_units: r.income })),
            final_soil_nitrogen: finalN,
          },
        }}
      />
    </Shell>
  )
}
