/**
 * A faint, fixed film-grain layer over the whole page. Flat CSS gradients
 * (the Swirl rays, the texture-contrast panels) read as "clip art" partly
 * because they're perfectly smooth — real light and real photographs never
 * are. A low-opacity procedural noise texture (SVG feTurbulence, no image
 * asset needed) breaks that up site-wide without being visible as "a grain
 * effect" on its own.
 */
export default function Grain() {
  return (
    <svg
      aria-hidden="true"
      className="soveu-grain pointer-events-none fixed inset-0 z-50 h-full w-full opacity-[0.05] mix-blend-overlay"
    >
      <filter id="soveu-grain">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="100%" height="100%" filter="url(#soveu-grain)" />
    </svg>
  )
}
