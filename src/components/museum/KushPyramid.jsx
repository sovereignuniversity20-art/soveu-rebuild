import { useEffect, useRef, useState } from 'react'

/* A scaled model of a Meroë pyramid you can turn all the way around. Built from CSS 3D faces, no images needed.
 * Proportions: height 1.375 x base (a slope of about 70 degrees, the typical Meroitic angle). Small chapel on the east face. */
/* Stone: optional Midjourney texture on top (public/media/kush/pyramid/face.webp, chapel.webp); if the files are missing the CSS stone shows. */
const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .2  0 0 0 0 .13  0 0 0 0 .07  0 0 0 .55 0'/></filter><rect width='220' height='220' filter='url(%23n)'/></svg>\")"
const BRICK = (tone, tex) =>
  `${tex ? `url(/media/kush/pyramid/${tex}.webp) center/cover, ` : ''}${GRAIN}, repeating-linear-gradient(0deg, rgba(30,18,8,.5) 0 2px, transparent 2px 12px), repeating-linear-gradient(90deg, rgba(30,18,8,.22) 0 1px, transparent 1px 31px), linear-gradient(180deg, rgba(255,240,210,.18), rgba(0,0,0,.28)), linear-gradient(${tone}, ${tone})`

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
        background: BRICK(tone, 'face'),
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
            background: 'radial-gradient(circle, rgba(0,0,0,.5) 0%, rgba(0,0,0,.28) 40%, rgba(0,0,0,0) 68%)',
          }}
        />
        <Face a={0} B={B} H={H} tone="#bfa27a" />
        <Face a={90} B={B} H={H} tone="#9d8059" />
        <Face a={180} B={B} H={H} tone="#7a6246" />
        <Face a={270} B={B} H={H} tone="#ad9068" />
        <Box x={B / 2 + B * 0.1} w={B * 0.42} d={B * 0.2} h={B * 0.3} tone="#a58b66" />
      </div>
      {hint && <p className="pointer-events-none absolute inset-x-0 bottom-0 text-center text-xs text-[#f1e3c6]/70">Drag to turn it all the way around</p>}
    </div>
  )
}
