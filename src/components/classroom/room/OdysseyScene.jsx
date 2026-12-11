import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * The Technology Odyssey classroom (2026-12-08): Hero's render of a curved
 * projection wall with learning pods and floor cushions is its own room
 * (Hero's call), unlike the other classes, which share the thatched room.
 * Layers, back to front:
 *   1. the render,
 *   2. live stars twinkling on the projection wall, with a slow sweep of
 *      light and the odd shooting star, as if the wall were showing the
 *      campus sky,
 *   3. Nkyinkyim ("twisting": initiative, dynamism, versatility) etched in
 *      light on the glass wall at the left,
 *   4. the pods' floor lights breathing,
 *   5. drifting motes.
 * The render keeps its shape inside a stage that always covers the scene.
 * Decoration only (aria-hidden); with reduced motion it all holds still.
 */

export const ODYSSEY = {
  aspect: 2464 / 1856,
  plate: '/media/rooms/odyssey-plate.webp',
  plateSmall: '/media/rooms/odyssey-plate-sm.webp',
  // the projection wall, traced from the render (% of the stage)
  screen: [
    [20, 26.6],
    [30, 28.2],
    [40, 29.7],
    [50, 30.2],
    [60, 29.4],
    [70, 27.6],
    [80, 24.5],
    [90, 20.2],
    [100, 14.6],
    [100, 51],
    [20, 50.6],
  ],
  // floor lights under the pods and cushions
  glows: [
    { x: 24.5, y: 84, w: 26, h: 9 },
    { x: 87, y: 76.5, w: 24, h: 8 },
    { x: 57, y: 86, w: 30, h: 9 },
    { x: 50, y: 68, w: 30, h: 7 },
    { x: 8, y: 66, w: 14, h: 6 },
  ],
}

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

// Stars spread over the projection wall (inside its top edge).
function topEdge(x) {
  const pts = ODYSSEY.screen.slice(0, 9)
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, y1] = pts[i]
    const [x2, y2] = pts[i + 1]
    if (x >= x1 && x <= x2) return y1 + ((x - x1) / (x2 - x1)) * (y2 - y1)
  }
  return 30
}
const STARS = (() => {
  const rand = seeded(1957)
  const colors = ['#f2f4ff', '#f2f4ff', '#c9d6ff', '#e3c8ff', '#8fe6ff']
  return Array.from({ length: 46 }, () => {
    const x = 21 + rand() * 78
    const top = topEdge(x) + 1.5
    const y = top + rand() * (49.5 - top)
    return { x, y, size: 1.2 + rand() * 2, color: colors[Math.floor(rand() * colors.length)], glint: rand() < 0.15, duration: 2.4 + rand() * 4, delay: rand() * 6 }
  })
})()

const MOTES = (() => {
  const rand = seeded(1969)
  return Array.from({ length: 22 }, (_, i) => ({
    id: i,
    x: 4 + rand() * 92,
    y: 55 + rand() * 38,
    size: 2 + rand() * 2.5,
    duration: 10 + rand() * 9,
    delay: -rand() * 18,
    drift: (rand() * 2 - 1) * 30,
    pick: rand(),
  }))
})()

function useStageSize(ref, aspect) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      const w = Math.max(W, H * aspect)
      setSize({ w, h: w / aspect })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref, aspect])
  return size
}

const shift = (depth) => ({ transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth * 0.6}px), 0)` })

export default function OdysseyScene({ theme, className = 'h-[clamp(360px,64vh,760px)]', children }) {
  const sceneRef = useRef(null)
  const still = usePrefersReducedMotion()
  const { w, h } = useStageSize(sceneRef, ODYSSEY.aspect)
  const { palette, symbol, motes } = theme
  const screenClip = `polygon(${ODYSSEY.screen.map(([x, y]) => `${x}% ${y}%`).join(', ')})`

  const onPointerMove = (e) => {
    if (still || e.pointerType !== 'mouse') return
    const r = sceneRef.current.getBoundingClientRect()
    sceneRef.current.style.setProperty('--px', ((e.clientX - r.left) / r.width - 0.5) * 2)
    sceneRef.current.style.setProperty('--py', ((e.clientY - r.top) / r.height - 0.5) * 2)
  }
  const onPointerLeave = () => {
    sceneRef.current?.style.setProperty('--px', 0)
    sceneRef.current?.style.setProperty('--py', 0)
  }

  return (
    <section ref={sceneRef} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} className={`relative overflow-hidden bg-[#07041a] ${className}`}>
      <div data-parallax aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2" style={{ width: w, height: h, transform: 'translate(calc(-50% + var(--sx, 0) * 0.35px), -50%)' }}>
        {/* 1. the room */}
        <picture>
          <source media="(max-width: 767px)" srcSet={ODYSSEY.plateSmall} />
          <img src={ODYSSEY.plate} alt="" className="absolute inset-0 h-full w-full" />
        </picture>

        {/* 2. the projection wall comes alive */}
        <div className="absolute inset-0" style={{ clipPath: screenClip }}>
          {!still && (
            <span
              className="absolute inset-y-0 w-[30%]"
              style={{
                left: '10%',
                background: 'linear-gradient(90deg, transparent 0%, rgba(160, 200, 255, 0.10) 45%, rgba(220, 190, 255, 0.14) 50%, transparent 100%)',
                mixBlendMode: 'screen',
                animation: 'odyssey-sweep 16s ease-in-out infinite',
              }}
            />
          )}
          {STARS.map((s, i) => (
            <span
              key={i}
              className="absolute"
              style={{
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.glint ? s.size * 4 : s.size,
                height: s.glint ? s.size * 4 : s.size,
                transform: 'translate(-50%, -50%)',
                opacity: still ? 0.75 : undefined,
                animation: still ? undefined : `campus-twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
              }}
            >
              {s.glint ? (
                <svg viewBox="-10 -10 20 20" className="h-full w-full">
                  <path d="M0,-10 L1.4,-1.4 L10,0 L1.4,1.4 L0,10 L-1.4,1.4 L-10,0 L-1.4,-1.4 Z" fill={s.color} />
                </svg>
              ) : (
                <span className="block h-full w-full rounded-full" style={{ background: s.color, boxShadow: `0 0 ${s.size * 2}px ${s.color}` }} />
              )}
            </span>
          ))}
          {!still &&
            [
              { top: 33, delay: 3 },
              { top: 40, delay: 14 },
            ].map((m, i) => (
              <span
                key={i}
                className="absolute h-px w-[7%]"
                style={{
                  top: `${m.top}%`,
                  left: '30%',
                  background: 'linear-gradient(90deg, transparent, rgba(235, 240, 255, 0.95))',
                  opacity: 0,
                  animation: `odyssey-meteor 22s linear ${m.delay}s infinite`,
                }}
              />
            ))}
        </div>

        {/* 3. Nkyinkyim, etched in light on the glass wall */}
        {symbol && (
          <span
            className="absolute"
            style={{
              left: '9.5%',
              top: '41%',
              width: '4.2%',
              aspectRatio: '1',
              transform: 'translate(-50%, -50%)',
              backgroundColor: palette.glow,
              opacity: 0.2,
              WebkitMaskImage: `url(${symbol})`,
              maskImage: `url(${symbol})`,
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              filter: `drop-shadow(0 0 3px ${palette.glow})`,
              mixBlendMode: 'screen',
              animation: still ? undefined : 'room-lamp 7s ease-in-out infinite',
            }}
          />
        )}

        {/* 4. the floor lights breathe */}
        {ODYSSEY.glows.map((g, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${g.x}%`,
              top: `${g.y}%`,
              width: `${g.w}%`,
              height: `${g.h}%`,
              transform: 'translate(-50%, -50%)',
              background: `radial-gradient(ellipse at center, ${palette.glowSoft} 0%, transparent 70%)`,
              mixBlendMode: 'screen',
              animation: still ? undefined : `room-lamp ${6 + i * 1.1}s ease-in-out ${-i * 1.9}s infinite`,
            }}
          />
        ))}

        {/* 5. drifting motes */}
        {!still && (
          <div className="absolute inset-0" style={shift(16)}>
            {MOTES.map((m) => {
              const color = motes[Math.floor(m.pick * motes.length)]
              return (
                <span
                  key={m.id}
                  className="absolute rounded-full"
                  style={{
                    left: `${m.x}%`,
                    top: `${m.y}%`,
                    width: m.size,
                    height: m.size,
                    background: color,
                    boxShadow: `0 0 ${m.size * 3}px ${color}`,
                    '--drift': `${m.drift}px`,
                    animation: `room-mote ${m.duration}s linear ${m.delay}s infinite`,
                  }}
                />
              )
            })}
          </div>
        )}
      </div>

      {/* the edges fall into shadow */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(4, 2, 14, 0.55) 100%)' }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/4" style={{ background: 'linear-gradient(to bottom, transparent, rgba(4, 2, 14, 0.85))' }} />

      {children}
    </section>
  )
}
