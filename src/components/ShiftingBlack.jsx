/**
 * The "animated/shifting solid black" counterpart to NetworkTexture: an
 * almost-imperceptibly drifting dark gradient, so the plain panels aren't
 * inert, without reading as a sparkle or a light show.
 */
export default function ShiftingBlack({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 ${className}`}
      style={{
        backgroundImage:
          'radial-gradient(ellipse 60% 50% at 30% 40%, var(--color-onyx-2) 0%, var(--color-onyx) 55%)',
        backgroundSize: '220% 220%',
        animation: 'soveu-drift 18s ease-in-out infinite alternate',
      }}
    >
      <style>{`
        @keyframes soveu-drift {
          0% { background-position: 0% 0%; }
          100% { background-position: 100% 100%; }
        }
      `}</style>
    </div>
  )
}
