import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * Safety shield (2026-12-11), Chemistry Module 9, base44 Screen 8: "Shield
 * icon protecting the reaction chamber." A gold shield settles in front of
 * a glowing flask (one slow fade, no flashing), with the screen's text.
 *
 * { type: 'safetyshield', text }
 */
export default function SafetyShield({ block }) {
  const still = usePrefersReducedMotion()
  return (
    <section
      aria-label={block.label}
      className="my-8 flex flex-col items-center rounded-sm border border-[var(--color-gold)]/35 bg-[radial-gradient(ellipse_at_50%_30%,#24205a,#0e0c2a_70%)] px-5 py-7 text-center"
    >
      <svg viewBox="0 0 120 120" className="h-32 w-32" aria-hidden="true">
        <path d="M50 26h20M53 26v22L36 86a6 6 0 0 0 5.5 8.5h37A6 6 0 0 0 84 86L67 48V26" fill="none" stroke="#f5e6d3" strokeOpacity="0.55" strokeWidth="3" strokeLinejoin="round" />
        <path d="M44 78h32l5 10H39z" fill="#8fa0ff" fillOpacity="0.45" />
        <path
          d="M60 14l34 13v28c0 23-15 38-34 46-19-8-34-23-34-46V27z"
          fill="rgba(232,200,121,0.14)"
          stroke="#e8c879"
          strokeWidth="3.5"
          strokeLinejoin="round"
          style={still ? undefined : { animation: 'shield-in 1.4s ease-out both', transformOrigin: '60px 60px', filter: 'drop-shadow(0 0 8px rgba(232,200,121,0.6))' }}
        />
      </svg>
      <p className="mt-4 whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">{block.text}</p>
    </section>
  )
}
