import { useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'
import { ORGANS } from './SystemWeb'

/**
 * Systems hub (2026-12-06), Human Body Module 7: "Muscles move, but systems
 * power them." The muscles sit in the middle, the System Web's own organ art
 * around them. Each line carries what that system gives the muscles (a
 * signal, oxygen, blood, fuel, cooling, something to pull on). Tap an organ
 * or its button to send it along the line and read what it does.
 *
 * Every word lives in the block:
 *   { type: 'systemhub', title, alt, center, intro,
 *     nodes: [{ id, label, system, gives, text }] }
 * Node ids reuse the System Web organs (brain, lungs, heart, stomach, skin)
 * plus 'bones', which has no clip yet and is drawn in code.
 */

const C = [200, 196]
const R = 146
const NODE = 30
const CENTER = 40
const BONE = { color: '#d8cdb4' }

function place(i, n) {
  const a = -Math.PI / 2 + (i * 2 * Math.PI) / n
  return [C[0] + R * Math.cos(a), C[1] + R * Math.sin(a)]
}

function BoneIcon({ x, y }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-35)`}>
      <circle r={NODE} cx="0" cy="0" fill="#3a3024" />
      <rect x="-15" y="-4" width="30" height="8" rx="3" fill="#efe6d2" />
      {[-15, 15].map((dx) => (
        <g key={dx}>
          <circle cx={dx} cy="-5" r="5.5" fill="#efe6d2" />
          <circle cx={dx} cy="5" r="5.5" fill="#efe6d2" />
        </g>
      ))}
    </g>
  )
}

export default function SystemHub({ block, Inline }) {
  const reduced = usePrefersReducedMotion()
  const nodes = block.nodes || []
  const [sel, setSel] = useState(null)
  const current = nodes.find((n) => n.id === sel)
  const center = ORGANS.muscles

  return (
    <section aria-label={block.title} className="my-6 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/40 p-4 md:p-5">
      {block.title && <h3 className="mb-3 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <div className="grid items-start gap-5">
        <svg viewBox="0 0 400 400" role="img" aria-label={block.alt} className="mx-auto block h-auto w-full max-w-lg">
          <defs>
            <clipPath id="hub-center"><circle cx={C[0]} cy={C[1]} r={CENTER} /></clipPath>
            {nodes.map((n, i) => {
              const [x, y] = place(i, nodes.length)
              return (
                <clipPath key={n.id} id={`hub-${n.id}`}><circle cx={x} cy={y} r={NODE} /></clipPath>
              )
            })}
          </defs>
          {nodes.map((n, i) => {
            const [x, y] = place(i, nodes.length)
            const color = (ORGANS[n.id] || BONE).color
            const on = sel === n.id
            const dx = C[0] - x
            const dy = C[1] - y
            const d = Math.hypot(dx, dy)
            const sx = x + (dx / d) * NODE
            const sy = y + (dy / d) * NODE
            const ex = C[0] - (dx / d) * CENTER
            const ey = C[1] - (dy / d) * CENTER
            return (
              <g key={`l-${n.id}`}>
                <line x1={sx} y1={sy} x2={ex} y2={ey} stroke={color} strokeWidth={on ? 5 : 2.5} strokeOpacity={sel && !on ? 0.35 : 0.9} strokeDasharray={on ? 'none' : '5 4'} />
                {on && !reduced && (
                  <circle r="6" fill="#fff" stroke={color} strokeWidth="2">
                    <animateMotion dur="1.4s" repeatCount="indefinite" path={`M${sx},${sy} L${ex},${ey}`} />
                  </circle>
                )}
                {on && reduced && <circle cx={(sx + ex * 2) / 3} cy={(sy + ey * 2) / 3} r="6" fill="#fff" stroke={color} strokeWidth="2" />}
              </g>
            )
          })}
          <g>
            <circle cx={C[0]} cy={C[1]} r={CENTER + 4} fill={center.color} />
            <image href={center.image} x={C[0] - CENTER} y={C[1] - CENTER} width={CENTER * 2} height={CENTER * 2} preserveAspectRatio="xMidYMid slice" clipPath="url(#hub-center)" />
            <rect x={C[0] - 38} y={C[1] + CENTER - 6} width="76" height="22" rx="4" fill={center.color} />
            <text x={C[0]} y={C[1] + CENTER + 10} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">{block.center}</text>
          </g>
          {nodes.map((n, i) => {
            const [x, y] = place(i, nodes.length)
            const color = (ORGANS[n.id] || BONE).color
            const on = sel === n.id
            const dx = C[0] - x
            const dy = C[1] - y
            const d = Math.hypot(dx, dy)
            const mx = x + (dx / d) * (NODE + (d - NODE - CENTER) / 2)
            const my = y + (dy / d) * (NODE + (d - NODE - CENTER) / 2)
            const w = Math.max(40, n.gives.length * 6.4 + 14)
            return (
              <g key={`p-${n.id}`}>
                <rect x={mx - w / 2} y={my - 10} width={w} height="20" rx="10" fill="#14161c" stroke={color} strokeOpacity={sel && !on ? 0.4 : 1} />
                <text x={mx} y={my + 4.5} textAnchor="middle" fontSize="12" fontWeight="600" fill="#f4efe4" opacity={sel && !on ? 0.5 : 1}>{n.gives}</text>
              </g>
            )
          })}
          {nodes.map((n, i) => {
            const [x, y] = place(i, nodes.length)
            const organ = ORGANS[n.id]
            const color = (organ || BONE).color
            const on = sel === n.id
            return (
              <g
                key={n.id}
                role="button"
                tabIndex={0}
                aria-label={n.label}
                aria-pressed={on}
                onClick={() => setSel(on ? null : n.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    setSel(on ? null : n.id)
                  }
                }}
                className="cursor-pointer focus:outline-none"
              >
                <circle cx={x} cy={y} r={NODE + (on ? 5 : 3)} fill={color} />
                {organ ? (
                  <image href={organ.image} x={x - NODE} y={y - NODE} width={NODE * 2} height={NODE * 2} preserveAspectRatio="xMidYMid slice" clipPath={`url(#hub-${n.id})`} />
                ) : (
                  <BoneIcon x={x} y={y} />
                )}
                <text x={x} y={y + NODE + 17} textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#f4efe4" stroke="#14161c" strokeWidth="3" paintOrder="stroke">{n.label}</text>
              </g>
            )
          })}
        </svg>
        <div>
          <div className="flex flex-wrap gap-2">
            {nodes.map((n) => {
              const color = (ORGANS[n.id] || BONE).color
              const on = sel === n.id
              return (
                <button
                  key={n.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setSel(on ? null : n.id)}
                  className="rounded-sm px-3 py-1.5 text-sm font-medium"
                  style={on ? { background: color, color: '#14161c' } : { border: `1px solid ${color}`, color: '#f4efe4' }}
                >
                  {n.label}
                </button>
              )
            })}
          </div>
          <div className="mt-4 rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/60 p-4 text-base leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
            {current ? (
              <>
                <p className="font-semibold text-[var(--color-paper)]">{current.system}</p>
                <p className="mt-1"><Inline text={current.text} /></p>
              </>
            ) : (
              <p><Inline text={block.intro} /></p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
