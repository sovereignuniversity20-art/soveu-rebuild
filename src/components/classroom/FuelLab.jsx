import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'
import { ORGANS } from './SystemWeb'

/**
 * Fuel to Motion Lab (2026-12-07, Human Body Module 9). Built from Hero's
 * "Fuel to Motion Lab" spec, inside the page instead of as a separate app,
 * without the name field or the Make webhook (the vault handles saving).
 *
 * Three tabs:
 *   1. Fuel to motion: pick a food and follow it from mouth to muscle,
 *      one system at a time, then choose a movement.
 *   2. Run!: start and stop running and watch six systems respond, with
 *      body temperature held steady by sweating (a feedback loop).
 *   3. System switch: a thought experiment. Switch one system off and see
 *      which others it affects.
 *
 * Every word lives in the block JSON so it stays editable with the lesson:
 *   { type: 'fuellab', title, labels: { tab_fuel, tab_run, tab_switch },
 *     fuel: { intro, pick, foods: [{ id, name, note? }], waterNote, steps: [{ label, text }],
 *             next, again, moveLabel, moves: [{ id, label }], chainTitle, chain: [5],
 *             alt },
 *     run: { intro, start, stop, rest, active, meters: [{ id, label, rest, active }],
 *            temp, tempNote, alt },
 *     switchboard: { intro, off, reset, hint, systems: [{ id, name, organ, text, affects: [ids] }], alt } }
 */

const SKIN = '#7a4e30'
const SKIN_DARK = '#5e3a22'
const LUNG = '#8fd0ee'
const HEART = '#e5554f'
const GUT = '#4fb47c'
const MUSCLE = '#e0803a'
const BLOOD = '#c93a34'
const ENERGY = '#f5c542'
const OXY = '#5fb8ff'

// ---------- shared figure ----------

/** A brown-skinned figure in a few poses. viewBox 0 0 240 480. */
const RUN_FRAMES = 8
const RUN_MS = 85
const rad = (d) => (d * Math.PI) / 180
const seg = ([x, y], deg, len) => [x + Math.sin(rad(deg)) * len, y + Math.cos(rad(deg)) * len]
const pt = ([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`

/** One leg of the side-view runner. phi is the stride phase in radians. */
function legAt(hip, phi) {
  const thigh = 34 * Math.sin(phi)
  const flex = 12 + 70 * Math.max(0, Math.cos(phi + 0.45))
  const shin = thigh - flex
  const knee = seg(hip, thigh, 92)
  const ankle = seg(knee, shin, 86)
  const toe = seg(ankle, shin + 92, 24)
  return { knee, ankle, toe, thigh }
}

function armAt(shoulder, phi) {
  const upper = -38 * Math.sin(phi)
  const elbow = seg(shoulder, upper, 76)
  const hand = seg(elbow, upper + 88, 62)
  return { elbow, hand }
}

/** Side view, facing right, used while running so arms and legs swing forward and back. */
function SideRunner({ phase = 1, organs, glow = {}, sweat = 0 }) {
  const phi = (phase / RUN_FRAMES) * Math.PI * 2
  const bob = 5 * Math.cos(2 * phi)
  const hip = [118, 290]
  const shoulder = [128, 104]
  const nearLeg = legAt(hip, phi)
  const farLeg = legAt(hip, phi + Math.PI)
  const nearArm = armAt(shoulder, phi)
  const farArm = armAt(shoulder, phi + Math.PI)
  const legPath = (l) => `M${pt(hip)} L${pt(l.knee)} L${pt(l.ankle)} L${pt(l.toe)}`
  const armPath = (a) => `M${pt(shoulder)} L${pt(a.elbow)} L${pt(a.hand)}`
  const mid = seg(hip, nearLeg.thigh, 46)
  return (
    <g transform={`translate(0 ${bob.toFixed(1)})`}>
      <ellipse cx="120" cy={470 - bob} rx="58" ry="7" fill="#000" opacity="0.08" />
      <path d={armPath(farArm)} stroke={SKIN_DARK} strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={legPath(farLeg)} stroke={SKIN_DARK} strokeWidth="21" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M108,94 Q130,84 150,98 L140,264 Q119,273 99,262 Z" fill={SKIN} />
      <rect x="128" y="62" width="18" height="22" fill={SKIN} transform="rotate(10 137 73)" />
      <circle cx="142" cy="40" r="27" fill={SKIN} />
      <path d={legPath(nearLeg)} stroke={SKIN} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M98,256 Q119,269 141,258 L139,302 Q118,309 99,302 Z" fill={SKIN_DARK} />
      {organs && (
        <g>
          <ellipse cx={mid[0]} cy={mid[1]} rx="8" ry="30" fill={MUSCLE} opacity={glow.muscles ? 1 : 0.55} transform={`rotate(${(-nearLeg.thigh).toFixed(1)} ${pt(mid).replace(',', ' ')})`} />
          <ellipse cx="124" cy="132" rx="15" ry="29" fill={LUNG} opacity={glow.lungs ? 1 : 0.6} />
          <path d="M138,166 C128,158 124,148 131,143 C135,140 138,143 139,146 C140,143 144,140 148,143 C154,148 149,158 138,166 Z" fill={HEART} opacity={glow.heart ? 1 : 0.7} />
          <path d="M122,180 C142,176 148,194 138,204 C128,212 112,206 116,196 C119,190 126,192 124,184 Z" fill={GUT} opacity={glow.gut ? 1 : 0.6} />
          <path d="M138,160 C132,200 124,240 120,290" fill="none" stroke={BLOOD} strokeWidth="2" opacity={glow.blood ? 0.9 : 0.35} />
        </g>
      )}
      <path d={armPath(nearArm)} stroke={SKIN} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      {sweat > 0.05 && (
        <g fill="#3d9be0" opacity={Math.min(1, sweat * 1.4)}>
          <path d="M118,28 q-4,8 0,10 q4,-2 0,-10 Z" />
          <path d="M164,50 q-4,8 0,10 q4,-2 0,-10 Z" />
          <path d="M98,130 q-4,8 0,10 q4,-2 0,-10 Z" />
          <path d="M100,200 q-4,8 0,10 q4,-2 0,-10 Z" />
        </g>
      )}
    </g>
  )
}

function Figure({ pose = 'stand', phase = 1, organs = false, glow = {}, sweat = 0, children }) {
  if (pose === 'run') return <SideRunner phase={phase} organs={organs} glow={glow} sweat={sweat} />
  const armsUp = pose === 'lift'
  const lift = pose === 'jump' ? -26 : 0
  const legL = 'M106,296 L102,386 L102,462'
  const legR = 'M134,296 L138,386 L138,462'
  const armL = armsUp ? 'M84,98 L62,52 L58,8' : 'M84,98 L72,186 L66,262'
  const armR = armsUp ? 'M156,98 L178,52 L182,8' : 'M156,98 L168,186 L174,262'
  return (
    <g transform={`translate(0 ${lift})`} style={{ transition: 'transform 220ms ease-out' }}>
      <path d={armL} stroke={SKIN} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={armR} stroke={SKIN} strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={legL} stroke={SKIN} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={legR} stroke={SKIN} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <circle cx="120" cy="40" r="28" fill={SKIN} />
      <rect x="111" y="64" width="18" height="18" fill={SKIN} />
      <path d="M82,90 Q120,80 158,90 L156,258 Q120,268 84,258 Z" fill={SKIN} />
      <path d="M86,256 Q120,268 154,256 L152,300 L88,300 Z" fill={SKIN_DARK} />
      {organs && (
        <g>
          {/* thigh muscles */}
          <ellipse cx="104" cy="340" rx="8" ry="30" fill={MUSCLE} opacity={glow.muscles ? 1 : 0.55} />
          <ellipse cx="136" cy="340" rx="8" ry="30" fill={MUSCLE} opacity={glow.muscles ? 1 : 0.55} />
          {/* lungs */}
          <ellipse cx="103" cy="124" rx="15" ry="26" fill={LUNG} opacity={glow.lungs ? 1 : 0.6} />
          <ellipse cx="137" cy="124" rx="15" ry="26" fill={LUNG} opacity={glow.lungs ? 1 : 0.6} />
          {/* heart */}
          <path d="M124,150 C114,142 110,132 117,127 C121,124 124,127 125,130 C126,127 130,124 134,127 C140,132 135,142 124,150 Z" fill={HEART} opacity={glow.heart ? 1 : 0.7} />
          {/* stomach and intestines */}
          <path d="M126,162 C146,160 150,178 140,188 C130,196 114,190 118,180 C121,174 128,176 126,168 Z" fill={GUT} opacity={glow.gut ? 1 : 0.6} />
          <path d="M100,206 Q120,198 140,206 Q148,214 140,222 Q120,230 100,222 Q92,214 100,206 Z M104,214 Q120,208 136,214" fill="none" stroke={GUT} strokeWidth="5" opacity={glow.gut ? 1 : 0.6} />
          {/* a main blood vessel */}
          <path d="M120,212 C136,198 138,166 124,146 M124,146 C150,200 148,260 136,314 M124,146 C90,200 92,260 104,314" fill="none" stroke={BLOOD} strokeWidth="2" opacity={glow.blood ? 0.9 : 0.35} />
        </g>
      )}
      {sweat > 0.05 && (
        <g fill="#3d9be0" opacity={Math.min(1, sweat * 1.4)}>
          <path d="M92,30 q-4,8 0,10 q4,-2 0,-10 Z" />
          <path d="M152,36 q-4,8 0,10 q4,-2 0,-10 Z" />
          <path d="M90,120 q-4,8 0,10 q4,-2 0,-10 Z" />
          <path d="M156,140 q-4,8 0,10 q4,-2 0,-10 Z" />
        </g>
      )}
      {children}
    </g>
  )
}

/** Dots that travel along a path, again and again. Still dots when motion is reduced. */
function Travelers({ path, color, count = 4, dur = 1.8, reduced, end }) {
  if (reduced) {
    return end ? <circle cx={end[0]} cy={end[1]} r="4.5" fill={color} stroke="#fff" strokeWidth="1" /> : null
  }
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <circle key={i} r="4" fill={color} stroke="#fff" strokeWidth="1">
          <animateMotion dur={`${dur}s`} repeatCount="indefinite" begin={`${(i * dur) / count}s`} path={path} />
        </circle>
      ))}
    </g>
  )
}

function FoodIcon({ id, size = 34, x, y }) {
  return (
    <svg x={x} y={y} viewBox="0 0 40 40" width={size} height={size} aria-hidden="true">
      {id === 'apple' && (
        <g>
          <circle cx="20" cy="23" r="13" fill="#d9413b" />
          <path d="M20,10 q2,-6 8,-6 q-2,6 -8,6" fill="#4fb47c" />
        </g>
      )}
      {id === 'bread' && <path d="M6,22 q0,-12 14,-12 q14,0 14,12 v10 h-28 Z" fill="#c98f4a" stroke="#8a5a26" strokeWidth="1.5" />}
      {id === 'rice' && (
        <g>
          <path d="M5,20 h30 q-2,14 -15,14 q-13,0 -15,-14 Z" fill="#6f8fb3" />
          <ellipse cx="20" cy="20" rx="15" ry="6" fill="#f6f2e6" />
        </g>
      )}
      {id === 'beans' && (
        <g fill="#7a3b2a">
          <ellipse cx="13" cy="16" rx="7" ry="5" />
          <ellipse cx="26" cy="20" rx="7" ry="5" />
          <ellipse cx="16" cy="28" rx="7" ry="5" />
        </g>
      )}
      {id === 'injera' && (
        <g>
          <circle cx="20" cy="20" r="15" fill="#c9a777" />
          {[
            [14, 15],
            [24, 13],
            [20, 22],
            [12, 25],
            [27, 26],
            [19, 30],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.6" fill="#a8845a" />
          ))}
        </g>
      )}
      {id === 'water' && <path d="M20,5 C28,17 32,22 32,27 a12,12 0 0 1 -24,0 C8,22 12,17 20,5 Z" fill={OXY} />}
    </svg>
  )
}

// ---------- tab 1: fuel to motion ----------

// Where the energy dots travel in each step (figure coordinates).
const STEP_PATHS = [
  { path: 'M120,58 L120,100 Q122,140 132,170 Q128,196 110,210', color: ENERGY, end: [110, 210] }, // digest
  { path: 'M120,212 C136,198 138,166 124,146', color: ENERGY, end: [124, 146] }, // absorb into blood
  { path: 'M103,124 Q114,138 124,146', color: OXY, end: [124, 146], also: 'M137,124 Q130,138 124,146' }, // oxygen
  { path: 'M124,146 C150,200 148,260 136,330', color: ENERGY, end: [136, 330], also: 'M124,146 C90,200 92,260 104,330' }, // pump to muscles
]
const STEP_GLOW = [{ gut: 1 }, { gut: 1, blood: 1 }, { lungs: 1, blood: 1 }, { heart: 1, blood: 1, muscles: 1 }, { muscles: 1 }]

function FuelTab({ f, Inline, reduced }) {
  const [food, setFood] = useState(null)
  const [step, setStep] = useState(0)
  const [move, setMove] = useState(null)
  const [frame, setFrame] = useState(0)
  const isWater = food === 'water'
  const steps = f.steps
  const last = steps.length - 1

  useEffect(() => {
    if (!move || reduced) return
    const id = setInterval(() => setFrame((n) => n + 1), move === 'run' ? RUN_MS : 520)
    return () => clearInterval(id)
  }, [move, reduced])

  let pose = 'stand'
  if (move === 'run') pose = 'run'
  if (move === 'jump') pose = reduced ? 'jump' : frame % 2 ? 'jump' : 'stand'
  if (move === 'lift') pose = reduced ? 'lift' : frame % 2 ? 'lift' : 'stand'

  const travel = food && !isWater && step < 4 ? STEP_PATHS[step] : null
  const foodName = f.foods.find((x) => x.id === food)?.name
  const foodNote = f.foods.find((x) => x.id === food)?.note

  function reset() {
    setFood(null)
    setStep(0)
    setMove(null)
  }

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,15rem)_1fr]">
      <div className="mx-auto w-full max-w-[10rem] rounded-sm bg-[#f4ede2] p-2 md:max-w-[15rem]">
        <svg viewBox="0 -30 240 510" role="img" aria-label={f.alt} className="block h-auto w-full">
          <Figure pose={pose} phase={reduced ? 1 : frame % RUN_FRAMES} organs glow={food && !isWater ? STEP_GLOW[step] : {}}>
            {travel && <Travelers key={`a${step}`} path={travel.path} color={travel.color} end={travel.end} reduced={reduced} />}
            {travel?.also && <Travelers key={`b${step}`} path={travel.also} color={travel.color} reduced={reduced} />}
            {food && step === 0 && <FoodIcon id={food} size={40} x={136} y={20} />}
          </Figure>
        </svg>
      </div>
      <div>
        {!food && (
          <>
            <div className="text-base leading-relaxed text-[var(--color-titanium)]">
              <Inline text={f.intro} />
            </div>
            <p className="mt-4 text-sm font-semibold text-[var(--color-paper)]">{f.pick}</p>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-3 lg:grid-cols-6">
              {f.foods.map((x) => (
                <button
                  key={x.id}
                  type="button"
                  onClick={() => {
                    setFood(x.id)
                    setStep(0)
                    setMove(null)
                  }}
                  className="flex flex-col items-center gap-1 rounded-sm border border-[var(--color-gold)]/40 bg-[var(--color-onyx)]/40 px-1 py-2 text-xs text-[var(--color-paper)] hover:border-[var(--color-gold)]"
                >
                  <FoodIcon id={x.id} />
                  {x.name}
                </button>
              ))}
            </div>
          </>
        )}
        {food && isWater && (
          <div aria-live="polite">
            <p className="font-semibold text-[var(--color-paper)]">{foodName}</p>
            <div className="mt-2 text-base leading-relaxed text-[var(--color-titanium)]">
              <Inline text={f.waterNote} />
            </div>
            <button type="button" onClick={reset} className="mt-4 rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]">
              {f.again}
            </button>
          </div>
        )}
        {food && !isWater && (
          <div>
            <ol className="mb-3 flex flex-wrap gap-1.5" aria-label={foodName}>
              {steps.map((s, i) => (
                <li
                  key={s.label}
                  className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${i === step ? 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : i < step ? 'bg-[var(--color-gold)]/25 text-[var(--color-paper)]' : 'border border-[var(--color-titanium)]/30 text-[var(--color-titanium)]'}`}
                >
                  {i + 1}. {s.label}
                </li>
              ))}
            </ol>
            {step === 0 && foodNote && (
              <div className="mb-3 rounded-sm border-l-2 border-[var(--color-gold)] pl-3 text-sm leading-relaxed text-[var(--color-titanium)]">
                <Inline text={foodNote} />
              </div>
            )}
            <div className="min-h-[6rem] text-base leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
              <Inline text={steps[step].text} />
            </div>
            {step < last && (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                className="mt-3 rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
              >
                {f.next}
              </button>
            )}
            {step === last && (
              <div className="mt-3">
                <p className="text-sm font-semibold text-[var(--color-paper)]">{f.moveLabel}</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {f.moves.map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={move === m.id}
                      onClick={() => setMove(m.id)}
                      className={`rounded-sm px-4 py-2 text-sm font-medium ${move === m.id ? 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/50 text-[var(--color-gold)]'}`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
                {move && (
                  <div className="mt-5">
                    <p className="text-sm font-semibold text-[var(--color-paper)]">{f.chainTitle}</p>
                    <ol className="mt-2 flex flex-wrap items-center gap-1.5 text-sm text-[var(--color-paper)]">
                      {f.chain.map((c, i) => (
                        <li key={c} className="flex items-center gap-1.5">
                          <span className="rounded-sm border border-[var(--color-gold)]/40 px-2 py-0.5">{c}</span>
                          {i < f.chain.length - 1 && (
                            <span aria-hidden="true" className="text-[var(--color-gold)]">
                              ›
                            </span>
                          )}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
                <button type="button" onClick={reset} className="mt-5 rounded-sm border border-[var(--color-gold)]/50 px-4 py-2 text-sm text-[var(--color-gold)] hover:border-[var(--color-gold)]">
                  {f.again}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ---------- tab 2: run! ----------

const clamp = (v) => Math.max(0, Math.min(1, v))
function meterValue(id, t, sweat) {
  switch (id) {
    case 'brain':
      return 0.3 + 0.6 * t
    case 'lungs':
      return 0.2 + 0.75 * t
    case 'heart':
      return 0.25 + 0.7 * t
    case 'muscles':
      return 0.1 + 0.85 * t
    case 'skin':
      return sweat
    case 'stomach':
      return 0.6 - 0.45 * t
    default:
      return 0
  }
}
const METER_COLOR = { brain: '#8b7cf6', lungs: LUNG, heart: HEART, muscles: MUSCLE, skin: '#d6a44f', stomach: GUT }

function RunTab({ r, Inline, reduced }) {
  const [running, setRunning] = useState(false)
  const [t, setT] = useState(0)
  const [frame, setFrame] = useState(0)
  const tRef = useRef(0)

  useEffect(() => {
    if (reduced) {
      tRef.current = running ? 1 : 0
      setT(tRef.current)
      return
    }
    let raf = 0
    let prev = performance.now()
    const tick = (now) => {
      const dt = (now - prev) / 1000
      prev = now
      const target = running ? 1 : 0
      const speed = running ? 0.22 : 0.16
      const next = target > tRef.current ? Math.min(target, tRef.current + speed * dt) : Math.max(target, tRef.current - speed * dt)
      tRef.current = next
      setT(next)
      if (next !== target) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [running, reduced])

  useEffect(() => {
    if (!running || reduced) return
    const id = setInterval(() => setFrame((n) => n + 1), RUN_MS)
    return () => clearInterval(id)
  }, [running, reduced])

  const sweat = clamp((t - 0.35) / 0.65)
  // Temperature rises a little, then sweating pulls it back toward normal.
  const temp = 0.45 + 0.25 * Math.min(t, 1) - 0.21 * sweat
  const pose = running ? 'run' : 'stand'
  const active = t > 0.5
  const status = running ? (t >= 0.99 ? r.steady : r.active) : t <= 0.01 ? r.rest : r.cooling

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,13rem)_1fr]">
      <div className="mx-auto w-full max-w-[10rem] md:max-w-[13rem]">
        <div className="rounded-sm bg-[#f4ede2] p-2">
          <svg viewBox="0 -30 240 510" role="img" aria-label={r.alt} className="block h-auto w-full">
            <Figure pose={pose} phase={reduced ? 1 : frame % RUN_FRAMES} organs glow={active ? { lungs: 1, heart: 1, muscles: 1, blood: 1 } : {}} sweat={sweat} />
          </svg>
        </div>
        <button
          type="button"
          onClick={() => setRunning(!running)}
          aria-pressed={running}
          className="mt-3 w-full rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
        >
          {running ? r.stop : r.start}
        </button>
      </div>
      <div>
        <div className="text-base leading-relaxed text-[var(--color-titanium)]">
          <Inline text={r.intro} />
        </div>
        <ul className="mt-4 space-y-3">
          {r.meters.map((m) => {
            const v = clamp(meterValue(m.id, t, sweat))
            return (
              <li key={m.id}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="font-semibold text-[var(--color-paper)]">{m.label}</span>
                  <span className="text-right text-[var(--color-titanium)]">{active ? m.active : m.rest}</span>
                </div>
                <div className="mt-1 h-2.5 overflow-hidden rounded-sm bg-[var(--color-titanium)]/15" aria-hidden="true">
                  <div className="h-full rounded-sm" style={{ width: `${Math.round(v * 100)}%`, background: METER_COLOR[m.id] }} />
                </div>
              </li>
            )
          })}
          <li>
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="font-semibold text-[var(--color-paper)]">{r.temp}</span>
              <span className="text-right text-[var(--color-titanium)]">{r.tempNote}</span>
            </div>
            <div className="relative mt-1 h-2.5 rounded-sm bg-[var(--color-titanium)]/15" aria-hidden="true">
              <div className="h-full rounded-sm bg-[#e0563a]" style={{ width: `${Math.round(temp * 100)}%` }} />
              <div className="absolute inset-y-[-3px] w-0.5 bg-[var(--color-paper)]" style={{ left: '45%' }} />
            </div>
          </li>
        </ul>
        <div className="mt-4 min-h-[4.5rem] text-sm leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
          <Inline text={status} />
        </div>
      </div>
    </div>
  )
}

// ---------- tab 3: system switch ----------

function SwitchTab({ s, Inline }) {
  const [off, setOff] = useState(null)
  const systems = s.systems
  const C = 170
  const R = 118
  const pos = Object.fromEntries(
    systems.map((x, i) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / systems.length
      return [x.id, { x: C + R * Math.cos(a), y: C + R * Math.sin(a) }]
    })
  )
  const current = systems.find((x) => x.id === off)
  const hit = new Set(current?.affects || [])

  return (
    <div className="grid gap-5 md:grid-cols-[minmax(0,20rem)_1fr]">
      <div className="mx-auto w-full max-w-[20rem]">
        <svg viewBox="0 0 340 340" role="img" aria-label={s.alt} className="block h-auto w-full">
          {current && [...hit].map((id) => <line key={id} x1={pos[off].x} y1={pos[off].y} x2={pos[id].x} y2={pos[id].y} stroke="#e5554f" strokeWidth="2.5" strokeDasharray="6 5" />)}
          {systems.map((x) => {
            const p = pos[x.id]
            const organ = ORGANS[x.organ]
            const isOff = x.id === off
            const isHit = hit.has(x.id)
            return (
              <g key={x.id} style={{ cursor: 'pointer' }} onClick={() => setOff(isOff ? null : x.id)}>
                <defs>
                  <clipPath id={`fl-clip-${x.id}`}>
                    <circle cx={p.x} cy={p.y} r="30" />
                  </clipPath>
                </defs>
                <circle cx={p.x} cy={p.y} r="33" fill={organ?.color || '#888'} opacity={isOff ? 0.25 : 1} />
                {organ?.image && (
                  <image
                    href={organ.image}
                    x={p.x - 30}
                    y={p.y - 30}
                    width="60"
                    height="60"
                    preserveAspectRatio="xMidYMid slice"
                    clipPath={`url(#fl-clip-${x.id})`}
                    style={{ filter: isOff ? 'grayscale(1) brightness(0.45)' : 'none' }}
                  />
                )}
                {isHit && <circle cx={p.x} cy={p.y} r="37" fill="none" stroke="#e5554f" strokeWidth="3" />}
                {isOff && (
                  <text x={p.x} y={p.y + 5} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff" fontFamily="inherit">
                    {s.off}
                  </text>
                )}
                <text x={p.x} y={p.y + 50} textAnchor="middle" fontSize="12" fontWeight="600" fill="currentColor" className="fill-[var(--color-paper)]" fontFamily="inherit">
                  {x.name}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
      <div>
        <div className="text-base leading-relaxed text-[var(--color-titanium)]">
          <Inline text={s.intro} />
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {systems.map((x) => (
            <button
              key={x.id}
              type="button"
              aria-pressed={off === x.id}
              onClick={() => setOff(off === x.id ? null : x.id)}
              className={`rounded-sm px-3 py-1.5 text-sm ${off === x.id ? 'bg-[var(--color-gold)] font-semibold text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
            >
              {x.name}
            </button>
          ))}
        </div>
        <div className="mt-4 min-h-[7rem] rounded-sm border border-[var(--color-titanium)]/20 p-3 text-base leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
          {current ? <Inline text={current.text} /> : <Inline text={s.hint} />}
        </div>
        {current && (
          <button
            type="button"
            onClick={() => setOff(null)}
            className="mt-3 rounded-sm border border-[var(--color-gold)]/50 px-4 py-2 text-sm text-[var(--color-gold)] hover:border-[var(--color-gold)]"
          >
            {s.reset}
          </button>
        )}
      </div>
    </div>
  )
}

export default function FuelLab({ block, Inline }) {
  const reduced = usePrefersReducedMotion()
  const L = block.labels || {}
  const [tab, setTab] = useState('fuel')
  const tabs = [
    ['fuel', L.tab_fuel],
    ['run', L.tab_run],
    ['switch', L.tab_switch],
  ]
  return (
    <div className="rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/40 p-4 md:p-5">
      {block.title && <h3 className="mb-3 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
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
      {tab === 'fuel' && <FuelTab f={block.fuel} Inline={Inline} reduced={reduced} />}
      {tab === 'run' && <RunTab r={block.run} Inline={Inline} reduced={reduced} />}
      {tab === 'switch' && <SwitchTab s={block.switchboard} Inline={Inline} />}
    </div>
  )
}
