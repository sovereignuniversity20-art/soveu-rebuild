import { useMemo } from 'react'

function makeNodes(count, seed, w, h) {
  let s = seed
  const rand = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  return Array.from({ length: count }).map((_, i) => ({ id: i, x: rand() * w, y: rand() * h }))
}

function dist(a, b) {
  return Math.hypot(a.x - b.x, a.y - b.y)
}

/**
 * The "web" / plexus-network texture: a triangulated mesh of thin lines
 * connecting nearby nodes, referencing the root-network and constellation
 * images on the mood board. A quiet background layer, not a diagram anyone
 * reads, just structure and texture.
 */
export default function NetworkTexture({ className = '', opacity = 0.16 }) {
  const { nodes, edges, w, h } = useMemo(() => {
    const w = 800
    const h = 800
    const nodes = makeNodes(46, 23, w, h)
    const edges = []
    const threshold = 150
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const d = dist(nodes[i], nodes[j])
        if (d < threshold) edges.push([nodes[i], nodes[j], d])
      }
    }
    return { nodes, edges, w, h }
  }, [])

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      preserveAspectRatio="xMidYMid slice"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
      style={{ opacity }}
      aria-hidden="true"
    >
      {edges.map(([a, b, d], i) => (
        <line
          key={i}
          x1={a.x} y1={a.y} x2={b.x} y2={b.y}
          stroke="var(--color-titanium)"
          strokeWidth="0.75"
          opacity={Math.max(0, 1 - d / 150) * 0.8}
        />
      ))}
      {nodes.map((n) => (
        <circle key={n.id} cx={n.x} cy={n.y} r="2" fill="var(--color-paper)" opacity="0.6" />
      ))}
    </svg>
  )
}
