import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'
import OdysseyScene from './OdysseyScene'
import Orrery from './Orrery'
import OrreryPanel from './OrreryPanel'
import Baobab from './Baobab'
import BaobabPanel from './BaobabPanel'
import { ROOM } from './roomThemes'
import WallConstellations from './WallConstellations'
import WallMolecules from './WallMolecules'

/**
 * The room itself (2026-12-08): Hero's Midjourney plate made into a place
 * with depth. Layers, back to front:
 *   1. the render's own night sky, behind the cut-out oculus,
 *   2. the live campus stars and two NASA planet photos, clipped to the
 *      oculus, so the room reads as the inside of the Classrooms building
 *      on SoveU Campus,
 *   3. the room plate (walls, beams, pools, cushions),
 *   4. the lit niches, breathing softly like lamplight,
 *   5. the class's Adinkra symbol carved into the inner niche panels,
 *   6. the class's centerpiece, with its reflection in the floor,
 *   7. drifting motes of light.
 * Moving the pointer shifts the layers by different amounts (parallax), so
 * the room has depth. Everything here is decoration (aria-hidden); with
 * reduced motion it all holds still.
 *
 * The plate keeps its 7:3 shape inside a "stage" that always covers the
 * scene, so every layer stays lined up with the render whatever the screen.
 * On phones the stage is cropped to its middle: the doorway, the two inner
 * niches and the centerpiece.
 */

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

// Stars spread across the oculus (positions in % of the stage).
const STARS = (() => {
  const rand = seeded(2026)
  const { cx, cy, rx, ry } = ROOM.oculus
  const colors = ['#f3ead8', '#f3ead8', '#f3ead8', '#e8c879', '#9fa8ff']
  const out = []
  while (out.length < 42) {
    const x = cx + (rand() * 2 - 1) * rx
    const y = rand() * (cy + ry)
    if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 0.9) continue
    out.push({ x, y, size: 1.4 + rand() * 2.2, color: colors[Math.floor(rand() * colors.length)], glint: rand() < 0.18, duration: 2.6 + rand() * 4, delay: rand() * 6 })
  }
  return out
})()

const MOTES = (() => {
  const rand = seeded(1888)
  return Array.from({ length: 26 }, (_, i) => ({
    id: i,
    x: 6 + rand() * 88,
    y: 40 + rand() * 50,
    size: 2 + rand() * 3,
    duration: 9 + rand() * 9,
    delay: -rand() * 18,
    drift: (rand() * 2 - 1) * 30,
    pick: rand(),
  }))
})()

function useStageSize(ref) {
  const [size, setSize] = useState({ w: 0, h: 0 })
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const fit = () => {
      const W = el.clientWidth
      const H = el.clientHeight
      const w = Math.max(W, H * ROOM.aspect)
      setSize({ w, h: w / ROOM.aspect })
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return size
}

// A layer that shifts with the pointer by up to `depth` pixels.
const shift = (depth) => ({ transform: `translate3d(calc(var(--px, 0) * ${depth}px), calc(var(--py, 0) * ${depth * 0.6}px), 0)` })

// The reflection draws the same centerpiece again, upside down.
function CenterpieceImage({ centerpiece, className, style }) {
  if (centerpiece.component === 'orrery') return <Orrery className={className} style={style} />
  return <img src={centerpiece.src} alt="" className={className} style={style} />
}

// Odyssey has its own room (Hero's projection-wall render); every other
// class uses the thatched room.
export default function RoomScene(props) {
  return props.theme.scene === 'odyssey' ? <OdysseyScene {...props} /> : <ThatchedRoom {...props} />
}

function ThatchedRoom({ theme, className = 'h-[clamp(360px,64vh,760px)]', children }) {
  const sceneRef = useRef(null)
  const still = usePrefersReducedMotion()
  const { w, h } = useStageSize(sceneRef)
  const { palette, centerpiece, symbol, motes, wallArt } = theme
  const { oculus, sky } = ROOM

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
    <section ref={sceneRef} onPointerMove={onPointerMove} onPointerLeave={onPointerLeave} className={`relative overflow-hidden bg-[#04050c] ${className}`}>
      <div data-parallax aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2" style={{ width: w, height: h, transform: 'translate(calc(-50% + var(--sx, 0) * 0.35px), -52%)' }}>
        {/* 1. the render's sky */}
        <img src={sky.src} alt="" className="absolute top-0 object-fill" style={{ left: `${sky.left}%`, width: `${sky.width}%`, height: `${sky.height}%`, ...shift(-10) }} />

        {/* 2. live stars and planets, clipped to the oculus */}
        <div className="absolute inset-0" style={{ clipPath: `ellipse(${oculus.rx}% ${oculus.ry}% at ${oculus.cx}% ${oculus.cy}%)` }}>
          <div className="absolute inset-0" style={shift(-10)}>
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
            <img
              src="/media/campus/planets/saturn.webp"
              alt=""
              className="absolute"
              style={{ left: '30%', top: '14%', width: '5.2%', transform: 'translate(-50%,-50%)', animation: still ? undefined : 'campus-drift 34s ease-in-out infinite alternate' }}
            />
            <img
              src="/media/campus/planets/mars.webp"
              alt=""
              className="absolute"
              style={{ left: '71%', top: '9%', width: '1.3%', transform: 'translate(-50%,-50%)', animation: still ? undefined : 'campus-drift 27s ease-in-out infinite alternate' }}
            />
          </div>
        </div>

        {/* 3. the room */}
        <picture>
          <source media="(max-width: 767px)" srcSet={ROOM.plateSmall} />
          <img src={ROOM.plate} alt="" className="absolute inset-0 h-full w-full" />
        </picture>

        {/* 3b. a class's own wall art (the Astronomy room's star charts) */}
        {wallArt && (
          <div className="absolute inset-0" style={shift(4)}>
            {wallArt === 'constellations' && <WallConstellations color={palette.glow} />}
            {wallArt === 'molecules' && <WallMolecules color={palette.glow} />}
          </div>
        )}

        {/* 4. lamplight breathing in the niches */}
        {ROOM.niches.map((n, i) => (
          <span
            key={i}
            className="absolute rounded-full"
            style={{
              left: `${n.x}%`,
              top: `${n.y}%`,
              width: `${n.w * 2.2}%`,
              height: `${n.h * 1.6}%`,
              transform: 'translate(-50%, -50%)',
              background: 'radial-gradient(ellipse at center, rgba(255, 196, 120, 0.32) 0%, rgba(255, 170, 90, 0.12) 40%, transparent 70%)',
              mixBlendMode: 'screen',
              animation: still ? undefined : `room-lamp ${5 + i * 1.3}s ease-in-out ${-i * 1.7}s infinite`,
            }}
          />
        ))}

        {/* 5. the class's Adinkra symbol, carved into the inner niche panels */}
        {symbol &&
          ROOM.carvings.map((c, i) => (
            <span
              key={i}
              className="absolute"
              style={{
                left: `${c.x}%`,
                top: `${c.y}%`,
                width: `${c.size}%`,
                aspectRatio: '1',
                transform: 'translate(-50%, -50%)',
                backgroundColor: 'rgba(60, 30, 12, 0.55)',
                WebkitMaskImage: `url(${symbol})`,
                maskImage: `url(${symbol})`,
                WebkitMaskSize: 'contain',
                maskSize: 'contain',
                WebkitMaskRepeat: 'no-repeat',
                maskRepeat: 'no-repeat',
                WebkitMaskPosition: 'center',
                maskPosition: 'center',
                // a lit lower edge makes it read as cut into the plaster
                filter: 'drop-shadow(0 1px 0 rgba(255, 210, 150, 0.35))',
              }}
            />
          ))}

        {/* 6. the centerpiece and its reflection on the floor */}
        {centerpiece && (
          <>
            <div
              className="absolute"
              style={{ left: '50%', bottom: `${100 - ROOM.floorY}%`, height: `${centerpiece.height}%`, aspectRatio: String(centerpiece.aspect || 1), transform: 'translateX(-50%)' }}
            >
              <div className="h-full w-full" style={shift(8)}>
                {centerpiece.component === 'baobab' ? (
                  <Baobab interactive src={centerpiece.src} bareSrc={centerpiece.bareSrc} className="h-full w-full" style={{ filter: `drop-shadow(0 0 26px ${palette.glowSoft})` }} />
                ) : centerpiece.component === 'orrery' ? (
                  // it stands on the floor, so no hover
                  <Orrery interactive className="h-full w-full" style={{ filter: `drop-shadow(0 0 18px ${palette.glowSoft})` }} />
                ) : (
                  <img
                    src={centerpiece.src}
                    alt=""
                    className="h-full w-full"
                    style={{
                      filter: `drop-shadow(0 0 26px ${palette.glowSoft})`,
                      animation: still || centerpiece.grounded ? undefined : 'room-hover 8s ease-in-out infinite',
                    }}
                  />
                )}
              </div>
            </div>
            <div className="absolute overflow-hidden" style={{ left: '50%', top: `${ROOM.floorY - 0.6}%`, height: `${centerpiece.height * 0.55}%`, aspectRatio: '1.8', transform: 'translateX(-50%)' }}>
              <CenterpieceImage
                centerpiece={centerpiece}
                className="absolute left-1/2 top-0"
                style={{
                  height: `${100 / 0.55}%`,
                  aspectRatio: String(centerpiece.aspect || 1),
                  transform: 'translateX(-50%) scaleY(-1)',
                  transformOrigin: 'top',
                  opacity: 0.3,
                  filter: 'blur(1.5px)',
                  WebkitMaskImage: 'linear-gradient(to bottom, #000 0%, transparent 32%)',
                  maskImage: 'linear-gradient(to bottom, #000 0%, transparent 32%)',
                }}
              />
            </div>
            {/* the centerpiece lights the floor around it */}
            <span
              className="absolute rounded-full"
              style={{
                left: '50%',
                top: `${ROOM.floorY}%`,
                width: '30%',
                height: '9%',
                transform: 'translate(-50%, -50%)',
                background: `radial-gradient(ellipse at center, ${palette.glowSoft} 0%, transparent 70%)`,
                mixBlendMode: 'screen',
              }}
            />
          </>
        )}

        {/* 7. drifting motes of light */}
        {!still && (
          <div className="absolute inset-0" style={shift(16)}>
            {MOTES.map((m) => (
              <span
                key={m.id}
                className="absolute rounded-full"
                style={{
                  left: `${m.x}%`,
                  top: `${m.y}%`,
                  width: m.size,
                  height: m.size,
                  background: motes[Math.floor(m.pick * motes.length)],
                  boxShadow: `0 0 ${m.size * 3}px ${motes[Math.floor(m.pick * motes.length)]}`,
                  '--drift': `${m.drift}px`,
                  animation: `room-mote ${m.duration}s linear ${m.delay}s infinite`,
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* soft edges, and a fade at the bottom into the wall below */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse 85% 90% at 50% 45%, transparent 60%, rgba(4,5,12,0.75) 100%)' }} />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[16%]" style={{ background: 'linear-gradient(to bottom, transparent, rgba(12,8,5,0.85))' }} />

      {centerpiece?.component === 'orrery' && <OrreryPanel />}
      {centerpiece?.component === 'baobab' && <BaobabPanel />}
      {children}
    </section>
  )
}
