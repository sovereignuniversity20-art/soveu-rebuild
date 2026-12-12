import { useEffect, useRef } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'
import { PLANETS, clockDays, dragBy, endDrag, longitudes, moonAngle, pick, setStill, startDrag, subscribe } from './orreryClock'

/**
 * The Astronomy classroom's centerpiece (2026-12-08): a brass orrery built
 * in code from Hero's Midjourney render. A glowing sun sits inside an
 * armillary frame of engraved brass rings; Mercury, Venus, Earth (with its
 * Moon) and Mars travel their orbits, passing behind the sun on the far side.
 *
 * Interactive since 2026-12-12 (Hero: a young scholar's "first instinct was
 * to spin it"): grab it and turn it like a crank to move time. Earth follows
 * your finger around the Sun; every planet moves at its true speed (see
 * orreryClock.js). A flick keeps it coasting; tap a planet to learn about it.
 * When Earth and Mars line up on the same side of the Sun, a gold line shows
 * it. The controls and missions live in OrreryPanel.jsx (keyboard and screen
 * reader route); this drawing stays decorative. Reduced motion: no drift and
 * no coasting, but dragging and the buttons still move time.
 */

const CX = 200
const CY = 190
const TILT = -14 // degrees; the plane of the orbits, seen from a little above
const T = (TILT * Math.PI) / 180
const RINGS = [
  { rx: 62, r: 4.5, color: ['#d9d2c4', '#8f877a'] },
  { rx: 96, r: 7, color: ['#fff1c9', '#c99b4a'] },
  { rx: 132, r: 7.5, color: ['#9fd0ff', '#2f6fb5'], moon: true },
  { rx: 170, r: 6, color: ['#ffb08a', '#b4472b'] },
]
const SQUASH = 0.3 // how flat the orbits look from this angle
const EARTH = 2
const MARS = 3

// Planets go around counterclockwise as seen from above, so the drawing
// angle runs the opposite way to the longitude.
function orbitPoint(rx, angle) {
  const x = rx * Math.cos(angle)
  const y = rx * SQUASH * Math.sin(angle)
  return { x: CX + x * Math.cos(T) - y * Math.sin(T), y: CY + x * Math.sin(T) + y * Math.cos(T), front: Math.sin(angle) > 0 }
}

// Half of a tilted orbit: the far half (behind the sun) or the near half.
function halfOrbit(rx, far) {
  const pts = []
  for (let k = 0; k <= 48; k++) {
    const angle = (far ? Math.PI : 0) + (k / 48) * Math.PI
    const p = orbitPoint(rx, angle)
    pts.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
  }
  return `M ${pts.join(' L ')}`
}

// A point in the SVG back onto the flat orbit plane, as an angle around the sun.
function planeAngle(x, y) {
  const dx = x - CX
  const dy = y - CY
  const ux = dx * Math.cos(-T) - dy * Math.sin(-T)
  const uy = (dx * Math.sin(-T) + dy * Math.cos(-T)) / SQUASH
  return Math.atan2(uy, ux)
}

const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))

export default function Orrery({ className = '', style, interactive = false }) {
  const still = usePrefersReducedMotion()
  const svgRef = useRef(null)
  const backRefs = useRef([])
  const frontRefs = useRef([])
  const moonRefs = useRef([])
  const lineRef = useRef(null)
  const spots = useRef([])
  const drag = useRef(null)

  useEffect(() => {
    if (interactive) setStill(still)
  }, [interactive, still])

  useEffect(
    () =>
      subscribe((s) => {
        const days = clockDays(s)
        const L = longitudes(days)
        RINGS.forEach((ring, i) => {
          const angle = -L[i]
          const p = orbitPoint(ring.rx, angle)
          spots.current[i] = p
          for (const [refs, show] of [
            [backRefs, !p.front],
            [frontRefs, p.front],
          ]) {
            const el = refs.current[i]
            if (!el) continue
            el.setAttribute('transform', `translate(${p.x.toFixed(2)} ${p.y.toFixed(2)})`)
            el.style.opacity = show ? 1 : 0
          }
        })
        // the Moon circles Earth, in the right phase for the date
        const m = -moonAngle(days, L[EARTH])
        const mx = Math.cos(m) * 13
        const my = Math.sin(m) * 13 * SQUASH * 1.6
        moonRefs.current.forEach((el) => el && el.setAttribute('transform', `translate(${mx.toFixed(2)} ${my.toFixed(2)})`))
        // Earth and Mars on the same side of the Sun: a gold line through all three
        const line = lineRef.current
        if (line) {
          const gap = Math.abs(wrap(L[EARTH] - L[MARS]))
          const mars = spots.current[MARS]
          line.setAttribute('x2', mars.x.toFixed(2))
          line.setAttribute('y2', mars.y.toFixed(2))
          line.style.opacity = gap < 0.09 ? String(1 - gap / 0.09) : '0'
        }
      }),
    []
  )

  // Grab and turn: Earth follows the pointer around the Sun.
  const toSvg = (e) => {
    const pt = svgRef.current.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    return pt.matrixTransform(svgRef.current.getScreenCTM().inverse())
  }
  const onPointerDown = (e) => {
    if (!interactive) return
    e.currentTarget.setPointerCapture(e.pointerId)
    const p = toSvg(e)
    drag.current = { a: planeAngle(p.x, p.y), x: e.clientX, y: e.clientY, moved: false, samples: [{ t: performance.now(), d: 0 }], total: 0 }
    startDrag()
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d) return
    if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 6) d.moved = true
    const p = toSvg(e)
    const a = planeAngle(p.x, p.y)
    const days = (-wrap(a - d.a) / (Math.PI * 2)) * 365.256
    d.a = a
    d.total += days
    dragBy(days)
    const now = performance.now()
    d.samples.push({ t: now, d: d.total })
    while (d.samples.length > 2 && now - d.samples[0].t > 120) d.samples.shift()
  }
  const onPointerUp = (e) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    const first = d.samples[0]
    const lastS = d.samples[d.samples.length - 1]
    const dt = (lastS.t - first.t) / 1000
    endDrag(dt > 0.01 ? (lastS.d - first.d) / dt : 0)
    if (!d.moved) {
      // a tap: the nearest planet, if close enough
      const p = toSvg(e)
      let best = -1
      let bestD = 22
      spots.current.forEach((s, i) => {
        const dist = Math.hypot(s.x - p.x, s.y - p.y)
        if (dist < bestD) {
          bestD = dist
          best = i
        }
      })
      if (best >= 0) pick(PLANETS[best].key)
    }
  }

  const planet = (ring, i, refs) => (
    <g key={i} ref={(el) => (refs.current[i] = el)} style={{ opacity: 0 }}>
      <circle r={ring.r * 2.4} fill={`url(#orr-halo-${i})`} />
      <circle r={ring.r} fill={`url(#orr-planet-${i})`} />
      {ring.moon && (
        <g ref={(el) => (moonRefs.current[refs === backRefs ? 0 : 1] = el)}>
          <circle r={1.9} fill="#e9e4da" />
        </g>
      )}
    </g>
  )

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 400 440"
      className={className}
      style={{ ...style, ...(interactive ? { touchAction: 'none', cursor: drag.current ? 'grabbing' : 'grab', pointerEvents: 'auto' } : null) }}
      aria-hidden="true"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
    >
      <defs>
        <linearGradient id="orr-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbe3a6" />
          <stop offset="0.35" stopColor="#c9933f" />
          <stop offset="0.7" stopColor="#7a5121" />
          <stop offset="1" stopColor="#e2b867" />
        </linearGradient>
        <linearGradient id="orr-column" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5a3a16" />
          <stop offset="0.45" stopColor="#e6bc6c" />
          <stop offset="0.6" stopColor="#a8762f" />
          <stop offset="1" stopColor="#4a2f12" />
        </linearGradient>
        <radialGradient id="orr-sun" cx="0.42" cy="0.38" r="0.7">
          <stop offset="0" stopColor="#fffbe8" />
          <stop offset="0.35" stopColor="#ffd77a" />
          <stop offset="0.75" stopColor="#e8962f" />
          <stop offset="1" stopColor="#a85a14" />
        </radialGradient>
        <radialGradient id="orr-sunglow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd27a" stopOpacity="0.75" />
          <stop offset="0.4" stopColor="#ffb347" stopOpacity="0.25" />
          <stop offset="1" stopColor="#ffb347" stopOpacity="0" />
        </radialGradient>
        {RINGS.map((ring, i) => (
          <g key={i}>
            <radialGradient id={`orr-planet-${i}`} cx="0.35" cy="0.35" r="0.75">
              <stop offset="0" stopColor={ring.color[0]} />
              <stop offset="1" stopColor={ring.color[1]} />
            </radialGradient>
            <radialGradient id={`orr-halo-${i}`} cx="0.5" cy="0.5" r="0.5">
              <stop offset="0" stopColor={ring.color[0]} stopOpacity="0.45" />
              <stop offset="1" stopColor={ring.color[0]} stopOpacity="0" />
            </radialGradient>
          </g>
        ))}
      </defs>

      {/* a generous invisible grip, so the whole orrery can be grabbed */}
      {interactive && <ellipse cx={CX} cy={CY} rx={196} ry={120} fill="transparent" />}

      {/* the column and its foot */}
      <ellipse cx={CX} cy={420} rx={74} ry={13} fill="#1a1008" opacity="0.7" />
      <path d={`M ${CX - 58} 418 Q ${CX} 398 ${CX + 58} 418 Q ${CX} 430 ${CX - 58} 418 Z`} fill="url(#orr-brass)" />
      <rect x={CX - 9} y={258} width={18} height={150} rx={4} fill="url(#orr-column)" />
      {[300, 352, 396].map((y) => (
        <rect key={y} x={CX - 15} y={y} width={30} height={6} rx={3} fill="url(#orr-brass)" />
      ))}
      <path d={`M ${CX - 40} 262 Q ${CX} 246 ${CX + 40} 262`} stroke="url(#orr-brass)" strokeWidth="5" fill="none" strokeLinecap="round" />

      {/* the armillary frame: a meridian ring cradling the sun, and an engraved band */}
      <ellipse cx={CX} cy={CY} rx={30} ry={92} transform={`rotate(10 ${CX} ${CY})`} fill="none" stroke="url(#orr-brass)" strokeWidth="2.6" opacity="0.8" />
      <ellipse cx={CX} cy={CY} rx={186} ry={58} transform={`rotate(${TILT + 26} ${CX} ${CY})`} fill="none" stroke="url(#orr-brass)" strokeWidth="2" opacity="0.55" strokeDasharray="1.5 7" />

      {/* far halves of the orbits, and planets passing behind the sun */}
      {RINGS.map((ring, i) => (
        <path key={i} d={halfOrbit(ring.rx, true)} fill="none" stroke="url(#orr-brass)" strokeWidth={i === 3 ? 2.6 : 2} opacity="0.5" />
      ))}
      {RINGS.map((ring, i) => planet(ring, i, backRefs))}

      {/* Earth and Mars lined up with the Sun */}
      <line ref={lineRef} x1={CX} y1={CY} x2={CX} y2={CY} stroke="#ffd77a" strokeWidth="1.6" strokeDasharray="4 3" style={{ opacity: 0 }} />

      {/* the sun */}
      <circle cx={CX} cy={CY} r={70} fill="url(#orr-sunglow)" />
      <circle cx={CX} cy={CY} r={24} fill="url(#orr-sun)" />

      {/* near halves of the orbits, and planets passing in front */}
      {RINGS.map((ring, i) => (
        <path key={i} d={halfOrbit(ring.rx, false)} fill="none" stroke="url(#orr-brass)" strokeWidth={i === 3 ? 3 : 2.4} />
      ))}
      {RINGS.map((ring, i) => planet(ring, i, frontRefs))}
    </svg>
  )
}
