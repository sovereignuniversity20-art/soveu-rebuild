import { useEffect, useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'
import { goldAt, leafAt, pickPart, subscribe } from './baobabState'
import { PARTS, PIECES } from './baobabParts'

/**
 * The baobab centerpiece (2026-12-12). One picture, cut into horizontal
 * pieces so the soil layers can lift apart; the canopy piece changes with
 * the Season dial; glowing dots open a card for each part.
 *
 * Hotspots are mouse and touch only (the scene is hidden from screen readers,
 * like the orrery); the controls panel has the same parts in a list.
 *
 * `bareSrc` is the leafless (dry season) art; the leafy picture fades in over
 * it. Without it the canopy just fades, as a stand-in.
 */
const OVERLAP = 0.2 // percent, so the cuts never show a seam

export default function Baobab({ src, bareSrc, className = '', style, interactive = false }) {
  const still = usePrefersReducedMotion()
  const [s, setS] = useState(() => ({ season: 0.45, lifted: false }))

  useEffect(() => {
    if (!interactive) return undefined
    return subscribe((st) => setS((p) => (p.season === st.season && p.lifted === st.lifted ? p : { season: st.season, lifted: st.lifted })))
  }, [interactive])

  const leaf = leafAt(s.season)
  const gold = goldAt(s.season)
  const move = still ? 'none' : 'transform 0.9s cubic-bezier(0.22, 0.8, 0.3, 1)'

  const imgFor = (p) => {
    const clip = { clipPath: `inset(${Math.max(0, p.from * 100 - OVERLAP)}% 0 ${Math.max(0, 100 - p.to * 100 - OVERLAP)}% 0)` }
    if (p.id !== 'canopy') return <img src={src} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none" style={clip} />
    const leafStyle = {
      ...clip,
      filter: `hue-rotate(${-gold * 38}deg) sepia(${gold * 0.45}) saturate(${1 + gold * 0.2})`,
      opacity: bareSrc ? leaf : 0.28 + 0.72 * leaf,
    }
    return (
      <>
        {bareSrc && <img src={bareSrc} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none" style={clip} />}
        <img src={src} alt="" draggable={false} className="pointer-events-none absolute inset-0 h-full w-full select-none" style={leafStyle} />
      </>
    )
  }

  return (
    <div className={`relative ${className}`} style={style}>
      {PIECES.map((p) => (
        <div key={p.id} className="absolute inset-0" style={{ transform: `translateY(${s.lifted ? p.lift : 0}%)`, transition: move }}>
          {imgFor(p)}
          {interactive &&
            PARTS.filter((x) => x.piece === p.id).map((part) => {
              const hidden = part.layer && !s.lifted
              return (
                <button
                  key={part.id}
                  type="button"
                  aria-label={`Learn about: ${part.name}`}
                  tabIndex={-1}
                  onClick={() => pickPart(part.id)}
                  className={`group absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f3c46b] ${
                    hidden ? 'pointer-events-none opacity-0' : 'pointer-events-auto opacity-100'
                  }`}
                  style={{ left: `${part.x}%`, top: `${part.y}%`, transition: still ? 'none' : 'opacity 0.5s' }}
                >
                  <span className="relative block h-5 w-5 rounded-full border-2 border-[#f3c46b] bg-[#0b0a14]/70 shadow-[0_0_10px_rgba(243,196,107,0.8)] motion-safe:animate-pulse">
                    <span className="absolute inset-[3px] rounded-full bg-[#f3c46b]" />
                  </span>
                  {part.layer && (
                    <span className="pointer-events-none absolute right-full top-1/2 mr-1 -translate-y-1/2 whitespace-nowrap rounded bg-[#0b0a14]/85 px-2 py-0.5 text-xs text-[#f1dcae]">
                      {part.name}
                    </span>
                  )}
                </button>
              )
            })}
        </div>
      ))}
    </div>
  )
}
