import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'

import { usePrefersReducedMotion } from '../classroom/MediaBlocks'
import { useBlackFade } from '../../lib/BlackFadeContext'
import DesignInspiration from './DesignInspiration'
import { Acacia, BUILDINGS, Baobab, BulletinBoard, Lamp, PAL, Scholar } from './CampusBuildings'
import BulletinPanel from './BulletinPanel'
import { U, circle, ellipseRadii, iso, pts, roundedSquare, spts, toPercent } from './campusGeometry'

/**
 * SoveU Campus as a map (2026-12-05 draft, Hero: "maybe this page should be
 * redesigned like a campus map ... keep it ancestral and academic with the
 * cosmic backdrop"). The campus is one plot of earth floating in the site's
 * starfield, its soil showing in layers along the edge, circled by a thin
 * gold orbit (the same orbit motif as the home page). A ring walk and four
 * paths meet at a round plaza with the SoveU seal set into the floor.
 *
 * The ground, paths, trees and plinths are drawn in code from grid
 * coordinates (see campusGeometry.js); the buildings are models made from
 * real photographs (see CampusBuildings.jsx). Nothing here is a generated
 * image.
 *
 * The drawing itself is decorative for screen readers; the building names
 * (on wide screens) and the list under the map (on phones) are the links.
 */
const VB = { x: -660, y: -130, w: 1320, h: 900 }

/**
 * Each building's doorway, walked through when a scholar enters it from the
 * campus (2026-12-11, campus parallax step 2). Hero's art from the layer
 * template; the Djenné doorway was regraded from dusk to night to match.
 * fx, fy: the center of the lit opening the view glides into.
 */
const DOORS = {
  classroom: { src: '/media/campus/doors/classroom.webp', fx: 0.508, fy: 0.67 },
  library: { src: '/media/campus/doors/library.webp', fx: 0.503, fy: 0.6 },
  bookstore: { src: '/media/campus/doors/bookstore.webp', fx: 0.516, fy: 0.62 },
  arcade: { src: '/media/campus/doors/arcade.webp', fx: 0.505, fy: 0.72 },
  // The Museum has no front-door art yet, so the walk-in uses the hallway photo (2026-12-17).
  museum: { src: '/media/museum/hall/corridor-b.webp', fx: 0.5, fy: 0.6 },
}
const CENTER = [12, 12]
// The bulletin board stands at the plaza's edge, facing the walk (2026-12-12).
const BOARD = [15.9, 13.7]
const PATHS = {
  classroom: [CENTER, [9.4, 7.1]],
  library: [CENTER, [18, 9.7]],
  bookstore: [CENTER, [8.8, 17.6]],
  museum: [CENTER, [6.4, 11.8]],
  arcade: [CENTER, [14.2, 17.4], [16.6, 20.9], [19.2, 20.1]],
}
const TREES = [
  { kind: 'baobab', x: 14.6, y: 9.6, s: 1.15 },
  { kind: 'baobab', x: 9.6, y: 21.6, s: 0.8 },
  { kind: 'acacia', x: 11.2, y: 2.3, s: 1 },
  { kind: 'acacia', x: 21.8, y: 2.9, s: 0.9 },
  { kind: 'acacia', x: 2.6, y: 21.2, s: 0.9 },
  { kind: 'acacia', x: 22.2, y: 9.4, s: 0.85 },
  { kind: 'acacia', x: 13.4, y: 21.9, s: 0.8 },
  { kind: 'acacia', x: 21.9, y: 21.7, s: 0.75 },
  { kind: 'acacia', x: 10.6, y: 4.0, s: 0.8 },
]
const LAMPS = [...circle(12, 12, 3.75, 0, 8).map(([x, y]) => [x, y]), [10.6, 9.4], [16.2, 10.6], [10.2, 15.2], [15.2, 19.1]]
const SCHOLARS = [
  [11.1, 9.2, '#8c5a3c'],
  [15.4, 10.9, '#4b5670'],
  [10.0, 15.6, '#a08a5c'],
  [14.9, 18.2, '#5d6a4a'],
  [17.1, 20.6, '#6e4a5a'],
  [6.0, 11.1, '#4b5670'],
  [18.6, 13.2, '#8c5a3c'],
  [12.9, 14.6, '#b8ad98'],
]

function Ground() {
  const outline = roundedSquare(0.6, 23.4, 3.6)
  const depth = 2.6
  const layers = []
  for (let d = depth; d >= 0; d -= 0.1) {
    const f = d / depth
    const fill = f < 0.12 ? '#33271c' : f < 0.45 ? '#5a3826' : f < 0.8 ? '#433b33' : '#211b17'
    layers.push(<polygon key={d.toFixed(2)} points={pts(outline.map(([x, y]) => [x, y, -d]))} fill={fill} />)
  }
  return (
    <g>
      {layers}
      <polygon points={pts(outline)} fill="#26221b" filter="url(#grain)" stroke={PAL.gold} strokeOpacity="0.28" strokeWidth="1.2" />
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
  const d = half === 'back' ? `M${cx - rx},${cy} A${rx},${ry} 0 0 1 ${cx + rx},${cy}` : `M${cx + rx},${cy} A${rx},${ry} 0 0 1 ${cx - rx},${cy}`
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
  // The logo laid flat in the plaza floor: ground-plane foreshortening is a
  // straight vertical squash (tan 30°), so plain width and height are enough.
  const LOGO_W = plazaRx * 1.32
  const LOGO_H = LOGO_W * (324 / 580) * Math.tan(Math.PI / 6)
  return (
    <g>
      {/* lawns */}
      {[
        [8.4, 8.4],
        [15.6, 8.4],
        [8.4, 15.6],
        [15.6, 15.6],
      ].map(([x, y]) => (
        <polygon key={`${x}${y}`} points={pts(circle(x, y, 2.3, 0, 24))} fill="#232a1d" opacity="0.95" filter="url(#grain)" />
      ))}
      {/* a teaching garden: soil and crop rows */}
      <polygon
        points={pts([
          [20.2, 11],
          [22.7, 11],
          [22.7, 14.6],
          [20.2, 14.6],
        ])}
        fill="#2e2116"
        filter="url(#grain)"
      />
      {[11.4, 12.0, 12.6, 13.2, 13.8, 14.3].map((y) => (
        <polyline
          key={y}
          points={pts([
            [20.45, y],
            [22.45, y],
          ])}
          stroke="#4a6230"
          strokeWidth="3"
          strokeLinecap="round"
        />
      ))}
      {/* ring walk and paths */}
      <ellipse cx={cx} cy={cy} rx={ringRx} ry={ringRy} fill="none" stroke="#5a4f40" strokeWidth="14" />
      <ellipse cx={cx} cy={cy} rx={ringRx} ry={ringRy} fill="none" stroke={PAL.gold} strokeOpacity="0.22" strokeWidth="1" strokeDasharray="2 9" />
      {Object.entries(PATHS).map(([key, line]) => (
        <g key={key}>
          <polyline points={pts(line)} fill="none" stroke="#5a4f40" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" />
          <polyline points={pts(line)} fill="none" stroke={PAL.gold} strokeOpacity="0.25" strokeWidth="1" strokeDasharray="2 9" />
        </g>
      ))}
      {/* the plaza, with the SoveU seal set into the floor */}
      <ellipse cx={cx} cy={cy} rx={plazaRx} ry={plazaRy} fill="#6e604c" filter="url(#grain)" />
      <ellipse cx={cx} cy={cy} rx={plazaRx * 0.9} ry={plazaRy * 0.9} fill="none" stroke={PAL.gold} strokeOpacity="0.6" strokeWidth="1.5" />
      <ellipse cx={cx} cy={cy} rx={plazaRx * 0.82} ry={plazaRy * 0.82} fill="#c9b994" filter="url(#grain)" />
      <ellipse cx={cx} cy={cy} rx={plazaRx * 0.82} ry={plazaRy * 0.82} fill="none" stroke="#3a3127" strokeOpacity="0.5" strokeWidth="2" />
      <image href="/media/campus/buildings/soveu-logo.webp" x={cx - LOGO_W / 2} y={cy - LOGO_H / 2} width={LOGO_W} height={LOGO_H} preserveAspectRatio="none" opacity="0.95" />
    </g>
  )
}

/** Soft shadows cast by the moon (upper left) onto the ground. */
function Shadows() {
  const foot = [
    [
      [3.1, 5.4],
      [8.7, 5.4],
      [8.7, 8.8],
      [3.1, 8.8],
    ],
    [
      [15.0, 4.2],
      [21.0, 4.2],
      [21.0, 9.7],
      [15.0, 9.7],
    ],
    [
      [2.0, 15.2],
      [8.8, 15.2],
      [8.8, 21.6],
      [2.0, 21.6],
    ],
  ]
  const shift = ([x, y]) => [x + 1.1, y + 0.35]
  return (
    <g filter="url(#soft-shadow)" opacity="0.6">
      {foot.map((f, i) => (
        <g key={i} fill="#000">
          {/* the footprint and the same footprint pushed away from the
              moon; the blur joins them into one soft shadow */}
          <polygon points={pts(f)} />
          <polygon points={pts(f.map(shift))} />
          <polygon points={pts([f[0], shift(f[0]), shift(f[2]), f[2]])} />
        </g>
      ))}
      <polygon points={pts(circle(19.0, 18.4, 2.3, 0, 32))} fill="#000" />
      <polygon points={pts(circle(15.3, 10.0, 1.2, 0, 24))} fill="#000" />
    </g>
  )
}

/**
 * Gold-lit clouds around the floating campus (2026-12-11 parallax, step 1),
 * the same cloud bank you drop through at the Arrival gate. Back clouds sit
 * behind the island and rise more slowly than the page; the front cloud
 * passes over the island's lower edge and rises faster, so the campus reads
 * as floating in deep sky. Each drifts sideways very slowly. On the campus
 * page they move with scrolling (data-parallax, see Hub.jsx); in the
 * Arrival scene the whole campus moves as one. Decorative.
 */
const CLOUDS = {
  back: [
    { left: '-14%', bottom: '2%', width: '62%', opacity: 0.42, py: 5, drift: 52, flip: false },
    { left: '52%', bottom: '10%', width: '58%', opacity: 0.32, py: 3, drift: 64, flip: true },
  ],
  front: [{ left: '46%', bottom: '-9%', width: '64%', opacity: 0.62, py: -16, drift: 44, flip: true }],
}

function Clouds({ layer, still }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {CLOUDS[layer].map((c, i) => (
        <div key={i} className="absolute" style={{ left: c.left, bottom: c.bottom, width: c.width }} data-parallax="campus" data-py={c.py}>
          <div style={{ animation: still ? undefined : `campus-cloud-drift ${c.drift}s ease-in-out ${-i * 9}s infinite alternate` }}>
            <img src="/media/arrival/cloud-bank-alpha.webp" alt="" decoding="async" className="block h-auto w-full" style={{ opacity: c.opacity, transform: c.flip ? 'scaleX(-1)' : undefined }} />
          </div>
        </div>
      ))}
    </div>
  )
}

function useVideoProps() {
  const reduced = usePrefersReducedMotion()
  return reduced ? { preload: 'metadata', muted: true, playsInline: true } : { autoPlay: true, loop: true, muted: true, playsInline: true, preload: 'metadata' }
}

export default function CampusMap({ tiles, bare = false }) {
  const navigate = useNavigate()
  const { fadeThrough, thresholdThrough } = useBlackFade()
  // Entering a building walks through its doorway (2026-12-11), or eases to
  // black where a building has no doorway art yet (2026-12-05).
  const enter = (to, key) => {
    const go = () => navigate(to)
    if (DOORS[key]) thresholdThrough({ key, ...DOORS[key] }, go)
    else fadeThrough(go)
  }
  const enterLink = (to, key) => (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
    e.preventDefault()
    enter(to, key)
  }
  // Load the open buildings' doorways in the background, so the walk-through
  // starts the moment a building is tapped.
  useEffect(() => {
    const open = tiles.filter((t) => !t.comingSoon && t.to && DOORS[t.key])
    const t = setTimeout(() => open.forEach((tile) => (new Image().src = DOORS[tile.key].src)), 1200)
    return () => clearTimeout(t)
  }, [tiles])
  const [hot, setHot] = useState(null)
  const [board, setBoard] = useState(false)
  const closeBoard = useCallback(() => setBoard(false), [])
  const still = usePrefersReducedMotion()
  const videoProps = useVideoProps()
  const byKey = Object.fromEntries(tiles.map((t) => [t.key, t]))

  // Everything that stands up, drawn back to front.
  const standing = [
    ...Object.entries(BUILDINGS).map(([key, b]) => ({ key, depth: b.depth, building: b })),
    ...TREES.map((t, i) => ({ key: `tree${i}`, depth: t.x + t.y, tree: t })),
    ...LAMPS.map(([x, y], i) => ({ key: `lamp${i}`, depth: x + y, lamp: [x, y] })),
    ...SCHOLARS.map(([x, y, tone], i) => ({ key: `s${i}`, depth: x + y, scholar: [x, y, tone] })),
    { key: 'board', depth: BOARD[0] + BOARD[1], board: true },
  ].sort((a, b) => a.depth - b.depth)

  return (
    <div>
      <div className="relative mx-auto w-full max-w-5xl">
        <Clouds layer="back" still={still} />
        <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} className="relative block h-auto w-full" aria-hidden="true">
          <defs>
            <radialGradient id="lamp-glow">
              <stop offset="0" stopColor={PAL.glow} stopOpacity="0.4" />
              <stop offset="1" stopColor={PAL.glow} stopOpacity="0" />
            </radialGradient>
            {/* Paper-like grain over every surface, so materials read as
                mud brick, stone and earth rather than flat color. */}
            <filter id="grain" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="7" result="noise" />
              <feColorMatrix in="noise" type="saturate" values="0" result="mono" />
              <feComponentTransfer in="mono" result="soft">
                <feFuncR type="linear" slope="0.45" intercept="0.66" />
                <feFuncG type="linear" slope="0.45" intercept="0.66" />
                <feFuncB type="linear" slope="0.45" intercept="0.66" />
              </feComponentTransfer>
              <feBlend in="SourceGraphic" in2="soft" mode="multiply" result="textured" />
              <feComposite in="textured" in2="SourceGraphic" operator="in" />
            </filter>
            {/* the moon-facing-away walls of the photo models */}
            <filter id="face-shade" colorInterpolationFilters="sRGB">
              <feComponentTransfer>
                <feFuncR type="linear" slope="0.6" />
                <feFuncG type="linear" slope="0.62" />
                <feFuncB type="linear" slope="0.7" />
              </feComponentTransfer>
            </filter>
            <filter id="face-lit" colorInterpolationFilters="sRGB">
              <feComponentTransfer>
                <feFuncR type="linear" slope="0.86" />
                <feFuncG type="linear" slope="0.84" />
                <feFuncB type="linear" slope="0.84" />
              </feComponentTransfer>
            </filter>
            <filter id="window-halo" x="-200%" y="-200%" width="500%" height="500%">
              <feGaussianBlur stdDeviation="2.4" />
            </filter>
            <filter id="soft-shadow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
            <radialGradient id="island-glow">
              <stop offset="0" stopColor={PAL.gold} stopOpacity="0.16" />
              <stop offset="1" stopColor={PAL.gold} stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx={iso(12, 12)[0]} cy={iso(12, 12)[1] + 40} rx="640" ry="330" fill="url(#island-glow)" />
          <Orbit half="back" />
          <Ground />
          <Grounds />
          <Shadows />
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
                  onClick={open ? () => enter(tile.to, item.key) : undefined}
                  className={`transition-[filter,opacity] duration-300 ${open ? 'cursor-pointer' : ''}`}
                  // Coming-soon buildings are dimmed with a filter, not
                  // transparency, so the paths underneath never show through.
                  style={{
                    filter: [open ? '' : 'saturate(0.6) brightness(0.78)', hot === item.key ? 'drop-shadow(0 0 10px rgba(201,162,75,0.75))' : ''].filter(Boolean).join(' ') || undefined,
                  }}
                >
                  <Draw lit={open} />
                </g>
              )
            }
            if (item.tree)
              return (
                <g key={item.key} filter="url(#grain)">
                  {item.tree.kind === 'baobab' ? <Baobab {...item.tree} /> : <Acacia {...item.tree} />}
                </g>
              )
            if (item.lamp) return <Lamp key={item.key} x={item.lamp[0]} y={item.lamp[1]} />
            if (item.board)
              return (
                <g key={item.key} style={{ filter: hot === 'board' ? 'drop-shadow(0 0 6px rgba(201,162,75,0.9))' : undefined }}>
                  <BulletinBoard x={BOARD[0]} y={BOARD[1]} />
                </g>
              )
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
        <Clouds layer="front" still={still} />

        {/* The announcements board, tapped on the map. Left out when the map is only scenery. */}
        {!bare && (
          <button
            type="button"
            aria-label="Announcements"
            onClick={() => setBoard(true)}
            onMouseEnter={() => setHot('board')}
            onMouseLeave={() => setHot(null)}
            onFocus={() => setHot('board')}
            onBlur={() => setHot(null)}
            className="absolute h-[7%] w-[5.5%] min-h-9 min-w-9 -translate-x-1/2 -translate-y-1/2 rounded-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-gold)]"
            style={toPercent(iso(BOARD[0], BOARD[1], 0.9), VB)}
          />
        )}
        {board && <BulletinPanel onClose={closeBoard} />}

        {/* Building names, pinned above each building. Links on wide screens. */}
        {Object.entries(BUILDINGS).map(([key, b]) => {
          const tile = byKey[key]
          if (!tile) return null
          const [ax, ay] = iso(...b.anchor)
          const pos = toPercent([ax + (b.labelDx || 0), ay + (b.below ? 40 : -40)], VB)
          const inner = (
            <>
              <span className="relative hidden h-14 w-14 shrink-0 overflow-hidden rounded-full border border-[var(--color-gold)]/50 md:block">
                <video src={tile.video} {...videoProps} tabIndex={-1} aria-hidden="true" className="h-full w-full object-cover" />
              </span>
              <span className="flex flex-col items-start leading-none">
                <span className="font-impact text-[10px] uppercase tracking-wide text-[var(--color-paper)] sm:text-sm md:text-lg">{tile.label}</span>
                {tile.comingSoon && <span className="mt-1 hidden text-[9px] uppercase tracking-[0.2em] text-[var(--color-gold)]/80 md:block">Coming soon</span>}
              </span>
            </>
          )
          const box = `absolute flex -translate-x-1/2 ${b.below ? '' : '-translate-y-full'} items-center gap-2 whitespace-nowrap rounded-full border bg-[var(--color-onyx)]/80 px-2 py-1 backdrop-blur-sm md:gap-3 md:py-1.5 md:pl-1.5 md:pr-4`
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
              onClick={enterLink(tile.to, tile.key)}
            >
              {inner}
            </Link>
          )
        })}
      </div>

      {/* The destinations as a list: the keyboard and screen-reader route on
          every screen, and the easy tap targets on phones. Left out when the
          map is only scenery (bare), as in the Arrival scene. */}
      {!bare && (
        // 2026-12-15 (Hero): no bottom menu on desktop. The cards stay in the
        // page for keyboard and screen-reader users (sr-only), and stay visible on phones.
        <ul className="mx-auto mt-8 grid max-w-3xl gap-3 sm:grid-cols-2 md:sr-only">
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
                  <Link
                    to={tile.to}
                    className={`${base} border-[var(--color-gold)]/35 hover:border-[var(--color-gold)]/80`}
                    onFocus={() => setHot(tile.key)}
                    onBlur={() => setHot(null)}
                    onClick={enterLink(tile.to, tile.key)}
                  >
                    {row}
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      )}

      {/* Credits for the photos the buildings are made from (required by
          their Creative Commons licenses). See docs/campus-photo-credits.md. */}
      {!bare && (
        <DesignInspiration className="mt-8">
          <p className="mb-2">Planets: NASA photos of Saturn (Cassini), Mars (Viking 1), Neptune (Voyager 2) and the Moon (Lunar Reconnaissance Orbiter), public domain.</p>
          <CampusCredits />
        </DesignInspiration>
      )}
    </div>
  )
}

/** Credits for the building photos, also shown under the Arrival scene. */
export function CampusCredits() {
  return (
    <p className="text-xs leading-relaxed text-[var(--color-titanium)]">
      Building photos, cut out, retouched and recolored by SoveU:{' '}
      {PHOTO_CREDITS.map((c, i) => (
        <span key={c.href}>
          {c.what} by{' '}
          <a href={c.href} target="_blank" rel="noreferrer" className="underline decoration-[var(--color-gold)]/40 underline-offset-2 hover:text-[var(--color-paper)]">
            {c.who}
          </a>{' '}
          (
          {c.licenseHref ? (
            <a href={c.licenseHref} target="_blank" rel="noreferrer" className="underline decoration-[var(--color-gold)]/40 underline-offset-2 hover:text-[var(--color-paper)]">
              {c.license}
            </a>
          ) : (
            c.license
          )}
          ){i < PHOTO_CREDITS.length - 1 ? '; ' : '.'}
        </span>
      ))}{' '}
      Our versions are shared under the same licenses.
    </p>
  )
}

const PHOTO_CREDITS = [
  {
    what: 'Djenné, Mali',
    who: 'Francesco Bandarin, © UNESCO',
    href: 'https://commons.wikimedia.org/wiki/File:Old_Towns_of_Djenn%C3%A9-107937.jpg',
    license: 'CC BY-SA 3.0 IGO',
    licenseHref: 'https://creativecommons.org/licenses/by-sa/3.0/igo/',
  },
  {
    what: 'Temple of Horus at Edfu',
    who: 'Vyacheslav Argenberg',
    href: 'https://commons.wikimedia.org/wiki/File:Temple_of_Edfu,_Pylon,_Egypt.jpg',
    license: 'CC BY 4.0',
    licenseHref: 'https://creativecommons.org/licenses/by/4.0/',
  },
  {
    what: 'Great Zimbabwe conical tower',
    who: 'Fanny Schertzer',
    href: 'https://commons.wikimedia.org/wiki/File:Conical_tower_%E2%80%93_Great_Zimbabwe.jpg',
    license: 'CC BY 3.0',
    licenseHref: 'https://creativecommons.org/licenses/by/3.0/',
  },
  {
    what: 'Musgum houses in Pouss, Cameroon',
    who: 'its Wikimedia Commons author',
    href: 'https://commons.wikimedia.org/wiki/File:Cam0505_Habitation_de_Pouss_Case_obus.jpg',
    license: 'license on the source page',
  },
]

export { spts }
