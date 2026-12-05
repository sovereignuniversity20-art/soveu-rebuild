import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { usePrefersReducedMotion } from '../classroom/MediaBlocks'
import { Acacia, BUILDINGS, Baobab, Lamp, PAL, Scholar } from './CampusBuildings'
import { U, circle, ellipseRadii, iso, pts, roundedSquare, spts, toPercent } from './campusGeometry'
import { SANKOFA_D, SANKOFA_H, SANKOFA_W } from './sankofaPath'

/**
 * SoveU Campus as a map (2026-12-05 draft, Hero: "maybe this page should be
 * redesigned like a campus map ... keep it ancestral and academic with the
 * cosmic backdrop"). The campus is one plot of earth floating in the site's
 * starfield, its soil showing in layers along the edge, circled by a thin
 * gold orbit (the same orbit motif as the home page). A ring walk and four
 * paths meet at a round plaza with the Sankofa bird set into the floor.
 *
 * Every shape is drawn in code from grid coordinates (see
 * campusGeometry.js), so nothing here is a generated image.
 *
 * The drawing itself is decorative for screen readers; the building names
 * (on wide screens) and the list under the map (on phones) are the links.
 */
const VB = { x: -660, y: -130, w: 1320, h: 900 }
const CENTER = [12, 12]
const PATHS = {
  classroom: [CENTER, [9.4, 7.1]],
  library: [CENTER, [18, 9.7]],
  bookstore: [CENTER, [8.8, 17.6]],
  arcade: [CENTER, [14.2, 17.4], [16.6, 20.9], [19.2, 20.1]],
}
const TREES = [
  { kind: 'baobab', x: 14.6, y: 9.6, s: 1.15 },
  { kind: 'baobab', x: 9.6, y: 21.6, s: 0.8 },
  { kind: 'acacia', x: 2.4, y: 11.5, s: 1 },
  { kind: 'acacia', x: 11.2, y: 2.3, s: 1 },
  { kind: 'acacia', x: 21.8, y: 2.9, s: 0.9 },
  { kind: 'acacia', x: 2.6, y: 21.2, s: 0.9 },
  { kind: 'acacia', x: 22.2, y: 9.4, s: 0.85 },
  { kind: 'acacia', x: 13.4, y: 21.9, s: 0.8 },
  { kind: 'acacia', x: 21.9, y: 21.7, s: 0.75 },
  { kind: 'acacia', x: 10.6, y: 4.0, s: 0.8 },
]
const LAMPS = [
  ...circle(12, 12, 3.75, 0, 8).map(([x, y]) => [x, y]),
  [10.6, 9.4],
  [16.2, 10.6],
  [10.2, 15.2],
  [15.2, 19.1],
]
const SCHOLARS = [
  [11.1, 9.2, '#b84a2a'],
  [15.4, 10.9, '#2f4f8a'],
  [10.0, 15.6, '#c9a24b'],
  [14.9, 18.2, '#6b8a3a'],
  [17.1, 20.6, '#8a3a6b'],
  [6.0, 11.1, '#2f4f8a'],
  [18.6, 13.2, '#b84a2a'],
  [12.9, 14.6, '#d8cfbf'],
]

function Ground() {
  const outline = roundedSquare(0.6, 23.4, 3.6)
  const depth = 2.6
  const layers = []
  for (let d = depth; d >= 0; d -= 0.1) {
    const f = d / depth
    const fill = f < 0.12 ? '#3d2b1c' : f < 0.45 ? '#6b3b20' : f < 0.8 ? '#4c4239' : '#251d18'
    layers.push(<polygon key={d.toFixed(2)} points={pts(outline.map(([x, y]) => [x, y, -d]))} fill={fill} />)
  }
  return (
    <g>
      {layers}
      <polygon points={pts(outline)} fill="#2b2219" stroke={PAL.gold} strokeOpacity="0.35" strokeWidth="1.5" />
    </g>
  )
}

function Orbit({ half }) {
  const [cx0, cy0] = iso(12, 12, -1.2)
  const cx = cx0
  const cy = cy0 + 150
  const rx = 640
  const ry = 160
  // Back half (upper arc) is drawn behind the campus, the front half over it.
  const d =
    half === 'back'
      ? `M${cx - rx},${cy} A${rx},${ry} 0 0 1 ${cx + rx},${cy}`
      : `M${cx + rx},${cy} A${rx},${ry} 0 0 1 ${cx - rx},${cy}`
  return (
    <g transform={`rotate(-7 ${cx} ${cy})`}>
      <path d={d} fill="none" stroke={PAL.gold} strokeOpacity={half === 'back' ? 0.28 : 0.45} strokeWidth="1.2" />
      {half === 'front' && <circle cx={cx + rx * Math.cos(2.2)} cy={cy + ry * Math.sin(2.2)} r="5" fill={PAL.gold} />}
    </g>
  )
}

function Grounds() {
  const [ringRx, ringRy] = ellipseRadii(7.4)
  const [plazaRx, plazaRy] = ellipseRadii(3.4)
  const [cx, cy] = iso(...CENTER)
  // The Sankofa bird laid flat in the plaza floor: ground-plane foreshortening
  // is a straight vertical squash, so a scale is enough.
  const k = 4.1 / SANKOFA_H
  const sx = k * Math.SQRT2 * Math.cos(Math.PI / 6) * U
  const sy = k * Math.SQRT2 * 0.5 * U
  return (
    <g>
      {/* lawns */}
      {[
        [8.4, 8.4],
        [15.6, 8.4],
        [8.4, 15.6],
        [15.6, 15.6],
      ].map(([x, y]) => (
        <polygon key={`${x}${y}`} points={pts(circle(x, y, 2.3, 0, 24))} fill="#29321f" opacity="0.9" />
      ))}
      {/* a teaching garden: soil and crop rows */}
      <polygon points={pts([[20.2, 11], [22.7, 11], [22.7, 14.6], [20.2, 14.6]])} fill="#3a2614" />
      {[11.4, 12.0, 12.6, 13.2, 13.8, 14.3].map((y) => (
        <polyline key={y} points={pts([[20.45, y], [22.45, y]])} stroke="#5d7a37" strokeWidth="3" strokeLinecap="round" />
      ))}
      {/* ring walk and paths */}
      <ellipse cx={cx} cy={cy} rx={ringRx} ry={ringRy} fill="none" stroke="#6d5435" strokeWidth="14" />
      <ellipse cx={cx} cy={cy} rx={ringRx} ry={ringRy} fill="none" stroke={PAL.gold} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 9" />
      {Object.entries(PATHS).map(([key, line]) => (
        <g key={key}>
          <polyline points={pts(line)} fill="none" stroke="#6d5435" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={pts(line)} fill="none" stroke={PAL.gold} strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2 9" />
        </g>
      ))}
      {/* the plaza, with Sankofa in the floor */}
      <ellipse cx={cx} cy={cy} rx={plazaRx} ry={plazaRy} fill="#7a603e" />
      <ellipse cx={cx} cy={cy} rx={plazaRx * 0.9} ry={plazaRy * 0.9} fill="none" stroke={PAL.gold} strokeOpacity="0.6" strokeWidth="1.5" />
      <g transform={`translate(${cx - (SANKOFA_W / 2) * sx} ${cy - (SANKOFA_H / 2) * sy}) scale(${sx} ${sy})`}>
        <path d={SANKOFA_D} fill={PAL.gold} opacity="0.75" />
      </g>
    </g>
  )
}

function useVideoProps() {
  const reduced = usePrefersReducedMotion()
  return reduced
    ? { preload: 'metadata', muted: true, playsInline: true }
    : { autoPlay: true, loop: true, muted: true, playsInline: true, preload: 'metadata' }
}

export default function CampusMap({ tiles }) {
  const navigate = useNavigate()
  const [hot, setHot] = useState(null)
  const videoProps = useVideoProps()
  const byKey = Object.fromEntries(tiles.map((t) => [t.key, t]))

  // Everything that stands up, drawn back to front.
  const standing = [
    ...Object.entries(BUILDINGS).map(([key, b]) => ({ key, depth: b.depth, building: b })),
    ...TREES.map((t, i) => ({ key: `tree${i}`, depth: t.x + t.y, tree: t })),
    ...LAMPS.map(([x, y], i) => ({ key: `lamp${i}`, depth: x + y, lamp: [x, y] })),
    ...SCHOLARS.map(([x, y, tone], i) => ({ key: `s${i}`, depth: x + y, scholar: [x, y, tone] })),
  ].sort((a, b) => a.depth - b.depth)

  return (
    <div>
      <div className="relative mx-auto w-full max-w-5xl">
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="block h-auto w-full" aria-hidden="true">
          <defs>
            <radialGradient id="lamp-glow">
              <stop offset="0" stopColor={PAL.glow} stopOpacity="0.55" />
              <stop offset="1" stopColor={PAL.glow} stopOpacity="0" />
            </radialGradient>
            <radialGradient id="island-glow">
              <stop offset="0" stopColor={PAL.gold} stopOpacity="0.16" />
              <stop offset="1" stopColor={PAL.gold} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={iso(12, 12)[0]} cy={iso(12, 12)[1] + 40} rx="640" ry="330" fill="url(#island-glow)" />
          <Orbit half="back" />
          <Ground />
          <Grounds />
          {standing.map((item) => {
            if (item.building) {
              const tile = byKey[item.key]
              const open = tile && !tile.comingSoon
              const Draw = item.building.Draw
              return (
                <g
                  key={item.key}
                  onMouseEnter={() => setHot(item.key)}
                  onMouseLeave={() => setHot(null)}
                  onClick={open ? () => navigate(tile.to) : undefined}
                  className={`transition-[filter,opacity] duration-300 ${open ? 'cursor-pointer' : ''}`}
                  // Coming-soon buildings are dimmed with a filter, not
                  // transparency, so the paths underneath never show through.
                  style={{
                    filter: [open ? '' : 'saturate(0.6) brightness(0.78)', hot === item.key ? 'drop-shadow(0 0 10px rgba(201,162,75,0.75))' : '']
                      .filter(Boolean)
                      .join(' ') || undefined,
                  }}
                >
                  <Draw lit={open} />
                </g>
              )
            }
            if (item.tree) return item.tree.kind === 'baobab' ? <Baobab key={item.key} {...item.tree} /> : <Acacia key={item.key} {...item.tree} />
            if (item.lamp) return <Lamp key={item.key} x={item.lamp[0]} y={item.lamp[1]} />
            return <Scholar key={item.key} x={item.scholar[0]} y={item.scholar[1]} tone={item.scholar[2]} />
          })}
          <Orbit half="front" />
          {/* leader lines from each label down to its building */}
          {Object.entries(BUILDINGS).map(([key, b]) => {
            const [ax, ay] = iso(...b.anchor)
            const dir = b.below ? 1 : -1
            return <line key={key} x1={ax} y1={ay + dir * 4} x2={ax} y2={ay + dir * 40} stroke={PAL.gold} strokeOpacity={hot === key ? 0.9 : 0.45} strokeWidth="1.2" />
          })}
        </svg>

        {/* Building names, pinned above each building. Links on wide screens. */}
        {Object.entries(BUILDINGS).map(([key, b]) => {
          const tile = byKey[key]
          if (!tile) return null
          const [ax, ay] = iso(...b.anchor)
          const pos = toPercent([ax, ay + (b.below ? 40 : -40)], VB)
          const inner = (
            <>
              <span className="relative hidden h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[var(--color-gold)]/50 md:block">
                <video src={tile.video} {...videoProps} tabIndex={-1} aria-hidden="true" className="h-full w-full object-cover" />
              </span>
              <span className="flex flex-col items-start leading-none">
                <span className="font-impact text-[10px] uppercase tracking-wide text-[var(--color-paper)] sm:text-sm md:text-lg">{tile.label}</span>
                {tile.comingSoon && (
                  <span className="mt-1 hidden text-[9px] uppercase tracking-[0.2em] text-[var(--color-gold)]/80 md:block">Coming soon</span>
                )}
              </span>
            </>
          )
          const box =
            `absolute flex -translate-x-1/2 ${b.below ? '' : '-translate-y-full'} items-center gap-2 whitespace-nowrap rounded-full border bg-[var(--color-onyx)]/80 px-2 py-1 backdrop-blur-sm md:gap-3 md:py-1.5 md:pl-1.5 md:pr-4`
          const tone = hot === key ? 'border-[var(--color-gold)]' : 'border-[var(--color-gold)]/35'
          return tile.comingSoon || !tile.to ? (
            <div key={key} className={`${box} ${tone} opacity-80`} style={pos} onMouseEnter={() => setHot(key)} onMouseLeave={() => setHot(null)}>
              {inner}
            </div>
          ) : (
            <Link
              key={key}
              to={tile.to}
              className={`${box} ${tone} hover:border-[var(--color-gold)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]`}
              style={pos}
              onMouseEnter={() => setHot(key)}
              onMouseLeave={() => setHot(null)}
              onFocus={() => setHot(key)}
              onBlur={() => setHot(null)}
              tabIndex={-1}
              aria-hidden="true"
            >
              {inner}
            </Link>
          )
        })}
      </div>

      {/* The destinations as a list: the keyboard and screen-reader route on
          every screen, and the easy tap targets on phones. */}
      <ul className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-2">
        {tiles.map((tile) => {
          const row = (
            <>
              <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[var(--color-gold)]/40">
                <video src={tile.video} {...videoProps} tabIndex={-1} aria-hidden="true" className="h-full w-full object-cover" />
              </span>
              <span>
                <span className="block font-impact text-lg uppercase tracking-wide text-[var(--color-paper)]">{tile.label}</span>
                <span className="block text-sm text-[var(--color-titanium)]">{tile.description}</span>
              </span>
            </>
          )
          const base = 'flex items-center gap-4 rounded-sm border bg-[var(--color-onyx)]/90 p-3'
          return (
            <li key={tile.key} onMouseEnter={() => setHot(tile.key)} onMouseLeave={() => setHot(null)}>
              {tile.comingSoon || !tile.to ? (
                <div className={`${base} border-[var(--color-titanium)]/15 opacity-70`}>{row}</div>
              ) : (
                <Link to={tile.to} className={`${base} border-[var(--color-gold)]/35 hover:border-[var(--color-gold)]/80`} onFocus={() => setHot(tile.key)} onBlur={() => setHot(null)}>
                  {row}
                </Link>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}

export { spts }
