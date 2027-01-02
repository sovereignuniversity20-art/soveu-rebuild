import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react'

/*
 * Starry parallax backdrop for the Community Globe.
 * Layers move only by transform, driven by the globe's own rotation (no extra loop, no filters, no blend modes):
 *   deep space + Milky Way (slowest), far stars, nebula haze, near stars (fastest).
 * Stars are painted once to a tile, then tiled, so nothing is redrawn per frame.
 */
const TILE = 512

function makeTile(count, rMin, rMax, alpha, gold, seed) {
  const cv = document.createElement('canvas')
  cv.width = cv.height = TILE * 2
  const ctx = cv.getContext('2d')
  ctx.scale(2, 2)
  let s = seed
  const rnd = () => {
    s = (s * 1664525 + 1013904223) % 4294967296
    return s / 4294967296
  }
  for (let i = 0; i < count; i++) {
    const x = rnd() * TILE
    const y = rnd() * TILE
    const r = rMin + rnd() * (rMax - rMin)
    const warm = rnd() < gold
    ctx.beginPath()
    ctx.arc(x, y, r, 0, 6.283)
    ctx.fillStyle = warm ? `rgba(240,190,110,${alpha})` : `rgba(215,228,255,${alpha * (0.6 + rnd() * 0.4)})`
    ctx.fill()
    if (r > 1.3) {
      ctx.beginPath()
      ctx.arc(x, y, r * 3, 0, 6.283)
      ctx.fillStyle = warm ? 'rgba(240,190,110,.08)' : 'rgba(150,200,255,.08)'
      ctx.fill()
    }
  }
  return cv.toDataURL('image/png')
}

const GlobeBackdrop = forwardRef(function GlobeBackdrop({ reduce = false }, ref) {
  const far = useRef(null)
  const near = useRef(null)
  const haze = useRef(null)
  const band = useRef(null)

  useEffect(() => {
    if (far.current) far.current.style.backgroundImage = `url(${makeTile(95, 0.4, 1.0, 0.75, 0.05, 11)})`
    if (near.current) near.current.style.backgroundImage = `url(${makeTile(14, 1.2, 2.1, 0.95, 0.3, 77)})`
  }, [])

  useImperativeHandle(ref, () => ({
    update(r0, r1) {
      if (reduce) return
      const wrap = (v) => ((v % TILE) + TILE) % TILE
      if (far.current) far.current.style.transform = `translate3d(${-TILE + wrap(r0 * 0.6)}px,${-TILE + wrap(r1 * 0.6)}px,0)`
      if (near.current) near.current.style.transform = `translate3d(${-TILE + wrap(r0 * 2.6)}px,${-TILE + wrap(r1 * 2.6)}px,0)`
      const a = (r0 * Math.PI) / 180
      if (haze.current) haze.current.style.transform = `translate3d(${Math.sin(a) * 46}px,${Math.cos(a * 0.7) * 16 + r1 * 0.4}px,0)`
      if (band.current) band.current.style.transform = `rotate(-24deg) translate3d(${Math.sin(a) * 14}px,0,0)`
    },
  }))

  const big = { position: 'absolute', left: 0, top: 0, width: `calc(100% + ${TILE * 2}px)`, height: `calc(100% + ${TILE * 2}px)`, backgroundSize: `${TILE}px ${TILE}px`, willChange: 'transform' }

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" style={{ background: 'radial-gradient(120% 90% at 50% 45%, #0d1a2e 0%, #070b14 60%, #04060c 100%)' }}>
      {/* Milky Way band */}
      <div
        ref={band}
        style={{
          position: 'absolute',
          left: '-20%',
          top: '22%',
          width: '140%',
          height: '34%',
          transform: 'rotate(-24deg)',
          background: 'linear-gradient(180deg, transparent 0%, rgba(150,170,220,.07) 35%, rgba(200,185,230,.11) 50%, rgba(150,170,220,.07) 65%, transparent 100%)',
          willChange: 'transform',
        }}
      />
      <div ref={far} style={big} />
      {/* nebula haze, teal and violet */}
      <div
        ref={haze}
        style={{
          position: 'absolute',
          inset: '-10% -10%',
          background:
            'radial-gradient(38% 30% at 22% 28%, rgba(88,60,150,.30), transparent 70%), radial-gradient(36% 30% at 80% 72%, rgba(40,150,150,.24), transparent 70%), radial-gradient(30% 24% at 72% 22%, rgba(60,80,170,.20), transparent 70%)',
          willChange: 'transform',
        }}
      />
      <div ref={near} style={big} />
    </div>
  )
})

export default GlobeBackdrop
