import burstPinwheelAlpha from '../assets/burst-pinwheel-alpha.webp'

/**
 * Replaces the generated conic-gradient Swirl with Hero's own reference
 * animation: a looping white/grey pinwheel-aperture burst. Keeps the same
 * thin gold/indigo orbit rings and center void as the original Swirl so the
 * "room entry" motif still reads as part of the same system.
 *
 * Real transparency, not a blend-mode trick (fixed 2026-11-16): the source
 * gif has no alpha channel, just a black canvas behind white/grey blades, so
 * this used to render with mix-blend-mode: screen plus a solid backdrop div
 * behind it (needed so the blend had something to drop the black canvas
 * out against). That backdrop always had to be opaque somewhere to make the
 * trick work, and no shape/gradient tuning of it avoided dimming
 * NetworkTexture's already-very-faint mesh lines enough to read as a hard
 * black box — Hero flagged this directly. Real fix: converted the gif's own
 * luminance into a genuine per-frame alpha channel (black -> transparent,
 * bright -> opaque, which is mathematically what screen-blending against
 * black already did) and re-encoded it as an animated WebP
 * (`burst-pinwheel-alpha.webp`, 100 frames, Pillow). No backdrop, no blend
 * mode, no stacking-context workaround needed any more — it's just a normal
 * transparent image now.
 */
export default function GifBurst({ size = 480, className = '', dim = false }) {
  const imgOpacity = dim ? 0.5 : 1
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: size, height: size }} aria-hidden="true">
      <img
        src={burstPinwheelAlpha}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'contain',
          opacity: imgOpacity,
        }}
      />
      <svg viewBox="0 0 480 480" width={size} height={size} className="absolute inset-0" style={{ opacity: dim ? 0.6 : 1 }}>
        <circle cx="240" cy="240" r="150" fill="none" stroke="var(--color-gold)" strokeWidth="0.75" opacity="0.4" />
        <circle cx="240" cy="240" r="190" fill="none" stroke="var(--color-indigo-bright)" strokeWidth="0.75" opacity="0.5" />
      </svg>
      <div
        className="absolute rounded-full"
        style={{
          width: size * 0.26,
          height: size * 0.26,
          background: 'var(--color-onyx)',
          boxShadow: '0 0 40px 10px rgba(201,162,75,0.15), 0 0 70px 24px rgba(116,120,201,0.1)',
          opacity: dim ? 0.6 : 1,
        }}
      />
    </div>
  )
}
