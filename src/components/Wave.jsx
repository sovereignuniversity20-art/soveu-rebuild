/**
 * The soundwave/frequency line motif, used as an actual section divider
 * (structure) rather than a decorative border. Source: mood board
 * "soundwave / frequency forms."
 */
export default function Wave({ className = '' }) {
  return (
    <svg
      viewBox="0 0 1200 48"
      preserveAspectRatio="none"
      className={className}
      width="100%"
      height="48"
      aria-hidden="true"
    >
      <path
        d="M0 24 C 100 4, 200 44, 300 24 S 500 4, 600 24 S 800 44, 900 24 S 1100 4, 1200 24"
        fill="none"
        stroke="var(--color-onyx-2)"
        strokeWidth="1"
      />
      <path
        d="M0 24 C 150 10, 250 38, 400 24 S 650 8, 750 24 S 950 40, 1200 24"
        fill="none"
        stroke="var(--color-gold)"
        strokeWidth="0.75"
        opacity="0.35"
      />
    </svg>
  )
}
