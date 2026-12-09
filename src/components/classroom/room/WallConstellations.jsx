import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Star charts projected in thin gold light on the Astronomy classroom's
 * walls (2026-12-08), after the gold lines in Hero's orrery render.
 * Orion on the left wall, Canis Major with Sirius on the right: Orion's
 * belt points down toward Sirius, the brightest star in the night sky and
 * the subject of Almanac Module 5 (Dogon, Sirius, and Inference). The
 * shapes are simplified (star positions approximate), drawn as a teaching
 * chart would draw them. Decoration only.
 */

// Positions are 0 to 1 within each chart's box.
const ORION = {
  stars: {
    betelgeuse: [0.22, 0.12, 2.6],
    bellatrix: [0.74, 0.18, 2],
    alnitak: [0.42, 0.5, 1.8],
    alnilam: [0.5, 0.47, 1.8],
    mintaka: [0.58, 0.44, 1.8],
    saiph: [0.3, 0.9, 1.8],
    rigel: [0.8, 0.86, 2.6],
    meissa: [0.47, 0.02, 1.4],
  },
  lines: [
    ['meissa', 'betelgeuse'],
    ['meissa', 'bellatrix'],
    ['betelgeuse', 'alnitak'],
    ['bellatrix', 'mintaka'],
    ['alnitak', 'alnilam'],
    ['alnilam', 'mintaka'],
    ['alnitak', 'saiph'],
    ['mintaka', 'rigel'],
  ],
}
const CANIS_MAJOR = {
  stars: { sirius: [0.5, 0.16, 3.6], mirzam: [0.84, 0.06, 1.8], muliphein: [0.36, 0.04, 1.3], wezen: [0.46, 0.6, 2], adhara: [0.28, 0.86, 2.2], aludra: [0.66, 0.82, 1.8], furud: [0.14, 0.52, 1.5] },
  lines: [
    ['muliphein', 'sirius'],
    ['sirius', 'mirzam'],
    ['sirius', 'wezen'],
    ['wezen', 'adhara'],
    ['wezen', 'aludra'],
    ['adhara', 'furud'],
  ],
}

// Each chart gets its own box in stage percent, drawn in units that keep
// its real proportions (the stage is 7:3), so stars stay round.
function Chart({ chart, box, color, still, delay }) {
  const [x, y, w, h] = box
  const W = w * 7
  const H = h * 3
  const pt = (k) => [chart.stars[k][0] * W, chart.stars[k][1] * H]
  return (
    <svg
      viewBox={`-2 -2 ${W + 4} ${H + 4}`}
      className="absolute overflow-visible"
      style={{ left: `${x}%`, top: `${y}%`, width: `${w}%`, height: `${h}%`, mixBlendMode: 'screen', animation: still ? undefined : `campus-glow 7s ease-in-out ${delay}s infinite` }}
      aria-hidden="true"
    >
      {chart.lines.map(([a, b]) => {
        const [x1, y1] = pt(a)
        const [x2, y2] = pt(b)
        return <line key={a + b} x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth="0.6" strokeOpacity="0.55" />
      })}
      {Object.keys(chart.stars).map((k) => {
        const [cx, cy] = pt(k)
        const r = chart.stars[k][2] * 0.5
        return (
          <g key={k}>
            <circle cx={cx} cy={cy} r={r * 3} fill={color} opacity="0.18" />
            <circle cx={cx} cy={cy} r={r} fill="#fff4d6" />
          </g>
        )
      })}
    </svg>
  )
}

export default function WallConstellations({ color = '#f3c46b' }) {
  const still = usePrefersReducedMotion()
  return (
    <>
      <Chart chart={ORION} box={[18, 38, 8, 24]} color={color} still={still} delay={0} />
      <Chart chart={CANIS_MAJOR} box={[74, 38, 8, 24]} color={color} still={still} delay={-3.5} />
    </>
  )
}
