import { useEffect, useRef, useState } from 'react'

/* A scaled model of a Meroë pyramid you can turn all the way around. Built from CSS 3D faces, no images needed.
 * Proportions: height 1.375 x base (a slope of about 70 degrees, the typical Meroitic angle). Small chapel on the east face. */
const BRICK = (tone) =>
  `repeating-linear-gradient(0deg, rgba(40,22,10,.55) 0 2px, transparent 2px 11px), repeating-linear-gradient(90deg, rgba(40,22,10,.35) 0 2px, transparent 2px 26px), linear-gradient(${tone}, ${tone})`

function Face({ a, B, H, tone }) {
  const L = Math.sqrt(H * H + (B / 2) ** 2)
  const th = (Math.atan(B / 2 / H) * 180) / Math.PI
  return (
    <div
      style={{
        position: 'absolute',
        left: -B / 2,
        top: -L,
        width: B,
        height: L,
        transformOrigin: '50% 100%',
        transform: `rotateY(${a}deg) translateZ(${B / 2}px) rotateX(${th}deg)`,
        clipPath: 'polygon(50% 0, 0 100%, 100% 100%)',
        background: BRICK(tone),
        backfaceVisibility: 'hidden',
      }}
    />
  )
}

function Box({ x, w, d, h, tone }) {
  const side = (t, style) => <div style={{ position: 'absolute', background: tone, ...style, transform: t, backfaceVisibility: 'hidden' }} />
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, transformStyle: 'preserve-3d', transform: `translate3d(${x}px,0,0)` }}>
      {side(`translate3d(${-d / 2}px,${-h}px,${w / 2}px)`, { width: d, height: h, filter: 'brightness(.95)' })}
      {side(`translate3d(${-d / 2}px,${-h}px,${-w / 2}px) rotateY(180deg)`, { width: d, height: h, filter: 'brightness(.7)' })}
      {side(`translate3d(${d / 2}px,${-h}px,${-w / 2}px) rotateY(90deg)`, {
        width: w,
        height: h,
        filter: 'brightness(1.05)',
        background: tone,
      })}
      {side(`translate3d(${-d / 2}px,${-h}px,${w / 2}px) rotateX(90deg)`, { width: d, height: w, transformOrigin: '0 0', filter: 'brightness(1.1)' })}
    </div>
  )
}

export default function KushPyramid({ size = 190, className = '', hint = true }) {
  const B = size
  const H = B * 1.375
  const [ry, setRy] = useState(-35)
  const [rx, setRx] = useState(-16)
  const drag = useRef(null)
  const auto = useRef(true)
  const raf = useRef(0)

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    let last = performance.now()
    const tick = (t) => {
      const dt = t - last
      last = t
      if (auto.current) setRy((v) => v + dt * 0.012)
      raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf.current)
  }, [])

  const down = (e) => {
    auto.current = false
    drag.current = { x: e.clientX, y: e.clientY, ry, rx }
    e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  const move = (e) => {
    const d = drag.current
    if (!d) return
    setRy(d.ry + (e.clientX - d.x) * 0.6)
    setRx(Math.max(-60, Math.min(-2, d.rx + (e.clientY - d.y) * 0.3)))
  }
  const up = () => (drag.current = null)

  return (
    <div
      className={`relative select-none ${className}`}
      style={{ width: '100%', height: H * 1.35, perspective: 1100, touchAction: 'none', cursor: 'grab' }}
      data-noswipe
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      role="img"
      aria-label="A 3D scaled model of a Meroë pyramid. Drag to turn it around."
    >
      <div style={{ position: 'absolute', left: '50%', top: '78%', width: 0, height: 0, transformStyle: 'preserve-3d', transform: `rotateX(${rx}deg) rotateY(${ry}deg)` }}>
        <div
          style={{
            position: 'absolute',
            left: -B * 1.1,
            top: -B * 1.1,
            width: B * 2.2,
            height: B * 2.2,
            transform: 'rotateX(90deg)',
            background: 'radial-gradient(circle, #8a5a30 0%, #5a3a1f 55%, rgba(30,18,10,0) 72%)',
          }}
        />
        <Face a={0} B={B} H={H} tone="#c08350" />
        <Face a={90} B={B} H={H} tone="#a56c3f" />
        <Face a={180} B={B} H={H} tone="#7e4f2c" />
        <Face a={270} B={B} H={H} tone="#b27646" />
        <Box x={B / 2 + B * 0.1} w={B * 0.42} d={B * 0.2} h={B * 0.32} tone="#e6d2a4" />
      </div>
      {hint && <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-xs text-[#f1e3c6]/70">Drag to turn it all the way around</p>}
    </div>
  )
}
