/**
 * Kamon-style circular sigils for the three "Approaches to Learning" slides,
 * matching TierMark.jsx's visual system (thin gold stroke, transparent fill,
 * one distinct mark per concept rather than a shared icon).
 */
const MARKS = {
  cultural: (
    <>
      <circle cx="24" cy="24" r="19" fill="none" stroke="var(--color-gold)" strokeWidth="1.25" />
      {/* two interlocking arcs — commonality between separate traditions/practices */}
      <path d="M24 9 A15 15 0 0 1 24 39 A7.5 7.5 0 0 1 24 24 A7.5 7.5 0 0 0 24 9 Z" fill="none" stroke="var(--color-gold)" strokeWidth="1.1" />
      <circle cx="24" cy="16.5" r="2" fill="var(--color-gold)" />
      <circle cx="24" cy="31.5" r="2" fill="none" stroke="var(--color-gold)" strokeWidth="1" />
    </>
  ),
  land: (
    <>
      <circle cx="24" cy="24" r="19" fill="none" stroke="var(--color-gold)" strokeWidth="1.25" />
      {/* a sprouting root/seed form — physical connection to land, growth */}
      <path d="M24 32 L24 16" stroke="var(--color-gold)" strokeWidth="1.1" />
      <path d="M24 16 C19 16 16 20 15 25" stroke="var(--color-gold)" strokeWidth="1" fill="none" />
      <path d="M24 16 C29 16 32 20 33 25" stroke="var(--color-gold)" strokeWidth="1" fill="none" />
      <path d="M24 32 C20 32 17 34 16 37" stroke="var(--color-gold)" strokeWidth="1" fill="none" />
      <path d="M24 32 C28 32 31 34 32 37" stroke="var(--color-gold)" strokeWidth="1" fill="none" />
      <circle cx="24" cy="14" r="2" fill="var(--color-gold)" />
    </>
  ),
  tech: (
    <>
      <circle cx="24" cy="24" r="19" fill="none" stroke="var(--color-gold)" strokeWidth="1.25" />
      {/* network/circuit nodes — technology as connective passport, not a single device */}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2
        const x = 24 + 12 * Math.cos(angle)
        const y = 24 + 12 * Math.sin(angle)
        return <line key={`l-${i}`} x1="24" y1="24" x2={x} y2={y} stroke="var(--color-indigo-bright)" strokeWidth="1" opacity="0.7" />
      })}
      {[0, 1, 2, 3, 4].map((i) => {
        const angle = (i * 2 * Math.PI) / 5 - Math.PI / 2
        const x = 24 + 12 * Math.cos(angle)
        const y = 24 + 12 * Math.sin(angle)
        return <circle key={`c-${i}`} cx={x} cy={y} r="1.75" fill="var(--color-gold)" />
      })}
      <circle cx="24" cy="24" r="3" fill="var(--color-onyx)" stroke="var(--color-gold)" strokeWidth="1.1" />
    </>
  ),
}

export default function ApproachMark({ mark, size = 56 }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} role="img" aria-label={`${mark} mark`}>
      {MARKS[mark]}
    </svg>
  )
}
