/**
 * The vertical fin / mesh-curtain facade texture, from the second
 * architecture reference. A quiet background layer distinct from the
 * circular cosmic motifs, giving the brutalist/structural half of the
 * brief its own touchpoint.
 */
export default function FinPattern({ className = '', opacity = 0.12 }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        opacity,
        backgroundImage:
          'repeating-linear-gradient(90deg, var(--color-titanium) 0px, var(--color-titanium) 1px, transparent 1px, transparent 9px)',
        maskImage: 'linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)',
        WebkitMaskImage: 'linear-gradient(to bottom, transparent, black 30%, black 70%, transparent)',
      }}
    />
  )
}
