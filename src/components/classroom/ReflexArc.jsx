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
              d="M486 58c-8-22 12-40 34-36 10-14 36-14 46 2 20-2 34 16 26 32 12 12 2 34-16 32-8 12-28 14-38 4-14 10-36 6-40-8-16 0-24-14-12-26z"
              fill="#efe3f8"
              stroke={BRAIN}
              strokeWidth="2"
            />
            <path d="M504 50c10 4 18-4 26 2M538 38c8 8 20 2 28 10M510 74c12-6 22 4 32-2M552 70c8 4 16-2 22 4" fill="none" stroke={BRAIN} strokeWidth="1.5" opacity="0.6" />
            <rect x="520" y="92" width="26" height="270" rx="13" fill="#f6ecd6" stroke="#b9975b" strokeWidth="2" />
            <path d="M525 250c6-6 10-2 8 4 2-6 8-6 8 0 0 6-6 6-8 2-2 4-8 4-8-6z" fill="#c9b48a" />
            <text x="556" y="204" fontSize="15" fill="#5a4a33" fontFamily="inherit">Spinal</text>
            <text x="556" y="222" fontSize="15" fill="#5a4a33" fontFamily="inherit">cord</text>
            <text x="470" y="44" fontSize="15" fill={BRAIN} textAnchor="end" fontFamily="inherit">Brain</text>
          </g>

          {/* The hot pan (handle to the left, out from under the arm) */}
          <g>
            <rect x="66" y="334" width="170" height="16" rx="5" fill="#2f2f2f" />
            <path d="M66 342 L14 336" stroke="#2f2f2f" strokeWidth="9" strokeLinecap="round" />
            {[78, 96].map((x, i) => (
              <path key={x} d={`M${x} 326c-7-7 7-12 0-19s7-12 0-19`} fill="none" stroke="#e4572e" strokeWidth="3" strokeLinecap="round">
                {animate && <animate attributeName="opacity" values="0.25;0.9;0.25" dur="1.4s" repeatCount="indefinite" begin={`${i * 0.4}s`} />}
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
                values="0 516 246;0 516 246;-11 516 246;-11 516 246;0 516 246"
                keyTimes="0;0.47;0.55;0.88;1"
              />
            )}
            {/* upper arm and forearm */}
            <path d="M512 246 L360 268" stroke={SKIN} strokeWidth="44" strokeLinecap="round" />
            <path d="M362 268 L204 304" stroke={SKIN} strokeWidth="34" strokeLinecap="round" />
            {/* hand: palm, four fingers resting on the pan, thumb */}
            <path d="M212 292 C 196 290, 170 296, 150 306 C 136 314, 132 326, 150 330 L 196 326 C 214 322, 222 304, 212 292 Z" fill={SKIN} />
            {[[150, 326, 112, 332], [152, 320, 110, 322], [154, 313, 114, 312], [158, 307, 122, 302]].map(([x1, y1, x2, y2]) => (
              <path key={`${x1}-${y1}`} d={`M${x1} ${y1} L${x2} ${y2}`} stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
            ))}
            <path d="M196 296 L176 280" stroke={SKIN} strokeWidth="11" strokeLinecap="round" />
            <path d="M512 246 L360 268 L204 304" fill="none" stroke={SKIN_DARK} strokeWidth="1" opacity="0.25" />
            {/* biceps: the muscle that pulls the hand away */}
            <ellipse cx="440" cy="240" rx="52" ry="13" fill="#b5654a" opacity="0.9" />

            <path id="reflex-sense" d="M116 326 C 200 326, 300 296, 380 282 C 440 272, 490 262, 532 258" fill="none" stroke={SENSE} strokeWidth="4" strokeLinecap="round" opacity={lit} />
            <path id="reflex-motor" d="M534 244 L 500 238 C 476 236, 456 236, 432 238" fill="none" stroke={MOTOR} strokeWidth="4" strokeLinecap="round" opacity={lit} />
          </g>
          <path id="reflex-brain" d="M533 256 L 533 100" fill="none" stroke={BRAIN} strokeWidth="4" strokeLinecap="round" strokeDasharray="2 8" opacity={lit} />

          {animate && (
            <>
              <Pulse path="reflex-sense" color={SENSE} keyTimes="0;0.04;0.28;1" show="0;0.04;0.28;0.3;1" />
              <Pulse path="reflex-motor" color={MOTOR} keyTimes="0;0.3;0.47;1" show="0;0.3;0.47;0.49;1" />
              <Pulse path="reflex-brain" color={BRAIN} keyTimes="0;0.3;0.72;1" show="0;0.3;0.72;0.74;1" />
            </>
          )}

          {/* "Ouch!" arrives last */}
          <text x="470" y="92" textAnchor="end" fontSize="24" fontWeight="700" fill={BRAIN} fontFamily="inherit" opacity={animate ? 0 : 1}>
            “Ouch!”
            {animate && <animate attributeName="opacity" dur={LOOP} repeatCount="indefinite" values="0;0;1;1;0" keyTimes="0;0.72;0.75;0.94;1" />}
          </text>

          <Marker n="1" x={124} y={270} color="#e4572e" />
          <Marker n="2" x={300} y={336} color={SENSE} />
          <Marker n="3" x={584} y={256} color={MOTOR} />
          <Marker n="4" x={440} y={204} color={MOTOR} />
          <Marker n="5" x={500} y={150} color={BRAIN} />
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
