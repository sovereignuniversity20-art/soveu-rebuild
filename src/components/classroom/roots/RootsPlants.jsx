import { useEffect, useRef, useState } from 'react'

import { BODY, BTN, CARD, H, PILL_OFF, PILL_ON, useLabSave, useReducedMotion } from './RootsLabs'

/**
 * Roots and Resilience Module 3, "Plant Basics" (2026-12-12). Eight small
 * interactives drawn in code. No audio, no names, nothing leaves the page
 * except a Portfolio save the scholar chooses.
 */

const LEAF = '#6fb04f'
const STEM = '#4f8a3c'
const SOIL_TOP = '#5e4430'
const ROOT = '#e8d3a8'

export function Shell({ block, children }) {
  return (
    <section className={`${CARD} my-8 p-5`}>
      {block.title && <p className={H}>{block.title}</p>}
      {block.intro && <p className={`${BODY} mt-1`}>{block.intro}</p>}
      {children}
    </section>
  )
}

export function Pill({ on, onClick, children, ...rest }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`rounded-full border px-3 py-1.5 text-sm ${on ? PILL_ON : PILL_OFF}`} {...rest}>
      {children}
    </button>
  )
}

function Leaf({ x, y, s = 1, rot = 0, fill = LEAF }) {
  return <path d="M0 0 C 10 -10 24 -8 30 0 C 24 8 10 10 0 0 Z" transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} fill={fill} stroke="#2f5a22" strokeWidth="0.8" />
}

/* ------------------------------------------------------------------ */
/* Plant parts                                                          */

const PART_SPOTS = { roots: [150, 215], stem: [150, 125], leaves: [205, 105], flower: [150, 48], fruit: [100, 150], seed: [240, 238] }

/**
 * { type: 'plantparts', title, intro, parts: [{ id, name, job, text }] }
 */
export function PlantParts({ block }) {
  const [sel, setSel] = useState(null)
  const part = block.parts.find((p) => p.id === sel)
  const hl = (id) => (sel === id ? '#e0b85a' : 'transparent')
  return (
    <Shell block={block}>
      <svg
        viewBox="0 0 300 290"
        className="mt-4 w-full max-w-md mx-auto rounded border border-white/15 bg-[#1b2a3a]"
        role="img"
        aria-label="A plant with roots, stem, leaves, a flower, a fruit and a seed"
      >
        <rect y="150" width="300" height="140" fill={SOIL_TOP} />
        <rect width="300" height="150" fill="#2a4a6a" opacity="0.5" />
        <path d="M0 150 H300" stroke="#3b2a1d" strokeWidth="2" />
        {/* roots */}
        <g stroke={ROOT} strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M150 150 V205" />
          <path d="M150 170 Q120 185 105 215 M150 175 Q180 190 195 225 M150 195 Q135 215 128 245 M150 200 Q165 225 172 252" />
          <path d="M105 215 l-8 14 M195 225 l10 12 M128 245 l-6 10" strokeWidth="1.6" />
        </g>
        {/* stem */}
        <path d="M150 150 V70" stroke={STEM} strokeWidth="7" strokeLinecap="round" />
        {/* leaves */}
        <Leaf x={152} y={120} s={1.5} rot={-20} />
        <Leaf x={148} y={100} s={1.5} rot={200} />
        <Leaf x={152} y={85} s={1.2} rot={-35} />
        {/* flower */}
        <g transform="translate(150 58)">
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-11" rx="6" ry="11" fill="#f2b6c8" transform={`rotate(${a})`} />
          ))}
          <circle r="6" fill="#e0b85a" />
        </g>
        {/* fruit */}
        <g transform="translate(95 150)">
          <path d="M0 -14 V-4" stroke={STEM} strokeWidth="3" transform="translate(0 -10)" />
          <ellipse cx="0" cy="-12" rx="13" ry="15" fill="#d85a3a" stroke="#8a2f1a" />
          <ellipse cx="0" cy="-12" rx="3" ry="5" fill="#f2d48a" />
        </g>
        <path d="M150 150 Q125 140 108 145" stroke={STEM} strokeWidth="2.5" fill="none" />
        {/* seed on the ground */}
        <ellipse cx="240" cy="238" rx="9" ry="5.5" fill="#a56b34" stroke="#3b2a1d" />
        <path d="M233 238 q7 -3 14 0" stroke="#3b2a1d" fill="none" strokeWidth="0.8" />
        {block.parts.map((p) => {
          const [x, y] = PART_SPOTS[p.id] || [0, 0]
          return (
            <g key={p.id} onClick={() => setSel(sel === p.id ? null : p.id)} style={{ cursor: 'pointer' }}>
              <circle cx={x} cy={y} r="24" fill="transparent" stroke={hl(p.id)} strokeWidth="2" strokeDasharray="4 4" />
            </g>
          )
        })}
      </svg>
      <div role="group" aria-label="Plant parts" className="mt-4 flex flex-wrap justify-center gap-2">
        {block.parts.map((p) => (
          <Pill key={p.id} on={sel === p.id} onClick={() => setSel(sel === p.id ? null : p.id)}>
            {p.name}
          </Pill>
        ))}
      </div>
      <div className="mt-4 min-h-[6.5rem] rounded border border-white/10 bg-black/20 p-4" aria-live="polite">
        {part ? (
          <>
            <p className="font-display text-lg text-[var(--color-paper)]">
              {part.name}: <span className="text-[#e0b85a]">{part.job}</span>
            </p>
            <p className={`${BODY} mt-1`}>{part.text}</p>
          </>
        ) : (
          <p className={BODY}>Tap a part of the plant, or a name below it.</p>
        )}
      </div>
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Water the roots                                                      */

function waterState(n) {
  if (n === 0) return { h: 14, color: '#9aa35a', droop: true, msg: (block) => block.stages.dry }
  if (n <= 4) return { h: 14 + n * 6, color: LEAF, droop: false, msg: (block) => block.stages.growing }
  if (n <= 8) return { h: 14 + n * 6, color: '#58b04a', droop: false, msg: (block) => block.stages.healthy }
  if (n <= 11) return { h: 62, color: '#c4a03c', droop: true, msg: (block) => block.stages.browning }
  return { h: 30, color: '#7a5a2e', droop: true, dead: true, msg: (block) => block.stages.dead }
}

/**
 * { type: 'waterroots', title, intro, stages: { dry, growing, healthy, browning, dead }, why }
 * Drag the drop onto the soil, or tap "Add a drop". 0 to 8 grows, past 8 browns, 12 dies.
 */
export function WaterRoots({ block }) {
  const [n, setN] = useState(0)
  const soilRef = useRef(null)
  const [drag, setDrag] = useState(null)
  const st = waterState(n)
  const add = () => setN((v) => Math.min(14, v + 1))
  const level = Math.min(1, n / 14)
  function down(e) {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    setDrag({ x: e.clientX, y: e.clientY })
  }
  function move(e) {
    if (drag) setDrag({ x: e.clientX, y: e.clientY })
  }
  function up(e) {
    if (!drag) return
    const r = soilRef.current?.getBoundingClientRect()
    if (r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) add()
    setDrag(null)
  }
  const h = st.h
  return (
    <Shell block={block}>
      <div className="mt-4 grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_9rem]">
        <svg ref={soilRef} viewBox="0 0 300 240" className="w-full rounded border border-white/15" role="img" aria-label={`A plant with ${n} drops of water`}>
          <rect width="300" height="100" fill="#2a4a6a" opacity="0.55" />
          <rect y="100" width="300" height="140" fill="#4a3322" />
          <rect y={240 - 140 * level} width="300" height={140 * level} fill="#3a6a9a" opacity="0.5" />
          <path d="M0 100 H300" stroke="#2c1f14" strokeWidth="2" />
          <g stroke={n >= 12 ? '#3a2a1a' : n >= 9 ? '#8a6a3a' : ROOT} strokeWidth="2.4" fill="none" strokeLinecap="round">
            <path d="M150 100 V150 M150 120 Q125 135 112 165 M150 125 Q175 140 190 170 M150 145 Q140 165 136 195 M150 150 Q162 175 166 200" />
          </g>
          <path d={st.dead ? 'M150 100 q-4 -14 -22 -22' : `M150 100 V${100 - h}`} stroke={st.dead ? '#5a4326' : st.color} strokeWidth="6" strokeLinecap="round" fill="none" />
          {!st.dead && (
            <g>
              <Leaf x={152} y={100 - h * 0.55} s={st.droop ? 0.9 : 1.3} rot={st.droop ? 35 : -25} fill={st.color} />
              <Leaf x={148} y={100 - h * 0.75} s={st.droop ? 0.9 : 1.3} rot={st.droop ? 145 : 205} fill={st.color} />
              {h > 40 && <Leaf x={152} y={100 - h} s={1.1} rot={-60} fill={st.color} />}
            </g>
          )}
          {Array.from({ length: Math.min(n, 14) }, (_, i) => (
            <circle key={i} cx={30 + ((i * 53) % 240)} cy={125 + ((i * 29) % 90)} r="3" fill="#9fd0f0" opacity="0.9" />
          ))}
        </svg>
        <div className="flex flex-col items-center gap-3 text-center">
          <div
            onPointerDown={down}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={() => setDrag(null)}
            className="flex h-16 w-16 cursor-grab touch-none select-none items-center justify-center rounded-full border border-[#9fd0f0]/60 bg-[#9fd0f0]/10"
            role="img"
            aria-label="A drop of water. Drag it onto the soil."
          >
            <svg viewBox="0 0 24 24" className="h-8 w-8" aria-hidden="true">
              <path d="M12 2 C 12 2 5 11 5 15 a7 7 0 0 0 14 0 C 19 11 12 2 12 2 Z" fill="#9fd0f0" />
            </svg>
          </div>
          <p className="text-xs text-[var(--color-titanium)]">Drag the drop onto the soil</p>
          <button type="button" className={BTN} onClick={add} disabled={n >= 14}>
            Add a drop
          </button>
          <button type="button" className={`rounded-full border px-3 py-1.5 text-sm ${PILL_OFF}`} onClick={() => setN(0)}>
            Start over
          </button>
        </div>
      </div>
      {drag && (
        <div aria-hidden="true" className="pointer-events-none fixed z-50" style={{ left: drag.x - 14, top: drag.y - 14 }}>
          <svg viewBox="0 0 24 24" className="h-7 w-7">
            <path d="M12 2 C 12 2 5 11 5 15 a7 7 0 0 0 14 0 C 19 11 12 2 12 2 Z" fill="#9fd0f0" />
          </svg>
        </div>
      )}
      <p className="mt-3 font-semibold text-[var(--color-paper)]">Drops of water: {n}</p>
      <p className={`${BODY} mt-1`} aria-live="polite">
        {st.msg(block)}
      </p>
      {n >= 9 && <p className={`${BODY} mt-2 text-[0.95rem]`}>{block.why}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Photosynthesis                                                       */

/**
 * { type: 'photosynthesis', title, intro, equation, missing: { light, water, co2 }, done }
 */
export function Photosynthesis({ block }) {
  const reduced = useReducedMotion()
  const [on, setOn] = useState({ light: true, water: true, co2: true })
  const all = on.light && on.water && on.co2
  const lacking = ['light', 'water', 'co2'].find((k) => !on[k])
  const toggle = (k) => setOn((v) => ({ ...v, [k]: !v[k] }))
  const items = [
    ['light', 'Sunlight'],
    ['water', 'Water'],
    ['co2', 'Carbon dioxide'],
  ]
  return (
    <Shell block={block}>
      <svg
        viewBox="0 0 400 220"
        className="mt-4 w-full rounded border border-white/15 bg-[#1b2a3a]"
        role="img"
        aria-label={all ? 'A leaf making sugar and oxygen from light, water and carbon dioxide' : 'A leaf that cannot make sugar'}
      >
        <defs>
          <path id="ps-in" d="M60 40 Q150 60 200 105" fill="none" />
          <path id="ps-water" d="M200 215 Q200 170 200 130" fill="none" />
          <path id="ps-co2" d="M345 150 Q300 130 250 118" fill="none" />
          <path id="ps-o2" d="M210 100 Q290 60 360 50" fill="none" />
          <path id="ps-sugar" d="M200 130 Q200 160 150 190" fill="none" />
        </defs>
        {on.light && (
          <g>
            <circle cx="50" cy="35" r="18" fill="#f2d48a" />
            {[0, 40, 80, 120, 160, 200, 240, 280, 320].map((a) => (
              <line key={a} x1="50" y1="35" x2={50 + Math.cos((a * Math.PI) / 180) * 30} y2={35 + Math.sin((a * Math.PI) / 180) * 30} stroke="#f2d48a" strokeWidth="2" />
            ))}
          </g>
        )}
        <path d="M200 215 V130" stroke="#4f8a3c" strokeWidth="6" />
        <path d="M120 105 C 150 60 250 60 285 105 C 250 150 150 150 120 105 Z" fill={all ? '#4fa13b' : '#8a9a52'} stroke="#2f5a22" strokeWidth="2" />
        <path d="M120 105 H285" stroke="#2f5a22" strokeWidth="1.5" />
        {all &&
          !reduced &&
          [0, 1, 2].map((i) => (
            <g key={i}>
              <circle r="4" fill="#fff3c8">
                <animateMotion dur="3.6s" begin={`${i * 1.2}s`} repeatCount="indefinite">
                  <mpath href="#ps-in" />
                </animateMotion>
              </circle>
              <circle r="4" fill="#9fd0f0">
                <animateMotion dur="3.6s" begin={`${i * 1.2 + 0.4}s`} repeatCount="indefinite">
                  <mpath href="#ps-water" />
                </animateMotion>
              </circle>
              <circle r="4" fill="#c9c9c9">
                <animateMotion dur="3.6s" begin={`${i * 1.2 + 0.8}s`} repeatCount="indefinite">
                  <mpath href="#ps-co2" />
                </animateMotion>
              </circle>
              <circle r="4" fill="#e0b85a">
                <animateMotion dur="3.6s" begin={`${i * 1.2 + 1.8}s`} repeatCount="indefinite">
                  <mpath href="#ps-sugar" />
                </animateMotion>
              </circle>
              <circle r="4" fill="#8fe0a8">
                <animateMotion dur="3.6s" begin={`${i * 1.2 + 1.8}s`} repeatCount="indefinite">
                  <mpath href="#ps-o2" />
                </animateMotion>
              </circle>
            </g>
          ))}
        {all && reduced && (
          <g fontSize="11" fill="#f1e6cf">
            <circle cx="90" cy="60" r="4" fill="#fff3c8" />
            <circle cx="205" cy="190" r="4" fill="#9fd0f0" />
            <circle cx="300" cy="135" r="4" fill="#c9c9c9" />
            <circle cx="150" cy="185" r="4" fill="#e0b85a" />
            <circle cx="320" cy="55" r="4" fill="#8fe0a8" />
          </g>
        )}
        <g fontSize="11" fill="#f1e6cf">
          <text x="140" y="30">
            Sunlight in
          </text>
          <text x="214" y="205">
            Water in
          </text>
          <text x="310" y="168">
            CO₂ in
          </text>
          <text x="290" y="40">
            Oxygen out
          </text>
          <text x="80" y="205">
            Sugar made
          </text>
        </g>
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label="Ingredients">
        {items.map(([k, label]) => (
          <Pill key={k} on={on[k]} onClick={() => toggle(k)}>
            {on[k] ? `${label}: on` : `${label}: off`}
          </Pill>
        ))}
      </div>
      <p className="mt-3 font-display text-lg text-[var(--color-paper)]">{block.equation}</p>
      <p className={`${BODY} mt-1`} aria-live="polite">
        {all ? block.done : block.missing[lacking]}
      </p>
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Transpiration                                                        */

const HEAT = ['Cool', 'Warm', 'Hot']

/**
 * { type: 'transpiration', title, intro, notes: [cool, warm, hot], extra }
 */
export function Transpiration({ block }) {
  const reduced = useReducedMotion()
  const [t, setT] = useState(1)
  const rate = [3, 6, 11][t]
  const dur = [4.5, 3, 1.6][t]
  return (
    <Shell block={block}>
      <svg viewBox="0 0 400 230" className="mt-4 w-full rounded border border-white/15" role="img" aria-label={`Water moving from roots through the stem and out of the leaves. Heat: ${HEAT[t]}`}>
        <defs>
          <linearGradient id="tr-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={['#2a4a6a', '#3a6a8a', '#b6773a'][t]} />
            <stop offset="1" stopColor={['#6a98b8', '#9fc0d4', '#e6b36a'][t]} />
          </linearGradient>
          <path id="tr-up" d="M200 205 V120 Q200 90 235 70" fill="none" />
        </defs>
        <rect width="400" height="150" fill="url(#tr-sky)" />
        <circle cx="350" cy="35" r={[10, 14, 20][t]} fill="#f6d77a" />
        <rect y="150" width="400" height="80" fill="#4a3322" />
        <path d="M0 150 H400" stroke="#2c1f14" strokeWidth="2" />
        <g stroke={ROOT} strokeWidth="2.4" fill="none" strokeLinecap="round">
          <path d="M200 150 V200 M200 165 Q175 180 160 205 M200 170 Q225 185 240 210" />
        </g>
        <path d="M200 150 V90" stroke={STEM} strokeWidth="6" strokeLinecap="round" />
        <Leaf x={202} y={95} s={1.6} rot={-35} />
        <Leaf x={198} y={115} s={1.5} rot={215} />
        <Leaf x={202} y={80} s={1.2} rot={-70} />
        {!reduced &&
          Array.from({ length: rate }, (_, i) => (
            <circle key={`${t}-${i}`} r="3" fill="#9fd0f0">
              <animateMotion dur={`${dur}s`} begin={`${(i * dur) / rate}s`} repeatCount="indefinite">
                <mpath href="#tr-up" />
              </animateMotion>
            </circle>
          ))}
        {reduced && Array.from({ length: rate }, (_, i) => <circle key={i} cx="200" cy={190 - i * 9} r="3" fill="#9fd0f0" />)}
        {Array.from({ length: rate }, (_, i) => (
          <g key={`v${i}`} fill="none" stroke="#e8f4ff" strokeOpacity="0.7" strokeWidth="1.4">
            <path d={`M${245 + (i % 5) * 18} ${60 - Math.floor(i / 5) * 18 - (i % 3) * 5} q6 -6 0 -12 t0 -12`} />
          </g>
        ))}
        <g fontSize="11" fill="#f1e6cf">
          <text x="14" y="172">
            Roots take water in
          </text>
          <text x="14" y="30">
            Water vapor leaves through the leaves
          </text>
        </g>
      </svg>
      <div className="mt-4">
        <label className="block font-semibold text-[var(--color-paper)]" htmlFor="tr-heat">
          Heat: <span className="text-[#e0b85a]">{HEAT[t]}</span>
        </label>
        <input id="tr-heat" type="range" min="0" max="2" step="1" value={t} onChange={(e) => setT(Number(e.target.value))} className="mt-2 w-full accent-[#e0b85a]" />
        <div className="mt-1 flex justify-between text-xs text-[var(--color-titanium)]">
          {HEAT.map((h) => (
            <span key={h}>{h}</span>
          ))}
        </div>
      </div>
      <p className={`${BODY} mt-3`} aria-live="polite">
        {block.notes[t]}
      </p>
      <p className="mt-2 text-sm text-[var(--color-titanium)]">{block.extra}</p>
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Germination                                                          */

/**
 * { type: 'germination', title, intro, needs: { water, air, warmth }, sprouted, notYet }
 */
export function Germination({ block }) {
  const reduced = useReducedMotion()
  const [on, setOn] = useState({ water: false, air: true, warmth: true })
  const ok = on.water && on.air && on.warmth
  const [stage, setStage] = useState(0)
  useEffect(() => {
    if (!ok) return setStage(0)
    if (reduced) return setStage(3)
    setStage(1)
    const a = setTimeout(() => setStage(2), 900)
    const b = setTimeout(() => setStage(3), 1900)
    return () => (clearTimeout(a), clearTimeout(b))
  }, [ok, reduced])
  const missing = ['water', 'air', 'warmth'].filter((k) => !on[k])
  const labels = { water: ['Water', 'Dry', 'Watered'], air: ['Air', 'Sealed off', 'Air around the seed'], warmth: ['Temperature', 'Too cold', 'Warm enough'] }
  return (
    <Shell block={block}>
      <svg
        viewBox="0 0 300 200"
        className="mt-4 w-full max-w-md mx-auto rounded border border-white/15"
        role="img"
        aria-label={ok ? `A seed sprouting, stage ${stage}` : 'A seed that has not sprouted'}
      >
        <rect width="300" height="70" fill={on.warmth ? '#2a4a6a' : '#3a5a7a'} opacity="0.6" />
        <rect y="70" width="300" height="130" fill={on.water ? '#3a281a' : '#7a5a3a'} />
        {!on.air && <rect y="70" width="300" height="130" fill="#222" opacity="0.4" />}
        {on.water && [60, 110, 190, 240].map((x, i) => <ellipse key={i} cx={x} cy={100 + (i % 2) * 40} rx="2" ry="3.5" fill="#9fd0f0" />)}
        {!on.warmth && [40, 120, 220].map((x, i) => <path key={i} d={`M${x} 20 l6 6 M${x + 6} 20 l-6 6 M${x + 3} 16 v14`} stroke="#cfe6ff" strokeWidth="1" />)}
        <path d="M0 70 H300" stroke="#2c1f14" strokeWidth="2" />
        <ellipse cx="150" cy={stage >= 1 ? 118 : 125} rx="13" ry="8" fill="#a56b34" stroke="#3b2a1d" />
        {stage >= 1 && <path d="M150 126 Q146 150 138 165" stroke={ROOT} strokeWidth="2.4" fill="none" strokeLinecap="round" />}
        {stage >= 2 && <path d="M150 110 Q150 85 150 72" stroke="#9ac96a" strokeWidth="3" fill="none" strokeLinecap="round" />}
        {stage >= 3 && (
          <g>
            <path d="M150 72 V48" stroke="#6fb04f" strokeWidth="3.5" fill="none" strokeLinecap="round" />
            <Leaf x={152} y={52} s={0.9} rot={-25} />
            <Leaf x={148} y={58} s={0.9} rot={205} />
          </g>
        )}
      </svg>
      <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label="Seed conditions">
        {Object.keys(labels).map((k) => (
          <Pill key={k} on={on[k]} onClick={() => setOn((v) => ({ ...v, [k]: !v[k] }))}>
            {labels[k][0]}: {on[k] ? labels[k][2] : labels[k][1]}
          </Pill>
        ))}
      </div>
      <p className={`${BODY} mt-3`} aria-live="polite">
        {ok ? block.sprouted : `${block.notYet} ${block.needs[missing[0]]}`}
      </p>
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Life cycles                                                          */

/**
 * { type: 'lifecycles', title, intro, buckets: [{ id, name, text }], plants: [{ id, name, bucket, note }], done }
 * Tap a plant, then tap its life cycle.
 */
export function LifeCycles({ block }) {
  const [sel, setSel] = useState(null)
  const [placed, setPlaced] = useState({})
  const [msg, setMsg] = useState(null)
  const total = block.plants.length
  const right = Object.keys(placed).length
  function choose(bucket) {
    if (!sel) return setMsg('Pick a plant first, then pick its life cycle.')
    const pl = block.plants.find((p) => p.id === sel)
    if (pl.bucket === bucket) {
      setPlaced((v) => ({ ...v, [sel]: bucket }))
      setMsg(`Yes. ${pl.name}: ${pl.note}`)
      setSel(null)
    } else {
      setMsg(`Not quite for ${pl.name}. Think about how long it lives and when it flowers.`)
    }
  }
  const left = block.plants.filter((p) => !placed[p.id])
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {block.buckets.map((b) => (
          <button key={b.id} type="button" onClick={() => choose(b.id)} className={`rounded-md border p-3 text-left text-sm ${sel ? PILL_ON : PILL_OFF}`}>
            <span className="block font-semibold text-[var(--color-paper)]">{b.name}</span>
            <span className="mt-1 block text-[var(--color-titanium)]">{b.text}</span>
            <span className="mt-2 block text-[var(--color-paper)]">
              {block.plants
                .filter((p) => placed[p.id] === b.id)
                .map((p) => p.name)
                .join(', ') || ' '}
            </span>
          </button>
        ))}
      </div>
      <div role="group" aria-label="Plants to sort" className="mt-4 flex flex-wrap gap-2">
        {left.map((p) => (
          <Pill key={p.id} on={sel === p.id} onClick={() => setSel(sel === p.id ? null : p.id)}>
            {p.name}
          </Pill>
        ))}
      </div>
      <p className="mt-3 font-semibold text-[var(--color-paper)]">
        {right} of {total} sorted
      </p>
      <p className={`${BODY} mt-1`} aria-live="polite">
        {right === total ? block.done : msg || 'Pick a plant, then pick the life cycle it belongs to.'}
      </p>
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Pollination                                                          */

/**
 * { type: 'pollination', title, intro, steps: [4 strings], wind }
 */
export function Pollination({ block }) {
  const reduced = useReducedMotion()
  const [step, setStep] = useState(0)
  const beeX = [60, 95, 305, 305][step]
  const beeY = [70, 140, 140, 70][step]
  return (
    <Shell block={block}>
      <svg viewBox="0 0 400 210" className="mt-4 w-full rounded border border-white/15" role="img" aria-label={block.steps[step]}>
        <rect width="400" height="210" fill="#2c4a62" />
        <rect y="170" width="400" height="40" fill="#3a2a1d" />
        {[100, 300].map((x, fi) => (
          <g key={x}>
            <path d={`M${x} 170 V120`} stroke={STEM} strokeWidth="4" />
            <Leaf x={x + 2} y={150} s={0.8} rot={-30} />
            <g transform={`translate(${x} 110)`}>
              {[0, 72, 144, 216, 288].map((a) => (
                <ellipse key={a} cx="0" cy="-14" rx="7" ry="13" fill={fi === 0 ? '#f2b6c8' : '#f6d77a'} transform={`rotate(${a})`} />
              ))}
              <circle r="7" fill="#e0b85a" />
              {fi === 0 &&
                step < 1 &&
                [
                  [-3, -2],
                  [3, 2],
                  [0, -5],
                ].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r="1.6" fill="#fff3c8" />)}
              {fi === 1 &&
                step >= 2 &&
                [
                  [-3, -2],
                  [3, 2],
                  [0, -5],
                ].map(([dx, dy], i) => <circle key={i} cx={dx} cy={dy} r="1.6" fill="#fff3c8" />)}
            </g>
            {fi === 1 && step === 3 && <ellipse cx="300" cy="148" rx="9" ry="11" fill="#d85a3a" />}
          </g>
        ))}
        <g style={{ transform: `translate(${beeX}px, ${beeY}px)`, transition: reduced ? 'none' : 'transform 1.2s ease-in-out' }}>
          <ellipse cx="0" cy="0" rx="10" ry="6.5" fill="#e0b85a" stroke="#2b1c10" />
          <path d="M-4 -6 v12 M2 -6 v12" stroke="#2b1c10" strokeWidth="2.5" />
          <ellipse cx="-3" cy="-9" rx="6" ry="3.5" fill="#dff0ff" opacity="0.75" />
          {step >= 1 && step <= 2 && <circle cx="-1" cy="7" r="2.4" fill="#fff3c8" />}
        </g>
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className={BTN} onClick={() => setStep((s) => Math.min(3, s + 1))} disabled={step >= 3}>
          {step === 0 ? 'Send the bee' : 'Next step'}
        </button>
        <button type="button" className={`rounded-full border px-3 py-1.5 text-sm ${PILL_OFF}`} onClick={() => setStep(0)}>
          Start over
        </button>
        <span className="text-sm text-[var(--color-titanium)]">Step {step + 1} of 4</span>
      </div>
      <p className={`${BODY} mt-3`} aria-live="polite">
        {block.steps[step]}
      </p>
      <p className="mt-2 text-sm text-[var(--color-titanium)]">{block.wind}</p>
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Growth simulator                                                     */

const LV = {
  light: ['Low', 'Medium', 'High'],
  water: ['Low', 'Medium', 'High'],
  heat: ['Cool', 'Warm', 'Hot'],
}

function growthVerdict(light, water, heat) {
  const why = []
  let stressed = false
  let weak = false
  if (water === 0) (why.push('water'), (weak = true))
  if (water === 2) (why.push('wet'), (stressed = true))
  if (heat === 2 && water === 0) (why.push('heatdry'), (stressed = true))
  if (heat === 2 && water < 2) why.push('hot')
  if (heat === 0) (why.push('cool'), (weak = true))
  if (light === 0) (why.push('dim'), (weak = true))
  if (light === 2 && water === 0) (why.push('sundry'), (stressed = true))
  const state = stressed ? 2 : weak ? 0 : 1
  return { state, why }
}

/**
 * { type: 'growthsim', title, promptId, intro, reasons: {key: text}, verdicts: [weak, healthy, stressed] }
 */
export function GrowthSim({ block, where }) {
  const [light, setLight] = useState(1)
  const [water, setWater] = useState(1)
  const [heat, setHeat] = useState(1)
  const { status, setStatus, save, note } = useLabSave(where)
  const { state, why } = growthVerdict(light, water, heat)
  const hh = [60, 100, 70][state] + (state === 1 ? (light === 2 ? 20 : 0) : 0)
  const color = ['#9aa35a', '#58b04a', '#b08a3a'][state]
  const droop = state === 2
  const names = ['Weak', 'Healthy', 'Stressed']
  const rows = [
    ['Light', light, setLight, LV.light],
    ['Water', water, setWater, LV.water],
    ['Temperature', heat, setHeat, LV.heat],
  ]
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <svg viewBox="0 0 220 220" className="w-full rounded border border-white/15" role="img" aria-label={`A ${names[state].toLowerCase()} plant`}>
          <rect width="220" height="130" fill={['#2a4a6a', '#3a6a8a', '#8a6a3a'][heat]} opacity="0.7" />
          {light === 2 && <circle cx="185" cy="30" r="18" fill="#f6d77a" />}
          {light === 1 && <circle cx="185" cy="30" r="12" fill="#f2d48a" />}
          {light === 0 && <circle cx="185" cy="30" r="8" fill="#b8b09a" />}
          <rect y="130" width="220" height="90" fill={water === 2 ? '#3a2a1c' : water === 1 ? '#5a4128' : '#8a6a46'} />
          {water === 2 && <rect y="170" width="220" height="50" fill="#3a6a9a" opacity="0.45" />}
          <path d={`M110 130 V${130 - hh}`} stroke={color} strokeWidth="6" strokeLinecap="round" fill="none" />
          <Leaf x={112} y={130 - hh + 14} s={droop ? 1 : 1.4} rot={droop ? 40 : -25} fill={color} />
          <Leaf x={108} y={130 - hh + 30} s={droop ? 1 : 1.4} rot={droop ? 140 : 205} fill={color} />
          {state === 1 && <Leaf x={112} y={130 - hh + 2} s={1.1} rot={-55} fill={color} />}
          <path d="M110 130 V160 M110 140 Q92 150 84 170 M110 140 Q128 152 138 172" stroke={ROOT} strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
        <div className="space-y-3">
          {rows.map(([name, val, set, opts]) => (
            <div key={name}>
              <p className="font-semibold text-[var(--color-paper)]">{name}</p>
              <div role="radiogroup" aria-label={name} className="mt-1 flex flex-wrap gap-2">
                {opts.map((o, i) => (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={val === i}
                    onClick={() => (set(i), status === 'saved' && setStatus(null))}
                    className={`rounded-full border px-3 py-1.5 text-sm ${val === i ? PILL_ON : PILL_OFF}`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <p className="font-display text-xl text-[var(--color-paper)]" aria-live="polite">
            Your plant is <span className="text-[#e0b85a]">{names[state].toLowerCase()}</span>
          </p>
        </div>
      </div>
      <p className={`${BODY} mt-3`}>{block.verdicts[state]}</p>
      {why.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-sm text-[var(--color-titanium)]">
          {why.map((k) => (
            <li key={k}>{block.reasons[k]}</li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={BTN}
          disabled={status === 'saving'}
          onClick={() => save(block.promptId, { lab: block.title, growth_sim_settings: { light: LV.light[light], water: LV.water[water], temperature: LV.heat[heat], result: names[state] } })}
        >
          {status === 'saving' ? 'Saving' : 'Save my settings'}
        </button>
        {note}
      </div>
    </Shell>
  )
}
