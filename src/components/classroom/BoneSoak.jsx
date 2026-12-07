import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'

/**
 * "Hands on: the bendy bone" (2026-12-06, Hero: visuals for the vinegar
 * experiment, drawn the same way as the Module 4 lung model). One drawing
 * per step. The last step is a working model: choose how many days the bone
 * has soaked, then bend both bones. The dry bone stays stiff; the vinegar
 * bone bends more the longer it soaked, and its mineral dots fade while its
 * collagen lines stay.
 *
 * Block shape:
 *   { type: 'bonesoak', steps: [4 strings],
 *     labels: { bones, vinegar, dryBone, soakedBone, mineral, wait, days,
 *               bend, letGo, mineralKey, collagenKey },
 *     alts: [4 strings], status: { day0, early, soft } }
 * Every word is in the block, so it stays editable with the rest of the
 * lesson copy.
 *
 * Drawn in code, no images, on the same white panel as the lung model.
 */

const INK = '#1d2433'
const GLASS = '#6b8aa3'
const GLASS_FILL = 'rgba(160, 205, 230, 0.18)'
const VINEGAR = 'rgba(226, 200, 110, 0.38)'
const VINEGAR_EDGE = '#b99a3c'
const BONE = '#f3ead2'
const BONE_SOFT = '#e6d29c'
const BONE_EDGE = '#8c7a52'
const MINERAL = '#6f7b88'
const COLLAGEN = '#c0705a'
const ARROW = '#c9a24b'

// A point and unit normal along a quadratic curve p0 -> c -> p1 at t.
function at(p0, c, p1, t) {
  const u = 1 - t
  const x = u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0]
  const y = u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]
  const dx = 2 * u * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0])
  const dy = 2 * u * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1])
  const len = Math.hypot(dx, dy) || 1
  return { x, y, tx: dx / len, ty: dy / len, nx: -dy / len, ny: dx / len }
}

function mix(a, b, t) {
  const pa = a.match(/\w\w/g).map((h) => parseInt(h, 16))
  const pb = b.match(/\w\w/g).map((h) => parseInt(h, 16))
  return `#${pa.map((v, i) => Math.round(v + (pb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`
}

/**
 * A chicken leg bone from p0 to p1. `bend` pushes the middle sideways (in
 * the direction of the curve's normal). `soft` (0 to 1) fades the mineral
 * dots and tints the bone; `inside` shows the mineral dots and collagen
 * lines.
 */
function Bone({ p0, p1, bend = 0, soft = 0, inside = false, w = 10 }) {
  const mx = (p0[0] + p1[0]) / 2
  const my = (p0[1] + p1[1]) / 2
  const dx = p1[0] - p0[0]
  const dy = p1[1] - p0[1]
  const len = Math.hypot(dx, dy) || 1
  const c = [mx + (-dy / len) * bend * 2, my + (dx / len) * bend * 2]
  const shaft = `M${p0[0]} ${p0[1]} Q${c[0]} ${c[1]} ${p1[0]} ${p1[1]}`
  const s = at(p0, c, p1, 0)
  const e = at(p0, c, p1, 1)
  // The knee end is a little bigger than the ankle end.
  const knobs = [
    { x: s.x - s.tx * 3, y: s.y - s.ty * 3, nx: s.nx, ny: s.ny, r: w * 0.78 },
    { x: e.x + e.tx * 3, y: e.y + e.ty * 3, nx: e.nx, ny: e.ny, r: w * 0.66 },
  ]
  const circles = knobs.flatMap((k) => [
    [k.x + k.nx * k.r * 0.62, k.y + k.ny * k.r * 0.62, k.r],
    [k.x - k.nx * k.r * 0.62, k.y - k.ny * k.r * 0.62, k.r],
  ])
  const fill = mix(BONE, BONE_SOFT, soft)
  const dots = []
  const fibers = [[], []]
  if (inside) {
    for (let i = 1; i < 14; i++) {
      const q = at(p0, c, p1, i / 14)
      const off = (i % 2 ? 1 : -1) * w * 0.17
      dots.push([q.x + q.nx * off, q.y + q.ny * off])
    }
    for (let i = 0; i <= 20; i++) {
      const q = at(p0, c, p1, 0.04 + (i / 20) * 0.92)
      fibers[0].push(`${(q.x + q.nx * w * 0.3).toFixed(1)},${(q.y + q.ny * w * 0.3).toFixed(1)}`)
      fibers[1].push(`${(q.x - q.nx * w * 0.3).toFixed(1)},${(q.y - q.ny * w * 0.3).toFixed(1)}`)
    }
  }
  return (
    <g>
      {/* Outline first, then the fill on top, so the knobs and shaft read as one shape. */}
      <path d={shaft} stroke={BONE_EDGE} strokeWidth={w + 3} fill="none" strokeLinecap="round" />
      {circles.map(([x, y, r], i) => <circle key={`o${i}`} cx={x} cy={y} r={r + 1.5} fill={BONE_EDGE} />)}
      <path d={shaft} stroke={fill} strokeWidth={w} fill="none" strokeLinecap="round" />
      {circles.map(([x, y, r], i) => <circle key={`f${i}`} cx={x} cy={y} r={r} fill={fill} />)}
      {inside && (
        <g>
          {fibers.map((pts, i) => (
            <polyline key={i} points={pts.join(' ')} fill="none" stroke={COLLAGEN} strokeWidth="1" opacity="0.85" />
          ))}
          {dots.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.6" fill={MINERAL} opacity={Math.max(0, 1 - soft * 1.05)} />
          ))}
        </g>
      )}
    </g>
  )
}

// A glass jar with a lid, centered at cx. `liquid` fills it with vinegar.
function Jar({ cx, liquid = true, children }) {
  const l = cx - 44
  const r = cx + 44
  const body = `M${l} 48 L${l} 168 Q${l} 180 ${l + 12} 180 L${r - 12} 180 Q${r} 180 ${r} 168 L${r} 48`
  return (
    <g>
      <path d={`${body} Z`} fill={GLASS_FILL} />
      {liquid && (
        <g>
          <path d={`M${l} 70 L${l} 168 Q${l} 180 ${l + 12} 180 L${r - 12} 180 Q${r} 180 ${r} 168 L${r} 70 Z`} fill={VINEGAR} />
          <line x1={l} y1="70" x2={r} y2="70" stroke={VINEGAR_EDGE} strokeWidth="1.5" />
        </g>
      )}
      {children}
      <path d={body} fill="none" stroke={GLASS} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x={l - 3} y="36" width={r - l + 6} height="12" rx="3" fill="#8e98a6" stroke="#5c6573" strokeWidth="2" />
    </g>
  )
}

function Label({ x, y, to, children, anchor = 'start' }) {
  return (
    <g>
      {to && <line x1={to[0]} y1={to[1]} x2={anchor === 'end' ? x + 3 : x - 3} y2={y - 3.5} stroke={INK} strokeWidth="1" />}
      <text x={x} y={y} fontSize="10.5" fontWeight="600" fill={INK} textAnchor={anchor} fontFamily="inherit">
        {children}
      </text>
    </g>
  )
}

function Arrow({ id, d, color = INK }) {
  return (
    <g>
      <path d={d} stroke={color} strokeWidth="2" fill="none" markerEnd={`url(#${id})`} />
      <defs>
        <marker id={id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill={color} />
        </marker>
      </defs>
    </g>
  )
}

function Panel({ alt, children, viewBox = '0 0 240 200' }) {
  return (
    <div className="rounded-sm bg-white p-2">
      <svg viewBox={viewBox} role="img" aria-label={alt} className="block h-auto w-full">
        {children}
      </svg>
    </div>
  )
}

function Step1({ alt, labels }) {
  // Two bones, with arrows showing a gentle try at bending each one.
  return (
    <Panel alt={alt}>
      {[70, 140].map((y, i) => (
        <g key={y}>
          <Bone p0={[52, y]} p1={[188, y]} />
          <Arrow id={`bs1-l${i}`} d={`M52 ${y - 30} L52 ${y - 16}`} />
          <Arrow id={`bs1-r${i}`} d={`M188 ${y - 30} L188 ${y - 16}`} />
          <Arrow id={`bs1-m${i}`} d={`M120 ${y + 30} L120 ${y + 16}`} />
        </g>
      ))}
      <Label x={120} y={196} anchor="middle">{labels.bones}</Label>
    </Panel>
  )
}

function Step2({ alt, labels }) {
  // One bone under vinegar in a closed jar; the other bone dry beside it.
  return (
    <Panel alt={alt}>
      <line x1="10" y1="182" x2="232" y2="182" stroke="#c9ced6" strokeWidth="2" />
      <Jar cx={82}>
        <Bone p0={[52, 160]} p1={[110, 110]} w={9} />
      </Jar>
      <Bone p0={[154, 172]} p1={[226, 172]} w={9} />
      <Label x={190} y={150} anchor="middle">{labels.dryBone}</Label>
      <Label x={152} y={98} to={[124, 86]}>{labels.vinegar}</Label>
    </Panel>
  )
}

function Step3({ alt, labels }) {
  // The jar after some days: mineral specks leaving the bone, and a week of
  // crossed-off days.
  const specks = [
    [62, 128], [74, 112], [92, 100], [104, 122], [58, 104], [96, 146], [80, 90], [112, 92], [70, 150], [108, 140],
  ]
  return (
    <Panel alt={alt}>
      <line x1="10" y1="182" x2="232" y2="182" stroke="#c9ced6" strokeWidth="2" />
      <Jar cx={82}>
        <Bone p0={[52, 160]} p1={[110, 110]} w={9} soft={0.5} />
        {specks.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="1.6" fill={MINERAL} opacity="0.7" />
        ))}
      </Jar>
      <Label x={134} y={166} to={[106, 134]} anchor="start">
        {labels.mineral}
      </Label>
      {/* A small calendar with seven crossed-off days */}
      <g>
        <rect x="150" y="44" width="78" height="78" rx="4" fill="#fff" stroke="#5c6573" strokeWidth="2" />
        <rect x="150" y="44" width="78" height="16" rx="4" fill={ARROW} />
        {Array.from({ length: 7 }, (_, i) => {
          const x = 156 + (i % 4) * 17.5
          const y = 66 + Math.floor(i / 4) * 24
          return (
            <g key={i}>
              <rect x={x} y={y} width="13" height="18" rx="1.5" fill="none" stroke="#9aa3ad" strokeWidth="1.2" />
              <path d={`M${x + 2} ${y + 3} L${x + 11} ${y + 15} M${x + 11} ${y + 3} L${x + 2} ${y + 15}`} stroke="#b3342b" strokeWidth="1.5" />
            </g>
          )
        })}
      </g>
      <Label x={189} y={138} anchor="middle">{labels.wait}</Label>
    </Panel>
  )
}

// How bendy the vinegar bone is after d days (0 = stiff, 1 = like rubber).
const SOFTNESS = [0, 0.05, 0.12, 0.6, 0.8, 0.95, 1, 1]

function WorkingModel({ alt, labels, status }) {
  const reduced = usePrefersReducedMotion()
  const [days, setDays] = useState(5)
  const [bent, setBent] = useState(0) // 0 = resting, 1 = fully pushed
  const [tried, setTried] = useState(false)
  const raf = useRef(0)
  const now = useRef(0)

  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  function go(target) {
    cancelAnimationFrame(raf.current)
    if (reduced) {
      now.current = target
      return setBent(target)
    }
    const from = now.current
    const start = performance.now()
    const dur = 900
    const tick = (time) => {
      const t = Math.min(1, (time - start) / dur)
      const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
      now.current = from + (target - from) * e
      setBent(now.current)
      if (t < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  const soft = SOFTNESS[days]
  const sag = bent * (1 + soft * 36)
  const pushing = bent > 0.5
  const message = days === 0 ? status.day0 : days < 3 ? status.early : status.soft

  return (
    <div>
      <Panel alt={alt} viewBox="0 0 240 210">
        <Label x={30} y={28}>{labels.dryBone}</Label>
        <Bone p0={[40, 52]} p1={[200, 52]} bend={bent * 1.2} inside w={13} />
        <Label x={30} y={100}>{labels.soakedBone}</Label>
        <Bone p0={[40 + sag * 0.35, 124]} p1={[200 - sag * 0.35, 124]} bend={sag} soft={soft} inside w={13} />
        {/* Key */}
        <circle cx="34" cy="198" r="2.4" fill={MINERAL} />
        <text x="41" y="201.5" fontSize="10" fill={INK} fontFamily="inherit">{labels.mineralKey}</text>
        <line x1="126" y1="198" x2="140" y2="198" stroke={COLLAGEN} strokeWidth="1.5" />
        <text x="145" y="201.5" fontSize="10" fill={INK} fontFamily="inherit">{labels.collagenKey}</text>
      </Panel>
      <label className="mt-3 block text-sm text-[var(--color-titanium)]">
        <span className="mb-1 block">
          {labels.days}: <span className="font-semibold text-[var(--color-paper)]">{days}</span>
        </span>
        <input
          type="range"
          min="0"
          max="7"
          step="1"
          value={days}
          onChange={(e) => {
            setDays(Number(e.target.value))
            setTried(false)
            go(0)
          }}
          className="w-full accent-[var(--color-gold)]"
        />
      </label>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            if (pushing) return go(0)
            setTried(true)
            go(1)
          }}
          aria-pressed={pushing}
          className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
        >
          {pushing ? labels.letGo : labels.bend}
        </button>
      </div>
      <p className="mt-3 min-h-[3rem] text-sm leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
        {tried ? message : ''}
      </p>
    </div>
  )
}

export default function BoneSoak({ block, Inline }) {
  const { steps, labels, alts, status } = block
  const figures = [Step1, Step2, Step3]
  return (
    <ol className="grid gap-5 sm:grid-cols-2">
      {steps.map((text, i) => {
        const Fig = figures[i]
        const last = i === steps.length - 1
        return (
          <li key={i}>
            {last ? <WorkingModel alt={alts[i]} labels={labels} status={status} /> : <Fig alt={alts[i]} labels={labels} />}
            <p className="mt-3 flex gap-3 text-base leading-relaxed text-[var(--color-titanium)]">
              <span className="w-5 shrink-0 font-semibold text-[var(--color-gold)]">{i + 1}.</span>
              <span>
                <Inline text={text} />
              </span>
            </p>
          </li>
        )
      })}
    </ol>
  )
}
