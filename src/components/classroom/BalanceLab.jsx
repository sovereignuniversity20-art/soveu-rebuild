import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'
import { ORGANS } from './SystemWeb'

/**
 * Balance Lab (2026-12-07, Human Body Module 10: Health, Care & Balance).
 * Three tabs:
 *   1. Build a day: set sleep, movement, food groups, water and a calm
 *      break, and watch each body system's battery fill or run low, with
 *      the reason for the lowest one.
 *   2. Stress and calm: pick a stressful moment and watch the stress
 *      response, then breathe along with four slow breaths and watch it ease.
 *   3. Listen to your body: tap a body signal to see which system is
 *      talking and what it needs.
 *
 * Every word lives in the block JSON:
 *   { type: 'balancelab', title, labels: { tab_day, tab_stress, tab_listen },
 *     day: { intro, ageLabel, ages: [{ id, label, min, max }], sleep, sleepGoal: { kids, teens },
 *            move, moveGoal, food, foodHint, water, calm, yes, no, hours, minutes,
 *            levels: { strong, okay, low }, tips: { sleep, move, food, water, calm },
 *            systems: [{ id, name, organ, factors: [..], strong }], alt },
 *     stress: { intro, triggers: [{ id, label, text }], meters: [{ id, label }], breathe,
 *               inhale, exhale, done, again, calm, alt, help },
 *     listen: { intro, signals: [{ id, label, system, organ, text }] } }
 *
 * Food is framed positively (variety, no counting), and the stress tab
 * always points to a trusted adult.
 */

const clamp = (v) => Math.max(0, Math.min(1, v))

function Tabs({ tabs, tab, setTab }) {
  return (
    <div role="tablist" className="mb-4 flex flex-wrap gap-2">
      {tabs.map(([id, label]) => (
        <button
          key={id}
          role="tab"
          type="button"
          aria-selected={tab === id}
          onClick={() => setTab(id)}
          className={`rounded-sm px-3 py-1.5 text-sm font-medium ${tab === id ? 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
        >
          {label}
        </button>
      ))}
    </div>
  )
}

function OrganDot({ organ, size = 40, dim = false }) {
  const o = ORGANS[organ]
  return (
    <span
      className="inline-block shrink-0 overflow-hidden rounded-full"
      style={{
        width: size,
        height: size,
        background: o?.color || '#888',
        boxShadow: `0 0 0 2px ${o?.color || '#888'}`,
        opacity: dim ? 0.55 : 1,
      }}
      aria-hidden="true"
    >
      {o?.image && <img src={o.image} alt="" className="h-full w-full object-cover" />}
    </span>
  )
}

function Toggle({ label, value, setValue, yes, no }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <span className="text-sm font-semibold text-[var(--color-paper)]">{label}</span>
      <div className="flex gap-1.5">
        {[
          [true, yes],
          [false, no],
        ].map(([v, l]) => (
          <button
            key={l}
            type="button"
            aria-pressed={value === v}
            onClick={() => setValue(v)}
            className={`rounded-sm px-3 py-1 text-sm ${value === v ? 'bg-[var(--color-gold)] font-semibold text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
          >
            {l}
          </button>
        ))}
      </div>
    </div>
  )
}

// ---------- tab 1: build a day ----------

function DayTab({ d, Inline }) {
  const [age, setAge] = useState(d.ages[0].id)
  const [sleep, setSleep] = useState(8)
  const [move, setMove] = useState(30)
  const [food, setFood] = useState(3)
  const [water, setWater] = useState(true)
  const [calm, setCalm] = useState(false)
  const band = d.ages.find((a) => a.id === age)

  const scores = {
    sleep: sleep >= band.min && sleep <= band.max ? 1 : sleep > band.max ? 0.8 : clamp(1 - (band.min - sleep) * 0.45),
    move: clamp(move / 60),
    food: clamp(food / 5),
    water: water ? 1 : 0.3,
    calm: calm ? 1 : 0.5,
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-5">
        <div className="text-base leading-relaxed text-[var(--color-titanium)]">
          <Inline text={d.intro} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm font-semibold text-[var(--color-paper)]">{d.ageLabel}</span>
          {d.ages.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={age === a.id}
              onClick={() => setAge(a.id)}
              className={`rounded-sm px-3 py-1 text-sm ${age === a.id ? 'bg-[var(--color-gold)] font-semibold text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
            >
              {a.label}
            </button>
          ))}
        </div>
        <label className="block">
          <span className="flex justify-between gap-2 text-sm">
            <span className="font-semibold text-[var(--color-paper)]">{d.sleep}</span>
            <span className="text-[var(--color-titanium)]">
              {sleep} {d.hours}
            </span>
          </span>
          <input type="range" min="5" max="12" step="0.5" value={sleep} onChange={(e) => setSleep(Number(e.target.value))} className="mt-1 w-full accent-[var(--color-gold)]" />
          <span className="text-xs text-[var(--color-titanium)]">{age === d.ages[0].id ? d.sleepGoal.kids : d.sleepGoal.teens}</span>
        </label>
        <label className="block">
          <span className="flex justify-between gap-2 text-sm">
            <span className="font-semibold text-[var(--color-paper)]">{d.move}</span>
            <span className="text-[var(--color-titanium)]">
              {move} {d.minutes}
            </span>
          </span>
          <input type="range" min="0" max="120" step="10" value={move} onChange={(e) => setMove(Number(e.target.value))} className="mt-1 w-full accent-[var(--color-gold)]" />
          <span className="text-xs text-[var(--color-titanium)]">{d.moveGoal}</span>
        </label>
        <label className="block">
          <span className="flex justify-between gap-2 text-sm">
            <span className="font-semibold text-[var(--color-paper)]">{d.food}</span>
            <span className="text-[var(--color-titanium)]">{food} / 5</span>
          </span>
          <input type="range" min="1" max="5" step="1" value={food} onChange={(e) => setFood(Number(e.target.value))} className="mt-1 w-full accent-[var(--color-gold)]" />
          <span className="text-xs text-[var(--color-titanium)]">{d.foodHint}</span>
        </label>
        <Toggle label={d.water} value={water} setValue={setWater} yes={d.yes} no={d.no} />
        <Toggle label={d.calm} value={calm} setValue={setCalm} yes={d.yes} no={d.no} />
      </div>
      <ul className="space-y-3" aria-live="polite" aria-label={d.alt}>
        {d.systems.map((s) => {
          const vals = s.factors.map((f) => scores[f])
          const v = vals.reduce((a, b) => a + b, 0) / vals.length
          const low = s.factors.reduce((m, f) => (scores[f] < scores[m] ? f : m), s.factors[0])
          const level = v >= 0.85 ? 'strong' : v >= 0.55 ? 'okay' : 'low'
          const color = level === 'strong' ? '#4fb47c' : level === 'okay' ? '#e0b43a' : '#e5554f'
          return (
            <li key={s.id} className="flex gap-3">
              <OrganDot organ={s.organ} size={38} dim={level === 'low'} />
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2 text-sm">
                  <span className="font-semibold text-[var(--color-paper)]">{s.name}</span>
                  <span style={{ color }} className="font-semibold">
                    {d.levels[level]}
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-sm bg-[var(--color-titanium)]/15" aria-hidden="true">
                  <div
                    className="h-full rounded-sm transition-all duration-500"
                    style={{
                      width: `${Math.round(v * 100)}%`,
                      background: color,
                    }}
                  />
                </div>
                <div className="mt-1 text-sm leading-snug text-[var(--color-titanium)]">
                  <Inline text={level === 'strong' ? s.strong : d.tips[low]} />
                </div>
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}

// ---------- tab 2: stress and calm ----------

const IN_MS = 4000
const OUT_MS = 5000

function StressTab({ s, Inline, reduced }) {
  const [trigger, setTrigger] = useState(null)
  const [level, setLevel] = useState(0) // 0 calm, 1 full stress
  const [breath, setBreath] = useState(0) // breaths finished
  const [phase, setPhase] = useState(null) // 'in' | 'out' | null
  const timers = useRef([])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  function startTrigger(t) {
    timers.current.forEach(clearTimeout)
    setTrigger(t)
    setPhase(null)
    setBreath(0)
    setLevel(1)
  }

  function oneBreath(n) {
    setPhase('in')
    timers.current.push(
      setTimeout(() => {
        setPhase('out')
        timers.current.push(
          setTimeout(() => {
            setBreath(n)
            setLevel((l) => Math.max(0, l - 0.25))
            if (n < 4) oneBreath(n + 1)
            else setPhase(null)
          }, OUT_MS)
        )
      }, IN_MS)
    )
  }

  function nextBreathReduced() {
    const n = breath + 1
    setBreath(n)
    setLevel((l) => Math.max(0, l - 0.25))
  }

  const meterVal = (id) => {
    const base = { heart: 0.3, breath: 0.3, muscles: 0.2, stomach: 0.15, mind: 0.25 }[id] ?? 0.2
    return clamp(base + (1 - base) * level * 0.85)
  }
  const done = trigger && breath >= 4
  const breathing = phase !== null

  return (
    <div>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="text-base leading-relaxed text-[var(--color-titanium)]">
            <Inline text={s.intro} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {s.triggers.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => startTrigger(t)}
                className={`rounded-sm px-3 py-1.5 text-sm ${trigger?.id === t.id ? 'bg-[var(--color-gold)] font-semibold text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          {trigger && (
            <div className="mt-4 text-base leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
              <Inline text={done ? s.calm : trigger.text} />
            </div>
          )}
        </div>
        <div>
          <div className="mx-auto flex h-44 w-44 items-center justify-center" aria-hidden="true">
            <div
              className="flex items-center justify-center rounded-full text-center text-sm font-semibold text-[var(--color-ink-on-gold)]"
              style={{
                width: phase === 'in' ? 168 : 84,
                height: phase === 'in' ? 168 : 84,
                background: 'radial-gradient(circle at 40% 35%, #f4dfa0, #c9a24b)',
                transition: `width ${phase === 'in' ? IN_MS : OUT_MS}ms ease-in-out, height ${phase === 'in' ? IN_MS : OUT_MS}ms ease-in-out`,
              }}
            >
              {phase === 'in' ? s.inhale : phase === 'out' ? s.exhale : trigger ? `${breath} / 4` : ''}
            </div>
          </div>
          <div className="text-center">
            {trigger && !done && !breathing && (
              <button
                type="button"
                onClick={() => (reduced ? nextBreathReduced() : oneBreath(breath + 1))}
                className="mx-auto mt-2 block rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
              >
                {reduced && breath > 0 ? `${s.inhale} / ${s.exhale}` : s.breathe}
              </button>
            )}
            {done && (
              <button type="button" onClick={() => startTrigger(trigger)} className="mx-auto mt-2 block rounded-sm border border-[var(--color-gold)]/50 px-4 py-2 text-sm text-[var(--color-gold)]">
                {s.again}
              </button>
            )}
          </div>
          <p className="sr-only" aria-live="polite">
            {phase === 'in' ? s.inhale : phase === 'out' ? s.exhale : ''}
          </p>
          <ul className="mt-3 space-y-2.5" aria-label={s.alt}>
            {s.meters.map((m) => {
              const v = meterVal(m.id)
              return (
                <li key={m.id}>
                  <div className="text-sm font-semibold text-[var(--color-paper)]">{m.label}</div>
                  <div className="mt-1 h-2 overflow-hidden rounded-sm bg-[var(--color-titanium)]/15" aria-hidden="true">
                    <div
                      className="h-full rounded-sm transition-all duration-700"
                      style={{
                        width: `${Math.round(v * 100)}%`,
                        background: v > 0.6 ? '#e5554f' : v > 0.4 ? '#e0b43a' : '#4fb47c',
                      }}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      <div className="mt-6 rounded-sm border-l-2 border-[var(--color-gold)] pl-3 text-sm leading-relaxed text-[var(--color-titanium)]">
        <Inline text={s.help} />
      </div>
    </div>
  )
}

// ---------- tab 3: listen to your body ----------

function ListenTab({ l, Inline }) {
  const [pick, setPick] = useState(null)
  const current = l.signals.find((x) => x.id === pick)
  return (
    <div>
      <div className="text-base leading-relaxed text-[var(--color-titanium)]">
        <Inline text={l.intro} />
      </div>
      <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {l.signals.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={pick === x.id}
            onClick={() => setPick(x.id)}
            className={`flex items-center gap-3 rounded-sm px-3 py-2 text-left text-sm ${pick === x.id ? 'bg-[var(--color-gold)] font-semibold text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
          >
            <OrganDot organ={x.organ} size={30} />
            {x.label}
          </button>
        ))}
      </div>
      <div className="mt-4 min-h-[6rem] rounded-sm border border-[var(--color-titanium)]/20 p-3 text-base leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
        {current ? (
          <>
            <p className="mb-1 text-sm font-semibold text-[var(--color-paper)]">{current.system}</p>
            <Inline text={current.text} />
          </>
        ) : (
          <Inline text={l.hint} />
        )}
      </div>
    </div>
  )
}

export default function BalanceLab({ block, Inline }) {
  const reduced = usePrefersReducedMotion()
  const L = block.labels || {}
  const [tab, setTab] = useState('day')
  const tabs = [
    ['day', L.tab_day],
    ['stress', L.tab_stress],
    ['listen', L.tab_listen],
  ]
  return (
    <div className="rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/40 p-4 md:p-5">
      {block.title && <h3 className="mb-3 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <Tabs tabs={tabs} tab={tab} setTab={setTab} />
      {tab === 'day' && <DayTab d={block.day} Inline={Inline} />}
      {tab === 'stress' && <StressTab s={block.stress} Inline={Inline} reduced={reduced} />}
      {tab === 'listen' && <ListenTab l={block.listen} Inline={Inline} />}
    </div>
  )
}
