import { useEffect, useRef } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * The Astronomy classroom's centerpiece (2026-12-08): a brass orrery built
 * in code from Hero's Midjourney render (its render couldn't be cut cleanly
 * from its busy backdrop). A glowing sun sits inside an armillary frame of
 * engraved brass rings; four planets travel their orbits at speeds that
 * follow Kepler's third law (a planet twice as far out takes about 2.8
 * times as long to go around), passing behind the sun on the far side of
 * each orbit. It stands on a brass column in the middle of the room.
 *
 * Decoration only (aria-hidden). With reduced motion the planets hold still.
 */

const CX = 200
const CY = 190
const TILT = -14 // degrees; the plane of the orbits, seen from a little above
const RINGS = [
  { rx: 62, r: 4.5, color: ['#d9d2c4', '#8f877a'], phase: 0.3 },
  { rx: 96, r: 7, color: ['#fff1c9', '#c99b4a'], phase: 2.1 },
  { rx: 132, r: 7.5, color: ['#9fd0ff', '#2f6fb5'], phase: 4.0, moon: true },
  { rx: 170, r: 6, color: ['#ffb08a', '#b4472b'], phase: 5.2 },
]
const SQUASH = 0.3 // how flat the orbits look from this angle
const BASE_PERIOD = 9 // seconds for the innermost planet

function orbitPoint(rx, angle) {
  const x = rx * Math.cos(angle)
  const y = rx * SQUASH * Math.sin(angle)
  const t = (TILT * Math.PI) / 180
  return { x: CX + x * Math.cos(t) - y * Math.sin(t), y: CY + x * Math.sin(t) + y * Math.cos(t), front: Math.sin(angle) > 0 }
}

// Half of a tilted orbit, traced point by point: the far half (sin < 0,
// behind the sun) or the near half.
function halfOrbit(rx, far) {
  const pts = []
  for (let k = 0; k <= 48; k++) {
    const angle = (far ? Math.PI : 0) + (k / 48) * Math.PI
    const p = orbitPoint(rx, angle)
    pts.push(`${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
  }
  return `M ${pts.join(' L ')}`
}

export default function Orrery({ className = '', style }) {
  const still = usePrefersReducedMotion()
  const backRefs = useRef([])
  const frontRefs = useRef([])

  useEffect(() => {
    let raf
    const start = performance.now()
    const place = (now) => {
      const t = (now - start) / 1000
      RINGS.forEach((ring, i) => {
        const period = BASE_PERIOD * (ring.rx / RINGS[0].rx) ** 1.5
        const angle = ring.phase + (still ? 0 : (t / period) * Math.PI * 2)
        const p = orbitPoint(ring.rx, angle)
        for (const [refs, show] of [
          [backRefs, !p.front],
          [frontRefs, p.front],
        ]) {
          const el = refs.current[i]
          if (!el) continue
          el.setAttribute('transform', `translate(${p.x} ${p.y})`)
          el.style.opacity = show ? 1 : 0
        }
      })
      if (!still) raf = requestAnimationFrame(place)
    }
    raf = requestAnimationFrame(place)
    return () => cancelAnimationFrame(raf)
  }, [still])

  const planet = (ring, i, refs) => (
    <g key={i} ref={(el) => (refs.current[i] = el)} style={{ opacity: 0 }}>
      <circle r={ring.r * 2.4} fill={`url(#orr-halo-${i})`} />
      <circle r={ring.r} fill={`url(#orr-planet-${i})`} />
      {ring.moon && <circle cx={ring.r + 6} cy={-3} r={1.8} fill="#e9e4da" />}
    </g>
  )

  return (
    <svg viewBox="0 0 400 440" className={className} style={style} aria-hidden="true">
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
