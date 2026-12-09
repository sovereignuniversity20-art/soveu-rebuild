import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Molecule diagrams drawn in thin gold light on the Chemistry classroom's
 * walls (2026-12-08), echoing the molecules floating over Hero's lab bench
 * render. Benzene on the left wall, a ring of six carbons with alternating
 * single and double bonds (the Kekulé structure); water on the right, an
 * oxygen bonded to two hydrogens at about 104.5 degrees. Decoration only.
 */

function Atom({ x, y, r, color, label }) {
  return (
    <g>
      <circle cx={x} cy={y} r={r * 2.6} fill={color} opacity="0.16" />
      <circle cx={x} cy={y} r={r} fill="#fff1dc" />
      {label && (
        <text x={x} y={y + r + 6} fontSize="5" textAnchor="middle" fill={color} opacity="0.8" fontFamily="serif">
          {label}
        </text>
      )}
    </g>
  )
}

// Benzene in a 0 to 60 square: six carbons, alternating single and double bonds.
function Benzene({ color }) {
  const c = 30
  const s = 20
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return [c + s * Math.cos(a), c + s * Math.sin(a)]
  })
  return (
    <>
      {pts.map(([x1, y1], i) => {
        const [x2, y2] = pts[(i + 1) % 6]
        const inner = (v) => v + (c - v) * 0.2
        return (
          <g key={i}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="0.7" strokeOpacity="0.6" />
            {i % 2 === 0 && <line x1={inner(x1)} y1={inner(y1)} x2={inner(x2)} y2={inner(y2)} stroke={color} strokeWidth="0.7" strokeOpacity="0.6" />}
          </g>
        )
      })}
      {pts.map(([x, y], i) => (
        <Atom key={i} x={x} y={y} r={1.5} color={color} />
      ))}
    </>
  )
}

// Water in a 0 to 60 square: oxygen bonded to two hydrogens at 104.5 degrees.
function Water({ color }) {
  const o = [30, 20]
  const s = 22
  const half = (104.5 / 2) * (Math.PI / 180)
  const hs = [-1, 1].map((k) => [o[0] + k * s * Math.sin(half), o[1] + s * Math.cos(half)])
  return (
    <>
      {hs.map(([x, y], i) => (
        <line key={i} x1={o[0]} y1={o[1]} x2={x} y2={y} stroke={color} strokeWidth="0.7" strokeOpacity="0.6" />
      ))}
      <Atom x={o[0]} y={o[1]} r={3} color={color} label="O" />
      {hs.map(([x, y], i) => (
        <Atom key={i} x={x} y={y} r={1.9} color={color} label="H" />
      ))}
    </>
  )
}

export default function WallMolecules({ color = '#d4a574' }) {
  const still = usePrefersReducedMotion()
  // each diagram sits in a square box (width in stage percent; the stage is 7:3)
  const box = (x, y, w, delay) => ({
    left: `${x}%`,
    top: `${y}%`,
    width: `${w}%`,
    aspectRatio: '1',
    mixBlendMode: 'screen',
    animation: still ? undefined : `campus-glow 7s ease-in-out ${delay}s infinite`,
  })
  return (
    <>
      <svg viewBox="0 0 60 60" className="absolute overflow-visible" style={box(17, 47, 7, 0)} aria-hidden="true">
        <Benzene color={color} />
      </svg>
      <svg viewBox="0 0 60 60" className="absolute overflow-visible" style={box(76, 46, 7, -3.5)} aria-hidden="true">
        <Water color={color} />
      </svg>
    </>
  )
}
