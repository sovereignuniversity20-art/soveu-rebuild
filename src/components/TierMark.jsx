/**
 * Kamon-style circular sigils, one per membership tier — a visual system of
 * marks rather than a single reused icon, per the Japan's Clan Crests
 * reference on the mood board. Pure line art: gold stroke, transparent fill.
 */
const MARKS = {
  origins: (
    <>
      <circle cx="24" cy="24" r="19" fill="none" stroke="var(--color-gold)" strokeWidth="1.25" />
      <circle cx="24" cy="24" r="3" fill="var(--color-gold)" />
    </>
  ),
  rooted: (
    <>
      <circle cx="24" cy="24" r="19" fill="none" stroke="var(--color-gold)" strokeWidth="1.25" />
      <path d="M24 10 L24 38 M10 24 L38 24" stroke="var(--color-gold)" strokeWidth="1.25" />
      <circle cx="24" cy="24" r="6" fill="none" stroke="var(--color-gold)" strokeWidth="1.25" />
    </>
  ),
  vanguard: (
    <>
      <circle cx="24" cy="24" r="19" fill="none" stroke="var(--color-gold)" strokeWidth="1.25" />
      {Array.from({ length: 8 }).map((_, i) => {
        const angle = (i * Math.PI) / 4
        const x2 = 24 + 15 * Math.cos(angle)
        const y2 = 24 + 15 * Math.sin(angle)
        return <line key={i} x1="24" y1="24" x2={x2} y2={y2} stroke="var(--color-gold)" strokeWidth="1.25" />
      })}
      <circle cx="24" cy="24" r="5" fill="var(--color-onyx)" stroke="var(--color-gold)" strokeWidth="1.25" />
    </>
  ),
}

export default function TierMark({ tier, size = 48 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} role="img" aria-label={`${tier} mark`}>
      {MARKS[tier]}
    </svg>
  )
}
