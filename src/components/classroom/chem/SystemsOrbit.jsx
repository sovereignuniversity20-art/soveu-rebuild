import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from '../MediaBlocks'
import SystemIcon from './SystemIcons'

/**
 * Systems orbit (2026-12-10), Chemistry Module 6. Base44 Screen 1: "Icons for
 * each system float in and connect with glowing lines." Base44 Screen 8:
 * "Silhouette of a learner surrounded by system icons." Same drawing, two
 * centres. The icons drift in one by one when the block scrolls into view,
 * then the lines draw in; no flashing, and still for reduced motion.
 *
 * { type: 'systemsorbit', center: 'spark' | 'learner', label, nodes: [{ icon, label }] }
 */
export default function SystemsOrbit({ block }) {
  const still = usePrefersReducedMotion()
  const ref = useRef(null)
  const [on, setOn] = useState(still)
  useEffect(() => {
    if (still || !ref.current) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setOn(true), io.disconnect()), { threshold: 0.35 })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [still])

  const nodes = block.nodes || []
  const R = 34 // ring radius, % of the square
  const pos = nodes.map((_, i) => {
    const a = (-90 + (360 / nodes.length) * i) * (Math.PI / 180)
    return { x: 50 + R * Math.cos(a), y: 50 + R * Math.sin(a) }
  })
  const t = (ms) => (still ? '0ms' : `${ms}ms`)

  return (
    <figure ref={ref} className="my-8" aria-label={block.label}>
      <div className="relative mx-auto aspect-square w-full max-w-[24rem] text-[var(--color-gold)]">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <defs>
            <filter id="orbit-glow" x="-50%" y="-50%" width="200%" height="200%">
              <feGaussianBlur stdDeviation="0.8" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <g fill="none" stroke="#e8c879" strokeWidth="0.45" filter="url(#orbit-glow)">
            {pos.map((p, i) => {
              const q = pos[(i + 1) % pos.length]
              return (
                <g key={i}>
                  <line
                    x1="50"
                    y1="50"
                    x2={p.x}
                    y2={p.y}
                    pathLength="1"
                    strokeDasharray="1"
                    style={{ strokeDashoffset: on ? 0 : 1, opacity: on ? 0.75 : 0, transition: `stroke-dashoffset 700ms ease ${t(900 + i * 120)}, opacity 300ms ease ${t(900 + i * 120)}` }}
                  />
                  <line
                    x1={p.x}
                    y1={p.y}
                    x2={q.x}
                    y2={q.y}
                    pathLength="1"
                    strokeDasharray="1"
                    style={{ strokeDashoffset: on ? 0 : 1, opacity: on ? 0.4 : 0, transition: `stroke-dashoffset 700ms ease ${t(1500 + i * 120)}, opacity 300ms ease ${t(1500 + i * 120)}` }}
                  />
                </g>
              )
            })}
          </g>
        </svg>
        {/* centre */}
        <div
          className="absolute left-1/2 top-1/2 flex h-[26%] w-[26%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--color-gold)]/60 bg-[#14112e] shadow-[0_0_30px_rgba(232,200,121,0.35)]"
          style={{ opacity: on ? 1 : 0, transition: `opacity 600ms ease ${t(0)}` }}
        >
          <SystemIcon name={block.center || 'spark'} className="h-[60%] w-[60%]" />
        </div>
        {nodes.map((n, i) => (
          <div
            key={n.label}
            className="absolute flex w-[24%] -translate-x-1/2 -translate-y-1/2 flex-col items-center"
            style={{
              left: `${pos[i].x}%`,
              top: `${pos[i].y}%`,
              opacity: on ? 1 : 0,
              transform: `translate(-50%, -50%) translateY(${on ? 0 : 14}px)`,
              transition: `opacity 600ms ease ${t(200 + i * 140)}, transform 800ms ease ${t(200 + i * 140)}`,
            }}
          >
            <span className="flex aspect-square w-[70%] items-center justify-center rounded-full border border-[var(--color-gold)]/50 bg-[#0e0c2a]">
              <SystemIcon name={n.icon} className="h-[62%] w-[62%]" />
            </span>
            <span className="mt-1 text-center text-xs font-semibold leading-tight text-[var(--color-paper)]">{n.label}</span>
          </div>
        ))}
      </div>
    </figure>
  )
}
