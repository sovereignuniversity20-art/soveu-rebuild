import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Ancient fire to modern lab flame (2026-12-10), Chemistry Module 5,
 * Kemistry thread screen: a clay furnace fire beside a lab burner's blue
 * flame, joined by an arrow. Flames sway gently (no flashing); still when
 * the scholar prefers reduced motion. Drawn in code.
 *
 * { type: 'firethread', title, text, left, right }
 */
function Flame({ colors, still, delay = 0 }) {
  return (
    <g style={still ? undefined : { transformOrigin: '50% 100%', transformBox: 'fill-box', animation: `flame-sway 2.6s ease-in-out ${delay}s infinite` }}>
      <path d="M0 0 C-14 -12 -12 -30 0 -52 C12 -30 14 -12 0 0 Z" fill={colors[0]} opacity="0.9" />
      <path d="M0 0 C-8 -8 -7 -20 0 -34 C7 -20 8 -8 0 0 Z" fill={colors[1]} />
    </g>
  )
}

export default function FireThread({ block, Inline }) {
  const still = usePrefersReducedMotion()
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <svg viewBox="0 0 320 150" className="mx-auto mt-3 h-auto w-full max-w-lg" role="img" aria-label={`${block.left} turning into ${block.right}`}>
        {/* Clay furnace */}
        <path d="M30 128 Q30 80 70 70 Q110 80 110 128 Z" fill="#8a5a3c" stroke="#3d2914" strokeWidth="2" />
        <path d="M54 128 Q54 104 70 100 Q86 104 86 128 Z" fill="#1a0f08" />
        <g transform="translate(70 124)">
          <Flame colors={['#e0603b', '#f3c46b']} still={still} />
        </g>
        <text x="70" y="146" textAnchor="middle" fontSize="10" fill="#f5e6d3">{block.left}</text>
        {/* Arrow */}
        <path d="M132 90 H184 M176 82 L188 90 L176 98" fill="none" stroke="#d4a574" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        {/* Lab burner */}
        <rect x="236" y="96" width="12" height="30" rx="2" fill="#9aa3ab" />
        <rect x="222" y="124" width="40" height="6" rx="2" fill="#9aa3ab" />
        <g transform="translate(242 96) scale(0.85)">
          <Flame colors={['#60a5fa', '#c4e3ff']} still={still} delay={0.4} />
        </g>
        <text x="242" y="146" textAnchor="middle" fontSize="10" fill="#f5e6d3">{block.right}</text>
      </svg>
      <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-[var(--color-paper)]/90">
        <Inline text={block.text} />
      </p>
    </section>
  )
}
