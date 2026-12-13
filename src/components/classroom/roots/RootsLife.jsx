import { useRef, useState } from 'react'

import { useLearnMode } from '../../../lib/learnMode'
import { BODY, BTN, CARD, FIELD, H, ModeSwitch, PILL_OFF, PILL_ON, Steps, useLabSave, useReducedMotion } from './RootsLabs'

/**
 * Roots and Resilience Module 2, "Life Beneath Our Feet" (2026-12-12).
 * Four interactives drawn in code: the soil habitat scene, the plant and
 * fungus trade, the soil food web builder, the nutrient cycling model, and
 * the decomposition bags lab. Nothing here records audio or asks for a name.
 */

/* ------------------------------------------------------------------ */
/* Habitat scene                                                        */

const HABITAT_SPOTS = {
  bacteria: { x: 118, y: 150 },
  fungi: { x: 255, y: 190 },
  worms: { x: 80, y: 205 },
  insects: { x: 305, y: 118 },
  roots: { x: 200, y: 112 },
}

function Sprite({ id, on, motion }) {
  const anim = on && motion
  if (id === 'bacteria')
    return (
      <g>
        {[
          [0, 0],
          [9, 5],
          [-8, 6],
          [4, -8],
          [-5, -6],
          [14, -3],
          [-14, -1],
          [1, 12],
        ].map(([dx, dy], i) => (
          <ellipse key={i} cx={dx} cy={dy} rx="3.6" ry="2.2" fill="#e8c36a" transform={`rotate(${(i * 47) % 180} ${dx} ${dy})`}>
            {anim && <animate attributeName="cy" values={`${dy};${dy - 2.5};${dy}`} dur={`${1.4 + (i % 3) * 0.3}s`} repeatCount="indefinite" />}
          </ellipse>
        ))}
      </g>
    )
  if (id === 'fungi')
    return (
      <g stroke="#f1e6cf" strokeWidth="1.3" fill="none" strokeLinecap="round">
        <path d="M-40 -42 Q-20 -30 -6 -14 T14 4 T34 14" />
        <path d="M-6 -14 Q-12 2 -4 18" />
        <path d="M14 4 Q24 -8 40 -6" />
        <path d="M-20 -30 Q-34 -22 -44 -26" />
        <path d="M34 14 Q42 24 38 34" />
        {anim && <animate attributeName="stroke-opacity" values="1;0.55;1" dur="2.6s" repeatCount="indefinite" />}
      </g>
    )
  if (id === 'worms')
    return (
      <g>
        <path d="M-26 0 q6 -8 13 0 t13 0 t13 0 t13 0" stroke="#d98f86" strokeWidth="6" strokeLinecap="round" fill="none">
          {anim && (
            <animate attributeName="d" dur="1.8s" repeatCount="indefinite" values="M-26 0 q6 -8 13 0 t13 0 t13 0 t13 0;M-26 0 q6 8 13 0 t13 0 t13 0 t13 0;M-26 0 q6 -8 13 0 t13 0 t13 0 t13 0" />
          )}
        </path>
        <path d="M-26 0 q6 -8 13 0 t13 0 t13 0 t13 0" stroke="#b86d66" strokeWidth="1" strokeDasharray="2 4" fill="none" />
      </g>
    )
  if (id === 'insects')
    return (
      <g>
        <ellipse cx="0" cy="0" rx="9" ry="5" fill="#3b2c20" stroke="#e0b85a" strokeWidth="0.8" />
        <circle cx="10" cy="0" r="3.2" fill="#3b2c20" stroke="#e0b85a" strokeWidth="0.8" />
        {[-5, 0, 5].map((x) => (
          <path key={x} d={`M${x} 4 l-3 6 M${x} -4 l-3 -6`} stroke="#e0b85a" strokeWidth="0.8" />
        ))}
        {anim && <animateTransform attributeName="transform" type="translate" values="0 0;5 1;0 0" dur="2s" repeatCount="indefinite" />}
      </g>
    )
  return (
    <g stroke="#e8d3a8" strokeWidth="1.6" fill="none" strokeLinecap="round">
      <path d="M0 -30 Q-4 -10 -10 6 T-18 30" />
      <path d="M-4 -10 Q8 0 18 14" />
      <path d="M-10 6 Q-24 8 -34 18" />
      {anim && <animate attributeName="stroke-opacity" values="1;0.5;1" dur="2.2s" repeatCount="indefinite" />}
    </g>
  )
}

/**
 * { type: 'habitat', title, intro, message, organisms: [{ id, name, role, text }] }
 * A cross-section of living soil. Tap an organism, in the picture or in the
 * list, to meet it. The list is the keyboard and screen reader route.
 */
export function HabitatScene({ block }) {
  const [sel, setSel] = useState(null)
  const reduced = useReducedMotion()
  const org = block.organisms.find((o) => o.id === sel)
  return (
    <section className={`${CARD} my-8 p-5`}>
      {block.title && <p className={H}>{block.title}</p>}
      {block.intro && <p className={`${BODY} mt-1`}>{block.intro}</p>}
      <svg
        viewBox="0 0 400 270"
        className="mt-4 w-full rounded border border-white/15"
        role="img"
        aria-label="A cross-section of soil showing roots, fungus threads, bacteria, an earthworm and a beetle"
      >
        <defs>
          <linearGradient id="hab-soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#3a2a1d" />
            <stop offset="0.5" stopColor="#5e4430" />
            <stop offset="1" stopColor="#7d5c3f" />
          </linearGradient>
          <linearGradient id="hab-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#25405e" />
            <stop offset="1" stopColor="#8fb0c8" />
          </linearGradient>
        </defs>
        <rect width="400" height="62" fill="url(#hab-sky)" />
        <rect y="62" width="400" height="208" fill="url(#hab-soil)" />
        {[...Array(60)].map((_, i) => {
          const a = Math.sin(i * 91.7) * 9999
          const b = Math.sin(i * 37.3) * 9999
          return <circle key={i} cx={(a - Math.floor(a)) * 400} cy={70 + (b - Math.floor(b)) * 195} r="1.4" fill="#1b130c" opacity="0.5" />
        })}
        <path d="M0 62 Q50 54 100 62 T200 62 T300 62 T400 62" fill="#4d7a3a" />
        <path d="M200 62 L200 22 M200 40 q-14 -6 -20 -18 M200 34 q14 -6 20 -16" stroke="#6fb04f" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M150 64 q8 -8 18 -4 M240 64 q12 -10 24 -2" stroke="#7b5a2e" strokeWidth="5" strokeLinecap="round" fill="none" opacity="0.8" />
        {block.organisms.map((o) => {
          const p = HABITAT_SPOTS[o.id]
          if (!p) return null
          const on = sel === o.id
          return (
            <g key={o.id} transform={`translate(${p.x} ${p.y})`} role="button" tabIndex={-1} aria-label={o.name} style={{ cursor: 'pointer' }} onClick={() => setSel(on ? null : o.id)}>
              <circle r="34" fill="#e0b85a" opacity={on ? 0.2 : 0} />
              <circle r="34" fill="transparent" />
              <Sprite id={o.id} on={on} motion={!reduced} />
              {on && <circle r="34" fill="none" stroke="#e0b85a" strokeWidth="1.5" strokeDasharray="4 4" />}
            </g>
          )
        })}
      </svg>
      <div role="group" aria-label="Meet a soil organism" className="mt-4 flex flex-wrap gap-2">
        {block.organisms.map((o) => (
          <button
            key={o.id}
            type="button"
            aria-pressed={sel === o.id}
            onClick={() => setSel(sel === o.id ? null : o.id)}
            className={`rounded-full border px-3 py-1.5 text-sm ${sel === o.id ? PILL_ON : PILL_OFF}`}
          >
            {o.name}
          </button>
        ))}
      </div>
      <div className="mt-4 min-h-[7.5rem] rounded border border-white/10 bg-black/20 p-4" aria-live="polite">
        {org ? (
          <>
            <p className="font-display text-lg text-[var(--color-paper)]">
              {org.name}: <span className="text-[#e0b85a]">{org.role}</span>
            </p>
            <p className={`${BODY} mt-1`}>{org.text}</p>
          </>
        ) : (
          <p className={BODY}>Tap an organism in the picture or in the list to meet it.</p>
        )}
      </div>
      {block.message && <p className="mt-3 text-center font-display text-lg text-[#e0b85a]">{block.message}</p>}
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Plant and fungus trade                                               */

/**
 * { type: 'symbiosis', title, intro, give, get, aloneNote, trade }
 * Sugars flow down the root to the fungus; phosphorus and water flow back.
 */
export function Symbiosis({ block }) {
  const [partner, setPartner] = useState(true)
  const reduced = useReducedMotion()
  return (
    <section className={`${CARD} my-8 p-5`}>
      {block.title && <p className={H}>{block.title}</p>}
      {block.intro && <p className={`${BODY} mt-1`}>{block.intro}</p>}
      <svg
        viewBox="0 0 400 240"
        className="mt-4 w-full rounded border border-white/15"
        role="img"
        aria-label={partner ? 'A plant root and a fungus trading sugars for phosphorus and water' : 'A plant root alone in the soil'}
      >
        <defs>
          <linearGradient id="sym-soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#4a3524" />
            <stop offset="1" stopColor="#6b4d35" />
          </linearGradient>
          <marker id="sym-ar" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 L8 4 L0 8 z" fill="#f1e6cf" />
          </marker>
          <path id="sym-down" d="M95 60 Q118 100 150 130 T270 190" fill="none" />
          <path id="sym-up" d="M270 190 T150 130 Q118 100 95 60" fill="none" />
        </defs>
        <rect width="400" height="240" fill="url(#sym-soil)" />
        <rect width="400" height="46" fill="#25405e" />
        <circle cx="352" cy="22" r="11" fill="#f2d48a" />
        <path d="M95 46 v-30 M95 30 q-14 -4 -20 -14 M95 26 q14 -4 20 -12" stroke="#6fb04f" strokeWidth="3" fill="none" strokeLinecap="round" />
        <path d="M95 46 Q96 70 100 90 Q110 118 100 150" stroke="#e8d3a8" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M100 90 Q80 100 66 124" stroke="#e8d3a8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <g stroke="#f1e6cf" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity={partner ? 1 : 0} style={{ transition: 'opacity .5s' }}>
          <path d="M95 60 Q118 100 150 130 T270 190" />
          <path d="M150 130 Q190 120 226 96 T330 74" />
          <path d="M150 130 Q170 170 200 200" />
          <path d="M270 190 Q310 200 352 214" />
          <path d="M270 190 Q300 160 340 150" />
          <path d="M226 96 Q232 130 252 150" />
        </g>
        {partner && !reduced && (
          <>
            {[0, 1, 2, 3].map((i) => (
              <circle key={`s${i}`} r="3.6" fill="#e0b85a">
                <animateMotion dur="6s" begin={`${i * 1.5}s`} repeatCount="indefinite">
                  <mpath href="#sym-down" />
                </animateMotion>
              </circle>
            ))}
            {[0, 1, 2, 3].map((i) => (
              <circle key={`p${i}`} r="3.6" fill="#7fd4e6">
                <animateMotion dur="6s" begin={`${i * 1.5 + 0.75}s`} repeatCount="indefinite">
                  <mpath href="#sym-up" />
                </animateMotion>
              </circle>
            ))}
          </>
        )}
        {partner && reduced && (
          <>
            <circle cx="120" cy="100" r="3.6" fill="#e0b85a" />
            <circle cx="200" cy="148" r="3.6" fill="#e0b85a" />
            <circle cx="170" cy="120" r="3.6" fill="#7fd4e6" />
            <circle cx="130" cy="108" r="3.6" fill="#7fd4e6" />
          </>
        )}
        <text x="14" y="34" fill="#f1e6cf" fontSize="11">
          Plant
        </text>
        {partner && (
          <text x="288" y="228" fill="#f1e6cf" fontSize="11">
            Fungus threads
          </text>
        )}
      </svg>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-[var(--color-titanium)]">
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full bg-[#e0b85a]" aria-hidden="true" />
          {block.give}
        </span>
        <span className="flex items-center gap-2">
          <span className="inline-block h-3 w-3 rounded-full bg-[#7fd4e6]" aria-hidden="true" />
          {block.get}
        </span>
      </div>
      <button type="button" className={`mt-4 rounded-full border px-4 py-1.5 text-sm ${partner ? PILL_OFF : PILL_ON}`} aria-pressed={!partner} onClick={() => setPartner((v) => !v)}>
        {partner ? 'Take the fungus away' : 'Bring the fungus back'}
      </button>
      <p className={`${BODY} mt-3`} aria-live="polite">
        {partner ? block.trade : block.aloneNote}
      </p>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Soil food web builder                                                */

const WEB_NODES = [
  { id: 'plants', label: 'Plants', x: 200, y: 44, fill: '#4f8a3c' },
  { id: 'leaves', label: 'Dead leaves', x: 62, y: 150, fill: '#8a6a3a' },
  { id: 'bacteria', label: 'Bacteria', x: 120, y: 250, fill: '#b8923a' },
  { id: 'fungi', label: 'Fungi', x: 272, y: 250, fill: '#a99a86' },
  { id: 'worms', label: 'Worms', x: 342, y: 150, fill: '#c0766e' },
]
const R = 30

function curve(a, b) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const len = Math.hypot(dx, dy) || 1
  const ux = dx / len
  const uy = dy / len
  const sx = a.x + ux * (R + 2)
  const sy = a.y + uy * (R + 2)
  const ex = b.x - ux * (R + 7)
  const ey = b.y - uy * (R + 7)
  const mx = (sx + ex) / 2 - uy * 22
  const my = (sy + ey) / 2 + ux * 22
  return { d: `M${sx} ${sy} Q${mx} ${my} ${ex} ${ey}`, mx, my }
}

/**
 * { type: 'foodweb', promptId, title, intro, flows: [{ from, to, why }], hints: [] }
 * Drag the circles anywhere. Tap one circle, then another, to draw an arrow of
 * nutrients and energy. Only real flows are kept, and each says why.
 */
export function FoodWebBuilder({ block, where }) {
  const reduced = useReducedMotion()
  const svgRef = useRef(null)
  const drag = useRef(null)
  const [pos, setPos] = useState(() => Object.fromEntries(WEB_NODES.map((n) => [n.id, { x: n.x, y: n.y }])))
  const [arrows, setArrows] = useState([])
  const [from, setFrom] = useState(null)
  const [msg, setMsg] = useState(null)
  const [running, setRunning] = useState(false)
  const { status, setStatus, save, note } = useLabSave(where)
  const label = (id) => WEB_NODES.find((n) => n.id === id)?.label || id
  const found = arrows.length
  const total = block.flows.length
  const done = found === total

  function tryArrow(f, t) {
    if (f === t) return
    if (arrows.some((a) => a.from === f && a.to === t)) return setMsg({ ok: false, text: 'You already drew that arrow.' })
    const hit = block.flows.find((x) => x.from === f && x.to === t)
    if (hit) {
      setArrows((a) => [...a, { from: f, to: t }])
      setMsg({ ok: true, text: `Yes. ${label(f)} to ${label(t)}: ${hit.why}` })
      if (status === 'saved') setStatus(null)
    } else if (block.flows.some((x) => x.from === t && x.to === f)) {
      setMsg({ ok: false, text: `Try the other direction. Think about which one feeds the other: ${label(t)} to ${label(f)}.` })
    } else {
      setMsg({ ok: false, text: `Not usually. Nutrients and energy do not move from ${label(f).toLowerCase()} to ${label(t).toLowerCase()} in soil. Ask who eats whom, or who feeds whom.` })
    }
  }

  function pick(id) {
    if (!from) return setFrom(id)
    if (from === id) return setFrom(null)
    tryArrow(from, id)
    setFrom(null)
  }

  function toSvg(e) {
    const svg = svgRef.current
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const m = svg.getScreenCTM()
    return m ? pt.matrixTransform(m.inverse()) : { x: 0, y: 0 }
  }
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v))
  function down(e, id) {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    const p = toSvg(e)
    drag.current = { id, dx: pos[id].x - p.x, dy: pos[id].y - p.y, sx: e.clientX, sy: e.clientY, moved: false }
  }
  function move(e) {
    const d = drag.current
    if (!d) return
    if (!d.moved && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 6) return
    d.moved = true
    const p = toSvg(e)
    setPos((v) => ({ ...v, [d.id]: { x: clamp(p.x + d.dx, R + 4, 400 - R - 4), y: clamp(p.y + d.dy, R + 4, 296 - R - 4) } }))
  }
  function up(id) {
    const d = drag.current
    drag.current = null
    if (d && !d.moved) pick(id)
  }

  const [pf, setPf] = useState('')
  const [pt, setPt] = useState('')
  const missing = block.flows.filter((f) => !arrows.some((a) => a.from === f.from && a.to === f.to))
  const hint = missing[0] ? block.hints?.[`${missing[0].from}>${missing[0].to}`] || `Who does ${label(missing[0].from).toLowerCase()} feed?` : null
  const [showHint, setShowHint] = useState(false)

  return (
    <section className={`${CARD} my-8 p-5`}>
      <p className={H}>{block.title}</p>
      {block.intro && <p className={`${BODY} mt-1`}>{block.intro}</p>}
      <p className="mt-3 text-sm text-[var(--color-titanium)]">Arrows show where nutrients and energy go. Drag a circle to move it. Tap one circle, then another, to draw an arrow between them.</p>

      <svg ref={svgRef} viewBox="0 0 400 296" className="mt-3 w-full touch-none select-none rounded border border-white/15 bg-[#14100b]" aria-label="Soil food web builder" onPointerMove={move}>
        <defs>
          <marker id="fw-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M0 0 L10 5 L0 10 z" fill="#e0b85a" />
          </marker>
        </defs>
        {arrows.map((a, i) => {
          const c = curve(pos[a.from], pos[a.to])
          return (
            <g key={`${a.from}-${a.to}`}>
              <path id={`fw-p-${i}`} d={c.d} fill="none" stroke="#e0b85a" strokeWidth="2" markerEnd="url(#fw-ar)" />
              {running && !reduced && (
                <circle r="3.4" fill="#fff3c8">
                  <animateMotion dur="2.4s" repeatCount="indefinite" begin={`${(i % 4) * 0.4}s`}>
                    <mpath href={`#fw-p-${i}`} />
                  </animateMotion>
                </circle>
              )}
            </g>
          )
        })}
        {WEB_NODES.map((n) => {
          const p = pos[n.id]
          const on = from === n.id
          return (
            <g
              key={n.id}
              transform={`translate(${p.x} ${p.y})`}
              style={{ cursor: 'grab' }}
              onPointerDown={(e) => down(e, n.id)}
              onPointerUp={() => up(n.id)}
              onPointerCancel={() => (drag.current = null)}
            >
              <circle r={R} fill={n.fill} stroke={on ? '#fff3c8' : '#1d1610'} strokeWidth={on ? 3.5 : 2} />
              <text textAnchor="middle" dy="0.35em" fontSize="11" fontWeight="600" fill="#14100b" style={{ pointerEvents: 'none' }}>
                {n.label.split(' ').map((w, i, arr) => (
                  <tspan key={w} x="0" dy={i === 0 ? (arr.length > 1 ? '-0.2em' : '0.35em') : '1.15em'}>
                    {w}
                  </tspan>
                ))}
              </text>
            </g>
          )
        })}
      </svg>

      <div className="mt-3 rounded border border-white/10 bg-black/20 p-3" aria-live="polite">
        <p className={`${BODY} text-[0.95rem]`}>
          {from ? `Drawing from ${label(from)}. Tap where its nutrients go.` : msg ? msg.text : 'Start with the plants. Where do their leaves go when they die?'}
        </p>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-3">
        <label className="text-sm text-[var(--color-titanium)]">
          From
          <select value={pf} onChange={(e) => setPf(e.target.value)} className={`${FIELD} !mt-1 !w-auto`}>
            <option value="">Choose</option>
            {WEB_NODES.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm text-[var(--color-titanium)]">
          To
          <select value={pt} onChange={(e) => setPt(e.target.value)} className={`${FIELD} !mt-1 !w-auto`}>
            <option value="">Choose</option>
            {WEB_NODES.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>
        </label>
        <button type="button" className={BTN} disabled={!pf || !pt} onClick={() => (tryArrow(pf, pt), setPf(''), setPt(''))}>
          Add arrow
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <p className="font-semibold text-[var(--color-paper)]">
          {found} of {total} flows found
        </p>
        <button type="button" className={`rounded-full border px-3 py-1.5 text-sm ${PILL_OFF}`} onClick={() => setShowHint((v) => !v)} disabled={done}>
          {showHint ? 'Hide hint' : 'I need a hint'}
        </button>
        <button type="button" className={`rounded-full border px-3 py-1.5 text-sm ${running ? PILL_ON : PILL_OFF}`} aria-pressed={running} disabled={!found} onClick={() => setRunning((v) => !v)}>
          {running ? 'Stop the flow' : 'Watch nutrients flow'}
        </button>
        <button type="button" className={`rounded-full border px-3 py-1.5 text-sm ${PILL_OFF}`} disabled={!found} onClick={() => (setArrows([]), setMsg(null), setFrom(null), setRunning(false))}>
          Start over
        </button>
      </div>
      {showHint && !done && hint && <p className={`${BODY} mt-2 text-[0.95rem]`}>Hint: {hint}</p>}

      {found > 0 && (
        <ul className="mt-4 space-y-1">
          {arrows.map((a) => (
            <li key={`${a.from}>${a.to}`} className="flex items-start gap-2 text-sm text-[var(--color-titanium)]">
              <span className="text-[var(--color-paper)]">
                {label(a.from)} to {label(a.to)}
              </span>
              <button type="button" className="ml-auto shrink-0 text-xs underline" onClick={() => setArrows((v) => v.filter((x) => x !== a))}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}

      {done && <p className="mt-4 rounded border border-[#e0b85a]/50 bg-[#e0b85a]/10 p-3 text-[var(--color-paper)]">{block.complete}</p>}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={BTN}
          disabled={!found || status === 'saving'}
          onClick={() =>
            save(block.promptId, {
              lab: block.title,
              food_web_layout: {
                nodes: Object.fromEntries(Object.entries(pos).map(([k, v]) => [k, { x: Math.round(v.x), y: Math.round(v.y) }])),
                arrows: arrows.map((a) => ({ from: a.from, to: a.to })),
              },
            })
          }
        >
          {status === 'saving' ? 'Saving' : 'Save my food web'}
        </button>
        {note}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Nutrient cycling model                                               */

const SPEEDS = ['Very slow', 'Slow', 'Steady', 'Fast']

/**
 * { type: 'nutrientsim', promptId, title, intro, effects: { compost, worms, water }, note }
 * Score = compost + worms + moist water (0 to 3). Simple on purpose.
 */
export function NutrientSim({ block, where }) {
  const reduced = useReducedMotion()
  const [compost, setCompost] = useState(false)
  const [worms, setWorms] = useState(true)
  const [water, setWater] = useState(false)
  const { status, setStatus, save, note } = useLabSave(where)
  const score = (compost ? 1 : 0) + (worms ? 1 : 0) + (water ? 1 : 0)
  const dur = [7, 4.6, 3, 1.7][score]
  const count = [2, 4, 6, 9][score]
  const touched = () => status === 'saved' && setStatus(null)
  const toggles = [
    { key: 'compost', label: 'Add compost', on: compost, set: setCompost, why: block.effects.compost },
    { key: 'worms', label: worms ? 'Remove the worms' : 'Bring the worms back', on: !worms, set: (v) => setWorms(!v), why: block.effects.worms },
    { key: 'water', label: 'Add water', on: water, set: setWater, why: block.effects.water },
  ]
  return (
    <section className={`${CARD} my-8 p-5`}>
      <p className={H}>{block.title}</p>
      {block.intro && <p className={`${BODY} mt-1`}>{block.intro}</p>}

      <svg viewBox="0 0 400 150" className="mt-4 w-full rounded border border-white/15" role="img" aria-label={`Nutrients moving from leaf litter to a plant root. Speed: ${SPEEDS[score]}`}>
        <defs>
          <linearGradient id="ns-soil" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={water ? '#3f2e20' : '#6b5238'} />
            <stop offset="1" stopColor={water ? '#573f2c' : '#8a6c4b'} />
          </linearGradient>
          <path id="ns-path" d="M62 72 Q200 20 338 72" fill="none" />
        </defs>
        <rect width="400" height="150" fill="url(#ns-soil)" />
        {compost && <ellipse cx="62" cy="84" rx="40" ry="12" fill="#2a1d12" />}
        <ellipse cx="62" cy="80" rx="30" ry="9" fill="#7a5a2e" />
        <text x="62" y="108" textAnchor="middle" fill="#f1e6cf" fontSize="11">
          {compost ? 'Leaf litter and compost' : 'Leaf litter'}
        </text>
        {worms && <path d="M20 128 q6 -7 12 0 t12 0 t12 0" stroke="#d98f86" strokeWidth="5" fill="none" strokeLinecap="round" />}
        {worms && <path d="M110 118 q6 -7 12 0 t12 0 t12 0" stroke="#d98f86" strokeWidth="5" fill="none" strokeLinecap="round" />}
        {water && [90, 160, 230, 300, 360].map((x, i) => <line key={i} x1={x} y1="6" x2={x - 3} y2="26" stroke="#9fd0f0" strokeWidth="1.6" opacity="0.8" />)}
        <path d="M338 40 v36 M338 76 q-8 18 -16 36 M338 76 q10 18 22 34 M338 76 q0 20 2 38" stroke="#e8d3a8" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M338 40 v-30 M338 24 q-12 -2 -16 -12 M338 20 q12 -2 16 -10" stroke="#6fb04f" strokeWidth="3" fill="none" strokeLinecap="round" />
        <text x="338" y="140" textAnchor="middle" fill="#f1e6cf" fontSize="11">
          Plant root
        </text>
        {!reduced &&
          Array.from({ length: count }, (_, i) => (
            <circle key={`${score}-${i}`} r="3.4" fill="#7fe0a0">
              <animateMotion dur={`${dur}s`} begin={`${(i * dur) / count}s`} repeatCount="indefinite">
                <mpath href="#ns-path" />
              </animateMotion>
            </circle>
          ))}
        {reduced && Array.from({ length: count }, (_, i) => <circle key={i} cx={80 + (i * 240) / count} cy={62 - Math.sin((i / count) * Math.PI) * 28} r="3.4" fill="#7fe0a0" />)}
      </svg>

      <p className="mt-3 font-display text-xl text-[var(--color-paper)]" aria-live="polite">
        Nutrients are moving: <span className="text-[#e0b85a]">{SPEEDS[score].toLowerCase()}</span>
      </p>
      <div className="mt-1 flex gap-1" aria-hidden="true">
        {SPEEDS.map((s, i) => (
          <span key={s} className={`h-2 flex-1 rounded-full ${i <= score ? 'bg-[#e0b85a]' : 'bg-white/15'}`} />
        ))}
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {toggles.map((t) => (
          <button key={t.key} type="button" aria-pressed={t.on} onClick={() => (t.set(!t.on), touched())} className={`rounded-md border p-3 text-left text-sm ${t.on ? PILL_ON : PILL_OFF}`}>
            <span className="block font-semibold text-[var(--color-paper)]">{t.label}</span>
            <span className="mt-1 block text-[var(--color-titanium)]">{t.on ? t.why : 'Tap to try it.'}</span>
          </button>
        ))}
      </div>
      <p className="mt-3 text-xs text-[var(--color-titanium)]">{block.note}</p>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          className={BTN}
          disabled={status === 'saving'}
          onClick={() => save(block.promptId, { lab: block.title, nutrient_sim_choices: { add_compost: compost, worms_present: worms, add_water: water, result: SPEEDS[score] } })}
        >
          {status === 'saving' ? 'Saving' : 'Save my choices'}
        </button>
        {note}
      </div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/* Decomposition bags                                                   */

/**
 * { type: 'decompbags', promptId, title, safety, kitchen: [], garden: [], days: [3, 7, 14], intro }
 * A sealed-bag observation lab (Kitchen or Garden version).
 */
export function DecompBags({ block, where }) {
  const [mode] = useLearnMode()
  const shown = mode || 'simulation'
  const [safe, setSafe] = useState(false)
  const [guess, setGuess] = useState('')
  const [logs, setLogs] = useState({})
  const { status, setStatus, save, note } = useLabSave(where)
  const steps = shown === 'garden' ? block.garden : block.kitchen
  const touched = () => status === 'saved' && setStatus(null)
  return (
    <section className={`${CARD} my-8 p-5`}>
      <p className={H}>{block.title}</p>
      {block.intro && <p className={`${BODY} mt-1`}>{block.intro}</p>}
      <div className="mt-4 rounded-md border border-[#f0a08a]/50 bg-[#f0a08a]/10 p-4">
        <p className="font-semibold text-[var(--color-paper)]">Safety first</p>
        <p className={`${BODY} mt-1 text-[0.95rem]`}>{block.safety}</p>
        <label className="mt-3 flex items-center gap-3 text-[var(--color-paper)]">
          <input type="checkbox" className="h-5 w-5 accent-[#e0b85a]" checked={safe} onChange={(e) => setSafe(e.target.checked)} />I read this and I will follow it.
        </label>
      </div>
      <fieldset disabled={!safe} className={`mt-5 ${safe ? '' : 'opacity-50'}`}>
        <legend className="font-display text-lg text-[var(--color-paper)]">Set it up</legend>
        <div className="mt-2">
          <ModeSwitch only={['kitchen', 'garden']} />
        </div>
        <Steps items={steps} />
        <label className="mt-4 block text-[var(--color-titanium)]">
          {block.guessPrompt}
          <textarea rows={2} value={guess} onChange={(e) => (setGuess(e.target.value), touched())} className={FIELD} />
        </label>
        <div className="mt-4 space-y-3">
          {block.days.map((d) => (
            <label key={d} className="block text-[var(--color-titanium)]">
              <span className="font-semibold text-[var(--color-paper)]">Day {d}.</span> What do you see?
              <textarea rows={2} value={logs[d] || ''} onChange={(e) => (setLogs((v) => ({ ...v, [d]: e.target.value })), touched())} className={FIELD} />
            </label>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            className={BTN}
            disabled={!guess.trim() || status === 'saving'}
            onClick={() =>
              save(block.promptId, { lab: block.title, mode: shown, prediction: guess.trim(), observations: Object.fromEntries(block.days.map((d) => [`day_${d}`, (logs[d] || '').trim()])) })
            }
          >
            {status === 'saving' ? 'Saving' : 'Save my lab'}
          </button>
          {!guess.trim() && <span className="text-xs text-[var(--color-titanium)]">Write a prediction to save.</span>}
          {note}
        </div>
      </fieldset>
    </section>
  )
}
