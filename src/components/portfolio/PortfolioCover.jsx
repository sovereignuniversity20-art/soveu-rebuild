import { forwardRef } from 'react'

import { BadgeMedal } from '../classroom/chem/BadgeUnlock'
import { BADGES } from '../../content/badges'

/**
 * The closed leather Portfolio (2026-12-12, Hero's art): the SoveU seal in
 * the round recess, stitching in the scholar's path color, and a brass pin
 * on the ring for every badge earned. Badges not yet earned are faint pressed
 * outlines in the leather.
 */

// Measured on cover.webp (1100 x 1207): the round recess and the tooled ring
// around it, as fractions of the cover's width and height.
const SEAL = { cx: 47, cy: 45.5, r: 26 }
const RING_R = 32.5 // % of width, the middle of the ring band
const PIN = 12 // pin size, % of width
const ASPECT = 1100 / 1207

// Path colors from the scholar ID, lifted so they read as thread on dark leather.
export const PATH_THREAD = {
  origins: '#a3b484',
  rooted_collective: '#d9925f',
  vanguard: '#f4ecdc',
}

/** Where each badge sits on the ring: spread across the top arc, wider as more badges arrive. */
function pinSpots(n) {
  const spread = Math.min(300, 40 * (n - 1))
  return Array.from({ length: n }, (_, i) => {
    const deg = -90 - spread / 2 + (n > 1 ? (spread * i) / (n - 1) : 0)
    const a = (deg * Math.PI) / 180
    return { left: SEAL.cx + Math.cos(a) * RING_R, top: SEAL.cy + Math.sin(a) * RING_R * ASPECT }
  })
}

export function BrassPin({ name, earned, className = '' }) {
  return earned ? (
    <span className={`relative block rounded-full ${className}`} style={{ filter: 'drop-shadow(2px 4px 3px rgba(0,0,0,0.65))' }}>
      <span className="absolute inset-[-7%] rounded-full" style={{ background: 'radial-gradient(circle at 35% 30%, #fbe3a6, #b8862f 55%, #5a3f10)' }} />
      <BadgeMedal name={name} className="relative h-full w-full" />
    </span>
  ) : (
    <span
      className={`relative block rounded-full ${className}`}
      style={{ boxShadow: 'inset 2px 3px 6px rgba(0,0,0,0.85), inset -1px -1px 2px rgba(255,220,170,0.28), 0 0 0 1px rgba(255,220,170,0.12)', background: 'rgba(0,0,0,0.18)' }}
    >
      <span className="absolute inset-0 opacity-[0.24] mix-blend-luminosity [filter:grayscale(1)_brightness(0.6)]">
        <BadgeMedal name={name} className="h-full w-full" />
      </span>
    </span>
  )
}

const PortfolioCover = forwardRef(function PortfolioCover({ earned, tier, className = '', style }, ref) {
  const thread = PATH_THREAD[tier] || '#e8c879'
  const spots = pinSpots(BADGES.length)
  return (
    <div ref={ref} className={`relative select-none ${className}`} style={{ aspectRatio: '1100 / 1207', ...style }}>
      <img src="/media/portfolio/cover.webp" alt="" draggable="false" className="absolute inset-0 h-full w-full" style={{ filter: 'drop-shadow(0 18px 24px rgba(0,0,0,0.6))' }} />
      {/* stitching in the scholar's path color */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute rounded-[3px]"
        style={{ left: '2.6%', top: '2.2%', right: '8.6%', bottom: '2.6%', border: `2px dashed ${thread}`, opacity: 0.85 }}
      />
      {/* the SoveU seal, pressed in gold */}
      <img
        src="/media/campus/buildings/soveu-logo.webp"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
        style={{
          left: `${SEAL.cx}%`,
          top: `${SEAL.cy}%`,
          width: `${SEAL.r * 1.55}%`,
          filter: 'sepia(1) saturate(1.6) hue-rotate(-8deg) brightness(1.05) drop-shadow(0 1px 0 rgba(0,0,0,0.6))',
          opacity: 0.92,
        }}
      />
      {BADGES.map((b, i) => (
        <span key={b.name} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${spots[i].left}%`, top: `${spots[i].top}%`, width: `${PIN}%`, aspectRatio: '1' }}>
          <BrassPin name={b.name} earned={earned.has(b.name)} className="h-full w-full" />
        </span>
      ))}
    </div>
  )
})

export default PortfolioCover
