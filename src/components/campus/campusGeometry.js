/**
 * Isometric drawing helpers for the SoveU Campus map (2026-12-05).
 *
 * The campus is laid out on a 24 by 24 ground grid. `iso` turns a grid
 * point (x, y) at height z into a point on screen: x runs down to the right,
 * y runs down to the left, z runs straight up. Every building, path and tree
 * on the map is placed in grid units, so moving something means changing
 * one number, not redrawing it.
 */
export const U = 26 // screen units per grid unit
const C = Math.cos(Math.PI / 6)

export function iso(x, y, z = 0) {
  return [(x - y) * C * U, (x + y) * 0.5 * U - z * U]
}

/** "x,y x,y ..." for a list of grid points [x, y, z?]. */
export function pts(list) {
  return list.map(([x, y, z]) => iso(x, y, z || 0).join(',')).join(' ')
}

/** "x,y x,y ..." for a list of screen points. */
export function spts(list) {
  return list.map((p) => p.join(',')).join(' ')
}

/** Points around a circle of radius r on the ground (or at height z). */
export function circle(cx, cy, r, z = 0, n = 48) {
  const out = []
  for (let i = 0; i < n; i += 1) {
    const a = (i / n) * Math.PI * 2
    out.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, z])
  }
  return out
}

/** A ground circle's on-screen ellipse radii (it is drawn squashed). */
export function ellipseRadii(r) {
  return [r * Math.SQRT2 * C * U, r * Math.SQRT2 * 0.5 * U]
}

/** Outline of a rounded square from a to b with corner radius r, on the ground. */
export function roundedSquare(a, b, r, n = 10) {
  const corners = [
    [b - r, a + r, -Math.PI / 2],
    [b - r, b - r, 0],
    [a + r, b - r, Math.PI / 2],
    [a + r, a + r, Math.PI],
  ]
  const out = []
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= n; i += 1) {
      const t = start + (i / n) * (Math.PI / 2)
      out.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r])
    }
  }
  return out
}

/** Percent position of a screen point inside the map's viewBox. */
export function toPercent([sx, sy], vb) {
  return { left: `${((sx - vb.x) / vb.w) * 100}%`, top: `${((sy - vb.y) / vb.h) * 100}%` }
}
