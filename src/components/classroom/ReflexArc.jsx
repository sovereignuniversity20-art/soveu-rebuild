import { useRef, useState } from 'react'

import { Credit, MotionToggle, usePrefersReducedMotion } from './MediaBlocks'

/**
 * Animated reflex diagram (Module 2, 2026-12-02, Hero's request): a hand
 * touches a hot pan, a message races along a nerve to the spinal cord,
 * the spinal cord sends one straight back to the arm muscle, the hand pulls
 * away, and only then does a slower message reach the brain ("Ouch!").
 *
 * Original SoveU artwork drawn in SVG, so it's ours to use and adapt. The
 * motion is SMIL on a 5-second loop: it stops for reduced-motion users
 * (who see every path lit at once) and has a pause button. The numbered
 * markers match the step list under the diagram, which carries the
 * explanation as real text for screen readers and print.
 */
const SKIN = '#91603B'
const SKIN_DARK = '#6e4428'
const SENSE = '#d99a00' // message in from the skin
const MOTOR = '#d1495b' // message out to the muscle
const BRAIN = '#7b5ea7' // the slower message up to the brain
const LOOP = '5s'

function Pulse({ path, color, keyTimes, show }) {
  return (
    <circle r="7" fill={color} stroke="#fff" strokeWidth="2" opacity="0">
      <animateMotion dur={LOOP} repeatCount="indefinite" keyPoints="0;0;1;1" keyTimes={keyTimes} calcMode="linear">
        <mpath href={`#${path}`} />
      </animateMotion>
      <animate attributeName="opacity" dur={LOOP} repeatCount="indefinite" values="0;1;1;0;0" keyTimes={show} />
    </circle>
  )
}

function Marker({ n, x, y, color = '#2b2118' }) {
  return (
    <g aria-hidden="true">
      <circle cx={x} cy={y} r="13" fill="#fff" stroke={color} strokeWidth="2.5" />
      <text x={x} y={y + 5} textAnchor="middle" fontSize="14" fontWeight="700" fill={color} fontFamily="inherit">
        {n}
      </text>
    </g>
  )
}

export default function ReflexArc({ block }) {
  const reduced = usePrefersReducedMotion()
  const [paused, setPaused] = useState(false)
  const svgRef = useRef(null)
  const animate = !reduced

  function toggle() {
    const svg = svgRef.current
    if (!svg) return
    if (paused) svg.unpauseAnimations?.()
    else svg.pauseAnimations?.()
    setPaused((p) => !p)
  }

  const steps = block.steps || []
  const lit = reduced ? 1 : 0.35 // nerve paths: fully lit when there's no motion

  return (
    <figure>
      <div className="relative rounded-sm bg-white p-3">
        <svg
          ref={svgRef}
          viewBox="0 0 640 380"
          role="img"
          aria-labelledby="reflex-title reflex-desc"
          className="h-auto w-full"
        >
          <title id="reflex-title">{block.title || 'How a reflex works'}</title>
          <desc id="reflex-desc">{block.alt}</desc>

          {/* Brain and spinal cord */}
          <g>
            <path
              d="M478 56c-6-22 14-38 34-34 8-14 34-16 44-2 20-4 36 12 30 30 12 10 6 32-12 32-6 12-26 16-38 8-12 10-34 8-40-6-16 2-26-14-18-28z"
              fill="#efe3f8"
              stroke={BRAIN}
              strokeWidth="2"
            />
            <path d="M500 50c10 4 18-4 26 2M532 40c8 8 20 2 28 10M506 72c12-6 22 4 32-2M548 70c8 4 16-2 22 4" fill="none" stroke={BRAIN} strokeWidth="1.5" opacity="0.6" />
            <rect x="507" y="84" width="26" height="272" rx="13" fill="#f6ecd6" stroke="#b9975b" strokeWidth="2" />
            {/* gray matter where the reflex turns around */}
            <path d="M512 246c6-6 10-2 8 4 2-6 8-6 8 0 0 6-6 6-8 2-2 4-8 4-8-6z" fill="#c9b48a" />
            <text x="546" y="214" fontSize="15" fill="#5a4a33" fontFamily="inherit">Spinal cord</text>
            <text x="596" y="34" fontSize="15" fill={BRAIN} textAnchor="end" fontFamily="inherit">Brain</text>
          </g>

          {/* The pan */}
          <g>
            <rect x="48" y="320" width="158" height="18" rx="5" fill="#2f2f2f" />
            <path d="M206 329 L282 322" stroke="#2f2f2f" strokeWidth="9" strokeLinecap="round" />
            {[78, 118, 158].map((x) => (
              <path key={x} d={`M${x} 312c-8-8 8-14 0-22s8-14 0-22`} fill="none" stroke="#e4572e" strokeWidth="3" strokeLinecap="round">
                {animate && <animate attributeName="opacity" values="0.25;0.9;0.25" dur="1.4s" repeatCount="indefinite" begin={`${(x - 78) / 160}s`} />}
              </path>
            ))}
          </g>

          {/* Arm, hand, and the two nerves along it; rotates up as the hand pulls away */}
          <g>
            {animate && (
              <animateTransform
                attributeName="transform"
                type="rotate"
                dur={LOOP}
                repeatCount="indefinite"
                values="0 486 250;0 486 250;-10 486 250;-10 486 250;0 486 250"
                keyTimes="0;0.47;0.55;0.88;1"
              />
            )}
            <path d="M486 250 L320 262" stroke={SKIN} strokeWidth="46" strokeLinecap="round" />
            <path d="M322 262 L172 280" stroke={SKIN} strokeWidth="36" strokeLinecap="round" />
            <ellipse cx="132" cy="288" rx="44" ry="20" fill={SKIN} />
            <ellipse cx="150" cy="270" rx="16" ry="9" fill={SKIN} transform="rotate(-25 150 270)" />
            <path d="M486 250 L320 262 M322 262 L172 280" stroke={SKIN_DARK} strokeWidth="1" opacity="0.25" />
            {/* biceps: the muscle that pulls the hand away */}
            <ellipse cx="404" cy="240" rx="50" ry="14" fill="#b5654a" opacity="0.9" />

            <path id="reflex-sense" d="M96 294 C 200 300, 320 284, 470 268 L 516 262" fill="none" stroke={SENSE} strokeWidth="4" strokeLinecap="round" opacity={lit} />
            <path id="reflex-motor" d="M524 250 L 486 246 C 460 244, 440 240, 412 238" fill="none" stroke={MOTOR} strokeWidth="4" strokeLinecap="round" opacity={lit} />
          </g>
          <path id="reflex-brain" d="M520 252 L 520 92" fill="none" stroke={BRAIN} strokeWidth="4" strokeLinecap="round" strokeDasharray="2 8" opacity={lit} />

          {animate && (
            <>
              <Pulse path="reflex-sense" color={SENSE} keyTimes="0;0.04;0.28;1" show="0;0.04;0.28;0.3;1" />
              <Pulse path="reflex-motor" color={MOTOR} keyTimes="0;0.3;0.47;1" show="0;0.3;0.47;0.49;1" />
              <Pulse path="reflex-brain" color={BRAIN} keyTimes="0;0.3;0.72;1" show="0;0.3;0.72;0.74;1" />
            </>
          )}

          {/* "Ouch!" arrives last */}
          <text x="600" y="104" textAnchor="end" fontSize="22" fontWeight="700" fill={BRAIN} fontFamily="inherit" opacity={animate ? 0 : 1}>
            “Ouch!”
            {animate && <animate attributeName="opacity" dur={LOOP} repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;0.72;0.75;0.94;1" />}
          </text>

          <Marker n="1" x={92} y={252} color="#e4572e" />
          <Marker n="2" x={268} y={318} color={SENSE} />
          <Marker n="3" x={570} y={250} color={MOTOR} />
          <Marker n="4" x={404} y={204} color={MOTOR} />
          <Marker n="5" x={470} y={130} color={BRAIN} />
        </svg>
        {animate && <MotionToggle paused={paused} onToggle={toggle} />}
      </div>

      {steps.length > 0 && (
        <ol className="mt-3 space-y-1.5 text-sm leading-relaxed text-[var(--color-paper)]">
          {steps.map((step, i) => (
            <li key={i} className="flex gap-2.5">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[var(--color-gold)]/60 text-xs font-semibold text-[var(--color-gold)]">
                {i + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      )}
      {block.caption && <figcaption className="mt-2 text-sm text-[var(--color-titanium)]">{block.caption}</figcaption>}
      <Credit credit={block.credit} />
    </figure>
  )
}
