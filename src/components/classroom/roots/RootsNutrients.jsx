import { useState } from 'react'

import { BODY, BTN, H, PILL_OFF, PILL_ON, useLabSave, useReducedMotion } from './RootsLabs'
import { Pill, Shell } from './RootsPlants'

/**
 * Roots and Resilience Module 4, "Plant Nutrition" (2026-12-13). Seven small
 * interactives drawn in code. No audio, no names, nothing leaves the page
 * except a Portfolio save the scholar chooses.
 */

const GREEN = '#58b04a'
const SOIL = '#5a4128'

/* ------------------------------------------------------------------ */
/* Leaf drawing used by the nutrient explorer                           */

const LEAF_PATH = 'M10 50 C 40 8 110 6 150 50 C 110 94 40 92 10 50 Z'

function LeafPic({ look, label }) {
  const veins = [
    [45, 50, 70, 24],
    [45, 50, 70, 76],
    [80, 50, 100, 28],
    [80, 50, 100, 72],
    [112, 50, 126, 34],
    [112, 50, 126, 66],
  ]
  const base = { pale: '#c6d36a', purple: '#6a8a52', margin: '#58b04a', interveinal: '#d3d86a', tipdie: '#58b04a', stripes: '#58b04a', blotch: '#58b04a', young: '#58b04a' }[look] || GREEN
  const id = `leafclip-${look}-${label.replace(/\W/g, '')}`
  return (
    <svg viewBox="0 0 160 100" className="w-full max-w-[220px]" role="img" aria-label={label}>
      <defs>
        <clipPath id={id}>
          <path d={LEAF_PATH} />
        </clipPath>
      </defs>
      <path d={LEAF_PATH} fill={base} />
      <g clipPath={`url(#${id})`}>
        {look === 'purple' && (
          <>
            <ellipse cx="50" cy="50" rx="46" ry="30" fill="#7a4f8a" opacity="0.65" />
            <ellipse cx="120" cy="40" rx="20" ry="14" fill="#7a4f8a" opacity="0.4" />
          </>
        )}
        {look === 'margin' && <path d={LEAF_PATH} fill="none" stroke="#c8a23a" strokeWidth="14" />}
        {look === 'tipdie' && <ellipse cx="150" cy="50" rx="26" ry="30" fill="#6b4a2a" />}
        {look === 'stripes' && [30, 42, 58, 70].map((y) => <rect key={y} x="10" y={y} width="150" height="5" fill="#e3df7a" opacity="0.9" />)}
        {look === 'blotch' &&
          [
            [50, 40, 9],
            [85, 62, 11],
            [110, 36, 8],
            [70, 52, 6],
          ].map(([x, y, r]) => <circle key={x} cx={x} cy={y} r={r} fill="#e6e08a" opacity="0.9" />)}
      </g>
      <path d="M10 50 H148" stroke={look === 'interveinal' ? '#3f8f3a' : '#3b7a30'} strokeWidth={look === 'interveinal' ? 4 : 2.4} strokeLinecap="round" />
      {veins.map(([x1, y1, x2, y2], i) => (
        <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={look === 'interveinal' ? '#3f8f3a' : '#3b7a30'} strokeWidth={look === 'interveinal' ? 3.4 : 1.6} strokeLinecap="round" />
      ))}
      <path d={LEAF_PATH} fill="none" stroke="#2f5a22" strokeWidth="1.2" />
    </svg>
  )
}

/**
 * { type: 'nutrientexplorer', title, intro, note, groups: [{ id, name, text, items: [{ sym, name, job, symptom, where, look }] }] }
 */
export function NutrientExplorer({ block }) {
  const [sel, setSel] = useState(null)
  const all = block.groups.flatMap((g) => g.items.map((i) => ({ ...i, group: g.name })))
  const cur = all.find((i) => i.sym === sel)
  return (
    <Shell block={block}>
      <div className="mt-4 space-y-4">
        {block.groups.map((g) => (
          <div key={g.id}>
            <p className="font-semibold text-[var(--color-paper)]">{g.name}</p>
            <p className="text-sm text-[var(--color-titanium)]">{g.text}</p>
            <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label={g.name}>
              {g.items.map((i) => (
                <Pill key={i.sym} on={sel === i.sym} onClick={() => setSel(i.sym)} aria-label={i.name}>
                  <span className="font-semibold">{i.sym}</span> <span className="text-xs opacity-80">{i.name}</span>
                </Pill>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 rounded border border-white/15 p-4" aria-live="polite">
        {!cur ? (
          <p className={BODY}>Tap a nutrient to see what it does and what a plant looks like without enough of it.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,14rem)]">
            <div>
              <p className="font-display text-lg text-[var(--color-paper)]">
                {cur.name} <span className="text-[#e0b85a]">({cur.sym})</span>
              </p>
              <p className="text-xs text-[var(--color-titanium)]">{cur.group}</p>
              <p className={`${BODY} mt-2`}>
                <span className="font-semibold text-[var(--color-paper)]">What it does: </span>
                {cur.job}
              </p>
              <p className={`${BODY} mt-2`}>
                <span className="font-semibold text-[var(--color-paper)]">Not enough: </span>
                {cur.symptom}
              </p>
              {cur.where && <p className="mt-2 text-sm text-[var(--color-titanium)]">{cur.where}</p>}
            </div>
            <div className="flex flex-col items-center gap-3">
              <figure className="text-center">
                <LeafPic look="healthy" label="A healthy green leaf" />
                <figcaption className="text-xs text-[var(--color-titanium)]">Healthy leaf</figcaption>
              </figure>
              <figure className="text-center">
                <LeafPic look={cur.look} label={`A leaf showing ${cur.name.toLowerCase()} deficiency`} />
                <figcaption className="text-xs text-[var(--color-titanium)]">Short of {cur.name.toLowerCase()}</figcaption>
              </figure>
            </div>
          </div>
        )}
      </div>
      {block.note && <p className="mt-3 text-sm text-[var(--color-titanium)]">{block.note}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Dissolved nutrients travel with water                                */

const UP_PATH = 'M60 190 C 90 190 100 165 118 160 L150 150 L150 60 C 150 40 170 34 205 36'

/**
 * { type: 'uptake', title, intro, levels: [text x4], steps: [label x4], done }
 */
export function Uptake({ block }) {
  const [water, setWater] = useState(0)
  const reduced = useReducedMotion()
  const dur = [0, 9, 5.5, 3]
  const moving = water > 0 && !reduced
  const dots = [0, 1, 2, 3, 4]
  return (
    <Shell block={block}>
      <svg
        viewBox="0 0 260 230"
        className="mt-4 w-full max-w-lg mx-auto rounded border border-white/15 bg-[#1b2a3a]"
        role="img"
        aria-label="Dissolved nutrients moving from the soil water into a root hair, up the xylem and into a leaf"
      >
        <rect y="115" width="260" height="115" fill={SOIL} />
        {water > 0 && <rect y="115" width="260" height="115" fill="#3a6a9a" opacity={0.18 * water} />}
        <rect width="260" height="115" fill="#2a4a6a" opacity="0.5" />
        <path d="M0 115 H260" stroke="#3b2a1d" strokeWidth="2" />
        {/* root and root hairs */}
        <path d="M150 115 V150 L118 160 M150 150 L128 176 M150 150 L172 172" stroke="#e8d3a8" strokeWidth="5" fill="none" strokeLinecap="round" />
        {[
          [120, 163, 108, 158],
          [124, 170, 112, 178],
          [138, 168, 130, 184],
          [168, 164, 180, 160],
          [170, 172, 182, 178],
        ].map(([x1, y1, x2, y2], i) => (
          <path key={i} d={`M${x1} ${y1} L${x2} ${y2}`} stroke="#e8d3a8" strokeWidth="1.4" strokeLinecap="round" />
        ))}
        {/* xylem and stem */}
        <path d="M150 115 V50" stroke="#4f8a3c" strokeWidth="9" strokeLinecap="round" />
        <path d="M150 150 V52" stroke="#9fd0f0" strokeOpacity="0.5" strokeWidth="3" strokeLinecap="round" />
        <path d="M152 70 C 175 52 205 50 230 62 C 205 82 175 82 152 70 Z" fill="#6fb04f" stroke="#2f5a22" strokeWidth="0.8" />
        {/* dissolved nutrient dots in the soil */}
        {[
          [30, 150],
          [60, 178],
          [88, 205],
          [200, 190],
          [230, 160],
          [40, 130],
          [105, 135],
          [215, 215],
        ].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.2" fill={water > 0 ? '#e0b85a' : '#a38a52'} />
        ))}
        {moving &&
          dots.map((i) => (
            <circle key={i} r="3.4" fill="#e0b85a">
              <animateMotion dur={`${dur[water]}s`} begin={`${(i * dur[water]) / dots.length}s`} repeatCount="indefinite" path={UP_PATH} />
            </circle>
          ))}
        {water > 0 && reduced && <path d="M60 190 C 90 190 100 165 118 160 L150 150 L150 60" stroke="#e0b85a" strokeWidth="2.4" strokeDasharray="4 5" fill="none" />}
        {[
          [14, 100, 'Soil water'],
          [160, 108, 'Root hair'],
          [160, 46, 'Xylem'],
          [200, 30, 'Leaf'],
        ].map(([x, y, t]) => (
          <text key={t} x={x} y={y} fontSize="9" fill="#f4ead2" opacity="0.85">
            {t}
          </text>
        ))}
        {water > 0 && [20, 70, 120, 190, 240].slice(0, 1 + water).map((x, i) => <path key={i} d={`M${x} 40 q-4 8 0 11 q4 -3 0 -11 Z`} fill="#9fd0f0" opacity="0.9" />)}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" className={BTN} disabled={water >= 3} onClick={() => setWater((w) => Math.min(3, w + 1))}>
          Add water
        </button>
        <button type="button" className={`rounded-full border px-4 py-2 text-sm ${PILL_OFF}`} disabled={water === 0} onClick={() => setWater(0)}>
          Dry it out
        </button>
        <span className="text-sm text-[var(--color-titanium)]">Water level: {block.steps[water]}</span>
      </div>
      <p className={`${BODY} mt-3`} aria-live="polite">
        {block.levels[water]}
      </p>
      {water === 3 && <p className="mt-2 font-semibold text-[#e0b85a]">{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Soil pH and what plants can reach                                    */

function phStatus(ph, [lo, hi], toxic) {
  if (toxic) return ph < hi ? 'harmful' : 'safe'
  if (ph >= lo && ph <= hi) return 'available'
  const gap = ph < lo ? lo - ph : ph - hi
  return gap <= 0.5 ? 'limited' : 'locked'
}

/**
 * { type: 'phslider', title, intro, nutrients: [{ sym, name, range: [lo, hi], toxic? }], notes: [{ upTo, text }], scaleNote }
 */
export function PhSlider({ block }) {
  const [ph, setPh] = useState(7)
  const note = block.notes.find((n) => ph <= n.upTo) || block.notes[block.notes.length - 1]
  const tone = { available: ['#58b04a', 'Available'], limited: ['#d9b44a', 'Limited'], locked: ['#a8542f', 'Locked'], harmful: ['#c0392b', 'Harmful'], safe: ['#4a6a4a', 'Not a problem'] }
  return (
    <Shell block={block}>
      <label className="mt-4 block">
        <span className="font-semibold text-[var(--color-paper)]">
          Soil pH: <span className="text-[#e0b85a]">{ph.toFixed(1)}</span>
        </span>
        <input type="range" min="4" max="10" step="0.5" value={ph} onChange={(e) => setPh(Number(e.target.value))} className="mt-2 w-full accent-[#e0b85a]" aria-valuetext={`pH ${ph.toFixed(1)}`} />
        <span className="flex justify-between text-xs text-[var(--color-titanium)]">
          <span>4 acidic</span>
          <span>7 neutral</span>
          <span>10 alkaline</span>
        </span>
      </label>
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {block.nutrients.map((n) => {
          const s = phStatus(ph, n.range, n.toxic)
          const [color, word] = tone[s]
          const width = { available: 100, limited: 55, locked: 12, harmful: 100, safe: 8 }[s]
          return (
            <li key={n.sym} className="rounded border border-white/10 p-2">
              <div className="flex items-baseline justify-between text-sm">
                <span className="text-[var(--color-paper)]">
                  <span className="font-semibold">{n.sym}</span> {n.name}
                </span>
                <span style={{ color }} className="font-semibold">
                  {word}
                </span>
              </div>
              <div className="mt-1 h-2 rounded bg-white/10" aria-hidden="true">
                <div className="h-2 rounded transition-all" style={{ width: `${width}%`, background: color }} />
              </div>
            </li>
          )
        })}
      </ul>
      <p className={`${BODY} mt-4`} aria-live="polite">
        {note.text}
      </p>
      {block.scaleNote && <p className="mt-2 text-sm text-[var(--color-titanium)]">{block.scaleNote}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* NPK match                                                            */

/**
 * { type: 'npkmatch', title, intro, bag: '10-10-10', nutrients: [{ id, sym, name, part }], parts: [{ id, name, text }], right, wrong, done }
 */
export function NpkMatch({ block }) {
  const [pick, setPick] = useState(null)
  const [done, setDone] = useState({})
  const [msg, setMsg] = useState(null)
  function choose(part) {
    if (!pick) return setMsg(block.first)
    const n = block.nutrients.find((x) => x.id === pick)
    if (n.part === part.id) {
      setDone((d) => ({ ...d, [n.id]: part.id }))
      setMsg(`${n.sym}: ${block.right[n.id]}`)
      setPick(null)
    } else setMsg(`${block.wrong} ${n.sym} is not mainly about ${part.name.toLowerCase()}.`)
  }
  const all = Object.keys(done).length === block.nutrients.length
  const [a, b, c] = block.bag.split('-')
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)]">
        <svg viewBox="0 0 150 170" className="w-full max-w-[200px] mx-auto" role="img" aria-label={`A fertilizer bag labeled ${block.bag}`}>
          <path d="M20 20 L130 20 L136 160 L14 160 Z" fill="#b89a5c" stroke="#6b5326" strokeWidth="2" />
          <path d="M20 20 Q75 4 130 20" fill="#c9ad6e" stroke="#6b5326" strokeWidth="2" />
          <rect x="30" y="52" width="90" height="62" rx="6" fill="#f4ead2" stroke="#6b5326" strokeWidth="1.5" />
          <text x="75" y="88" textAnchor="middle" fontSize="19" fontWeight="700" fill="#3a2a1d">
            {a}-{b}-{c}
          </text>
          <text x="75" y="106" textAnchor="middle" fontSize="9" fill="#3a2a1d">
            N - P - K
          </text>
          <text x="75" y="140" textAnchor="middle" fontSize="9" fill="#3a2a1d">
            Plant food
          </text>
        </svg>
        <div>
          <p className="font-semibold text-[var(--color-paper)]">1. Pick a nutrient</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Nutrients">
            {block.nutrients.map((n) => (
              <Pill key={n.id} on={pick === n.id} onClick={() => !done[n.id] && (setPick(n.id), setMsg(null))} disabled={!!done[n.id]} style={done[n.id] ? { opacity: 0.5 } : undefined}>
                <span className="font-semibold">{n.sym}</span> {n.name}
              </Pill>
            ))}
          </div>
          <p className="mt-4 font-semibold text-[var(--color-paper)]">2. Pick what it helps most</p>
          <div className="mt-2 grid gap-2">
            {block.parts.map((p) => {
              const got = block.nutrients.filter((n) => done[n.id] === p.id)
              return (
                <button key={p.id} type="button" onClick={() => choose(p)} className={`rounded border p-3 text-left ${got.length ? PILL_ON : PILL_OFF}`}>
                  <span className="font-semibold text-[var(--color-paper)]">{p.name}</span>
                  {got.length > 0 && <span className="ml-2 text-[#e0b85a]">{got.map((g) => g.sym).join(' ')}</span>}
                  <span className="block text-sm text-[var(--color-titanium)]">{p.text}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>
      <p className={`${BODY} mt-3`} aria-live="polite">
        {msg}
      </p>
      {all && <p className="mt-2 font-semibold text-[#e0b85a]">{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Soil test literacy                                                   */

/**
 * { type: 'soiltest', title, intro, report: [{ label, value, meaning }], choices: [{ id, label, best?, title, text }], after }
 */
export function SoilTest({ block }) {
  const [sel, setSel] = useState(null)
  const [seen, setSeen] = useState({})
  const ch = block.choices.find((c) => c.id === sel)
  return (
    <Shell block={block}>
      <div className="mt-4 rounded border border-[#c9a24b]/40 bg-[#f4ead2]/5 p-4">
        <p className="font-semibold text-[var(--color-paper)]">{block.reportTitle}</p>
        <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
          {block.report.map((r) => (
            <div key={r.label} className="contents">
              <dt className="font-semibold text-[#e0b85a]">{r.label}</dt>
              <dd className="text-[var(--color-titanium)]">
                <span className="font-semibold text-[var(--color-paper)]">{r.value}</span> {r.meaning}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-4 font-semibold text-[var(--color-paper)]">{block.ask}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Choices">
        {block.choices.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={sel === c.id}
            onClick={() => (setSel(c.id), setSeen((s) => ({ ...s, [c.id]: true })))}
            className={`rounded-full border px-3 py-1.5 text-sm ${sel === c.id ? PILL_ON : PILL_OFF}`}
          >
            {c.label}
          </button>
        ))}
      </div>
      <div className="mt-4 min-h-[5rem] rounded border border-white/15 p-4" aria-live="polite">
        {ch ? (
          <>
            <p className="font-display text-lg text-[var(--color-paper)]">{ch.title}</p>
            <p className={`${BODY} mt-1`}>{ch.text}</p>
          </>
        ) : (
          <p className={BODY}>Pick a choice to see what the system shows.</p>
        )}
      </div>
      {block.choices.every((c) => seen[c.id]) && <p className={`${BODY} mt-3`}>{block.after}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Runoff and algae bloom                                               */

/**
 * { type: 'runoff', title, intro, stages: [{ title, text }] } (6 stages)
 */
export function Runoff({ block }) {
  const [i, setI] = useState(0)
  const st = block.stages[i]
  return (
    <Shell block={block}>
      <svg viewBox="0 0 300 190" className="mt-4 w-full max-w-lg mx-auto rounded border border-white/15" role="img" aria-label={st.title}>
        <rect width="300" height="190" fill={i >= 1 && i <= 2 ? '#4a5a6a' : '#2a4a6a'} />
        {i >= 1 && i <= 2 && [30, 70, 120, 170, 215].map((x) => <path key={x} d={`M${x} 10 l-6 22 M${x + 20} 24 l-6 22`} stroke="#bcd6ee" strokeWidth="2" strokeLinecap="round" />)}
        {/* field */}
        <path d="M0 100 L170 100 L215 150 L0 150 Z" fill="#6a4a2c" />
        {[18, 46, 74, 102, 130].map((x) => (
          <path key={x} d={`M${x} 100 v-14 M${x - 5} 92 q5 -6 5 -6 M${x + 5} 92 q-5 -6 -5 -6`} stroke="#6fb04f" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        ))}
        {i >= 0 && [24, 62, 100, 138].map((x) => <circle key={x} cx={x} cy="118" r="2.6" fill="#e0b85a" />)}
        {/* runoff stream */}
        {i >= 2 && <path d="M120 120 Q170 135 215 150" stroke="#e0b85a" strokeWidth="4" strokeDasharray="5 5" fill="none" />}
        {/* pond */}
        <path d="M150 150 L300 150 L300 190 L0 190 L0 150 Z" fill={i >= 3 ? '#4a7a4a' : '#3a6a9a'} />
        <rect y="150" width="300" height="40" fill={i >= 3 ? '#4a7a4a' : '#3a6a9a'} />
        {i >= 3 && i <= 3 && [20, 60, 100, 150, 200, 250].map((x) => <ellipse key={x} cx={x} cy="155" rx="14" ry="4" fill="#7ac04a" opacity="0.85" />)}
        {i >= 4 && [20, 60, 100, 150, 200, 250].map((x) => <ellipse key={x} cx={x} cy="155" rx="14" ry="4" fill="#4a5a2a" opacity="0.9" />)}
        {i >= 4 && [50, 120, 180, 240].map((x) => <circle key={x} cx={x} cy="178" r="1.8" fill="#bcd6ee" opacity="0.6" />)}
        {/* fish */}
        {i <= 3 &&
          [
            [80, 172],
            [190, 168],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y})`}>
              <ellipse rx="11" ry="5" fill="#e8a24a" />
              <path d="M10 0 L18 -5 L18 5 Z" fill="#e8a24a" />
              <circle cx="-6" cy="-1" r="1.2" fill="#1d1610" />
            </g>
          ))}
        {i === 5 &&
          [
            [80, 156],
            [190, 156],
          ].map(([x, y]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(180)`}>
              <ellipse rx="11" ry="5" fill="#a89a82" />
              <path d="M10 0 L18 -5 L18 5 Z" fill="#a89a82" />
              <circle cx="-6" cy="-1" r="1.2" fill="#1d1610" />
            </g>
          ))}
      </svg>
      <p className="mt-3 font-display text-lg text-[var(--color-paper)]">
        Step {i + 1} of {block.stages.length}: {st.title}
      </p>
      <p className={`${BODY} mt-1`} aria-live="polite">
        {st.text}
      </p>
      <div className="mt-3 flex gap-3">
        <button type="button" className={`rounded-full border px-4 py-2 text-sm ${PILL_OFF}`} disabled={i === 0} onClick={() => setI(i - 1)}>
          Back
        </button>
        <button type="button" className={BTN} disabled={i === block.stages.length - 1} onClick={() => setI(i + 1)}>
          Next step
        </button>
      </div>
      {i === block.stages.length - 1 && <p className="mt-3 text-sm text-[var(--color-titanium)]">{block.fix}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Core nutrient simulator                                              */

const LV = ['Low', 'Balanced', 'High']

export function balanceVerdict(n, p, k, ph) {
  const why = []
  let eP = p
  if ((ph < 5.5 || ph > 7.5) && eP > 0) {
    eP -= 1
    why.push('ph_p')
  }
  if (n === 0) {
    why.push('n_low')
    return { state: 'stunted', why }
  }
  if (eP === 0) {
    why.push(p === 0 ? 'p_low' : 'p_locked')
    return { state: 'stunted', why }
  }
  if (ph < 5) {
    why.push('acid')
    return { state: 'stressed', why }
  }
  if (ph > 8) {
    why.push('alk')
    return { state: 'stressed', why }
  }
  if (k === 0) {
    why.push('k_low')
    return { state: 'stressed', why }
  }
  if (n === 2 && p < 2) {
    why.push('n_high')
    return { state: 'overgrown', why }
  }
  if (n === 2 && p === 2 && k === 2) why.push('all_high')
  if (ph < 5.5 || ph > 7.5) why.push('ph_edge')
  return { state: 'healthy', why }
}

function SimPlant({ state }) {
  const h = { healthy: 80, stressed: 66, stunted: 34, overgrown: 104 }[state]
  const col = { healthy: '#58b04a', stressed: '#b3a448', stunted: '#b7c46a', overgrown: '#2f8a3a' }[state]
  const big = state === 'overgrown' ? 1.7 : state === 'stunted' ? 0.9 : 1.3
  const droop = state === 'stressed'
  const pairs = state === 'overgrown' ? [0.25, 0.45, 0.65, 0.85] : state === 'stunted' ? [0.6] : [0.4, 0.7]
  return (
    <svg viewBox="0 0 220 200" className="w-full rounded border border-white/15 bg-[#1b2a3a]" role="img" aria-label={`A ${state} plant`}>
      <rect y="140" width="220" height="60" fill={SOIL} />
      <path d={`M110 140 V${140 - h}`} stroke={col} strokeWidth={state === 'overgrown' ? 8 : 6} strokeLinecap="round" fill="none" />
      {pairs.map((f, i) => {
        const y = 140 - h * f
        return (
          <g key={i}>
            <path d="M0 0 C 10 -10 24 -8 30 0 C 24 8 10 10 0 0 Z" transform={`translate(112 ${y}) rotate(${droop ? 40 : -25}) scale(${big})`} fill={col} stroke="#2f5a22" strokeWidth="0.8" />
            <path d="M0 0 C 10 -10 24 -8 30 0 C 24 8 10 10 0 0 Z" transform={`translate(108 ${y + 4}) rotate(${droop ? 140 : 205}) scale(${big})`} fill={col} stroke="#2f5a22" strokeWidth="0.8" />
          </g>
        )
      })}
      {state === 'healthy' && (
        <g transform={`translate(110 ${140 - h - 6})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <ellipse key={a} cx="0" cy="-8" rx="4.5" ry="8" fill="#f2b6c8" transform={`rotate(${a})`} />
          ))}
          <circle r="4.5" fill="#e0b85a" />
        </g>
      )}
      <path d="M110 140 V165 M110 150 Q92 160 84 180 M110 150 Q128 162 138 182" stroke="#e8d3a8" strokeWidth="2" fill="none" strokeLinecap="round" opacity={state === 'stunted' ? 0.5 : 1} />
    </svg>
  )
}

/**
 * { type: 'nutrientbalance', title, promptId, intro, verdicts: [healthy, stressed, stunted, overgrown], reasons: {key: text} }
 */
export function BalanceSim({ block, where }) {
  const [n, setN] = useState(1)
  const [p, setP] = useState(1)
  const [k, setK] = useState(1)
  const [ph, setPh] = useState(6.5)
  const { status, setStatus, save, note } = useLabSave(where)
  const { state, why } = balanceVerdict(n, p, k, ph)
  const order = ['healthy', 'stressed', 'stunted', 'overgrown']
  const rows = [
    ['Nitrogen (N)', n, setN],
    ['Phosphorus (P)', p, setP],
    ['Potassium (K)', k, setK],
  ]
  const touch = () => status === 'saved' && setStatus(null)
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <SimPlant state={state} />
        <div className="space-y-3">
          {rows.map(([name, val, set]) => (
            <div key={name}>
              <p className="font-semibold text-[var(--color-paper)]">{name}</p>
              <div role="radiogroup" aria-label={name} className="mt-1 flex flex-wrap gap-2">
                {LV.map((o, i) => (
                  <button
                    key={o}
                    type="button"
                    role="radio"
                    aria-checked={val === i}
                    onClick={() => (set(i), touch())}
                    className={`rounded-full border px-3 py-1.5 text-sm ${val === i ? PILL_ON : PILL_OFF}`}
                  >
                    {o}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <label className="block">
            <span className="font-semibold text-[var(--color-paper)]">
              Soil pH: <span className="text-[#e0b85a]">{ph.toFixed(1)}</span>
            </span>
            <input
              type="range"
              min="4"
              max="10"
              step="0.5"
              value={ph}
              onChange={(e) => (setPh(Number(e.target.value)), touch())}
              className="mt-1 w-full accent-[#e0b85a]"
              aria-valuetext={`pH ${ph.toFixed(1)}`}
            />
          </label>
          <p className="font-display text-xl text-[var(--color-paper)]" aria-live="polite">
            Your plant is <span className="text-[#e0b85a]">{state}</span>
          </p>
        </div>
      </div>
      <p className={`${BODY} mt-3`}>{block.verdicts[order.indexOf(state)]}</p>
      {why.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-sm text-[var(--color-titanium)]">
          {why.map((w) => (
            <li key={w}>{block.reasons[w]}</li>
          ))}
        </ul>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={BTN}
          disabled={status === 'saving'}
          onClick={() => save(block.promptId, { lab: block.title, nutrient_sim_settings: { nitrogen: LV[n], phosphorus: LV[p], potassium: LV[k], soil_ph: ph, result: state } })}
        >
          {status === 'saving' ? 'Saving' : 'Save my settings'}
        </button>
        {note}
      </div>
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* Hands-on: red cabbage soil pH test                                   */

function Cup({ color, label }) {
  return (
    <svg viewBox="0 0 80 90" className="h-20 w-[72px]" role="img" aria-label={label}>
      <path d="M12 14 H68 L62 82 H18 Z" fill="#f4ead2" fillOpacity="0.12" stroke="#f4ead2" strokeOpacity="0.6" strokeWidth="2" />
      <path d="M15 34 H65 L61 80 H19 Z" fill={color} />
      <ellipse cx="40" cy="34" rx="25" ry="4" fill={color} opacity="0.85" />
    </svg>
  )
}

/**
 * { type: 'cabbagelab', title, promptId, intro, safety, make: [], liquids: [{ id, label, color, text }], soilSteps: [], guessPrompt, guesses: [], colors: [{ id, label, hex, read }], caveat }
 */
export function CabbageLab({ block, where }) {
  const [liq, setLiq] = useState(null)
  const [guess, setGuess] = useState(null)
  const [col, setCol] = useState(null)
  const { status, setStatus, save, note } = useLabSave(where)
  const cur = block.liquids.find((l) => l.id === liq)
  const picked = block.colors.find((c) => c.id === col)
  return (
    <Shell block={block}>
      <div className="mt-4 rounded border border-[#c0392b]/50 bg-[#c0392b]/10 p-4">
        <p className="font-semibold text-[var(--color-paper)]">Safety first</p>
        <p className={`${BODY} mt-1`}>{block.safety}</p>
      </div>
      <h4 className={`${H} mt-5`}>1. Make your indicator</h4>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--color-titanium)]">
        {block.make.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <h4 className={`${H} mt-5`}>2. Try liquids with a known pH</h4>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Liquids to test">
        {block.liquids.map((l) => (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={liq === l.id}
            onClick={() => setLiq(l.id)}
            className={`rounded-full border px-3 py-1.5 text-sm ${liq === l.id ? PILL_ON : PILL_OFF}`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <div className="mt-3 flex items-center gap-4 rounded border border-white/15 p-3" aria-live="polite">
        {cur ? (
          <>
            <Cup color={cur.color} label={`A cup of cabbage indicator with ${cur.label.toLowerCase()}`} />
            <p className={BODY}>{cur.text}</p>
          </>
        ) : (
          <p className={BODY}>Pick a liquid to see the color your indicator would turn.</p>
        )}
      </div>
      <h4 className={`${H} mt-5`}>3. Test your soil</h4>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--color-titanium)]">
        {block.soilSteps.map((s, i) => (
          <li key={i}>{s}</li>
        ))}
      </ol>
      <p className="mt-4 font-semibold text-[var(--color-paper)]">{block.guessPrompt}</p>
      <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Your guess">
        {block.guesses.map((g) => (
          <button
            key={g}
            type="button"
            role="radio"
            aria-checked={guess === g}
            onClick={() => (setGuess(g), status === 'saved' && setStatus(null))}
            className={`rounded-full border px-3 py-1.5 text-sm ${guess === g ? PILL_ON : PILL_OFF}`}
          >
            {g}
          </button>
        ))}
      </div>
      <p className="mt-4 font-semibold text-[var(--color-paper)]">What color did your soil water turn?</p>
      <div className="mt-2 flex flex-wrap gap-3" role="radiogroup" aria-label="Color of your soil water">
        {block.colors.map((c) => (
          <button
            key={c.id}
            type="button"
            role="radio"
            aria-checked={col === c.id}
            onClick={() => (setCol(c.id), status === 'saved' && setStatus(null))}
            className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${col === c.id ? PILL_ON : PILL_OFF}`}
          >
            <span className="inline-block h-4 w-4 rounded-full border border-white/40" style={{ background: c.hex }} aria-hidden="true" />
            {c.label}
          </button>
        ))}
      </div>
      {picked && (
        <p className={`${BODY} mt-3`} aria-live="polite">
          {picked.read}
        </p>
      )}
      <p className="mt-3 text-sm text-[var(--color-titanium)]">{block.caveat}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={BTN}
          disabled={!col || status === 'saving'}
          onClick={() => save(block.promptId, { lab: block.title, soil_ph_guess: guess, soil_water_color: picked.label, soil_ph_reading: picked.short })}
        >
          {status === 'saving' ? 'Saving' : 'Save my result'}
        </button>
        {note}
      </div>
    </Shell>
  )
}
