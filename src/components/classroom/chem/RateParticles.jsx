import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Rate particles (2026-12-11), Chemistry Module 7, base44 Screen 1:
 * "Particles moving fast and slow with labels fading in." Two chambers of
 * the same particles, one cool and slow, one hot and fast; collisions flash
 * softly (no strobing). The science words fade in one by one once the
 * block is on screen. Still frame for reduced motion.
 *
 * { type: 'rateparticles', label, chambers: { slow, fast }, terms: [] }
 */
const N = 14
function seed(n, speed) {
  let s = 7
  const r = () => ((s = (s * 9301 + 49297) % 233280), s / 233280)
  return Array.from({ length: n }, () => {
    const a = r() * Math.PI * 2
    return { x: 10 + r() * 80, y: 10 + r() * 80, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, hit: 0 }
  })
}

function Chamber({ speed, label, tint, running }) {
  const ref = useRef(null)
  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const W = c.clientWidth
    const H = c.clientHeight
    c.width = W * dpr
    c.height = H * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    const ps = seed(N, speed)
    let raf = 0
    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      for (const p of ps) {
        if (running) {
          p.x += p.vx
          p.y += p.vy
          if (p.x < 4 || p.x > 96) p.vx *= -1
          if (p.y < 4 || p.y > 96) p.vy *= -1
        }
        p.hit = Math.max(0, p.hit - 0.04)
      }
      if (running)
        for (let i = 0; i < ps.length; i++)
          for (let j = i + 1; j < ps.length; j++) {
            const a = ps[i]
            const b = ps[j]
            if (Math.hypot(a.x - b.x, a.y - b.y) < 6) {
              ;[a.vx, b.vx] = [b.vx, a.vx]
              ;[a.vy, b.vy] = [b.vy, a.vy]
              a.hit = b.hit = 1
            }
          }
      for (const p of ps) {
        const x = (p.x / 100) * W
        const y = (p.y / 100) * H
        if (p.hit > 0) {
          ctx.globalAlpha = p.hit * 0.35
          ctx.fillStyle = '#f3d98f'
          ctx.beginPath()
          ctx.arc(x, y, 11, 0, 6.283)
          ctx.fill()
        }
        ctx.globalAlpha = 1
        ctx.fillStyle = tint
        ctx.beginPath()
        ctx.arc(x, y, 5, 0, 6.283)
        ctx.fill()
      }
      if (running) raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [speed, tint, running])
  return (
    <div className="flex-1">
      <canvas ref={ref} className="aspect-square w-full rounded-sm border border-[var(--color-gold)]/30 bg-[#0c0a1c]" aria-hidden="true" />
      <p className="mt-2 text-center text-base font-semibold text-[var(--color-paper)]">{label}</p>
    </div>
  )
}

export default function RateParticles({ block }) {
  const still = usePrefersReducedMotion()
  const ref = useRef(null)
  const [seen, setSeen] = useState(still)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(([e]) => {
      setVisible(e.isIntersecting)
      if (e.isIntersecting) setSeen(true)
    })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  const C = block.chambers || {}
  return (
    <figure ref={ref} className="my-8" aria-label={block.label}>
      <div className="flex gap-3">
        <Chamber speed={0.25} label={C.slow} tint="#9fb7d9" running={visible && !still} />
        <Chamber speed={1.3} label={C.fast} tint="#e8c879" running={visible && !still} />
      </div>
      <ul className="mt-4 flex flex-wrap justify-center gap-2" aria-label={block.termsLabel}>
        {(block.terms || []).map((t, i) => (
          <li
            key={t}
            className="rounded-full border border-[var(--color-gold)]/60 px-3 py-1 text-sm font-semibold text-[var(--color-gold)] shadow-[0_0_14px_rgba(232,200,121,0.25)]"
            style={{ opacity: seen ? 1 : 0, transform: `translateY(${seen ? 0 : 8}px)`, transition: still ? 'none' : `opacity 700ms ease ${600 + i * 450}ms, transform 700ms ease ${600 + i * 450}ms` }}
          >
            {t}
          </li>
        ))}
      </ul>
    </figure>
  )
}
