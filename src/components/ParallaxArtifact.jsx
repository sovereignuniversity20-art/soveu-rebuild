import { motion, useScroll, useTransform } from 'framer-motion'

/**
 * A single artifact-photo cutout (British Museum pieces, background removed
 * via rembg 2026-11-16) that drifts at a fraction of normal scroll speed,
 * the same technique behind Wix's "scroll effects" on sovereignuniv.com
 * (the floating toy robot / drill-rig renders on the Approaches to
 * Education and Philosophy pages) — built here with Framer Motion's
 * useScroll + useTransform instead of Wix's built-in panel.
 *
 * `depth` controls how far the layer travels relative to the page scroll:
 * a small value reads as "far away, barely moving"; a larger value reads
 * as "closer, drifting more" — stacking two or more artifacts with
 * different depth values in the same section is what sells real parallax
 * depth rather than one element sliding on its own.
 *
 * Fixed 2026-11-16: `y` used to be a *percentage* (`-${depth*100}%` to
 * `${depth*100}%`), which Framer/CSS resolves against the element's own
 * bounding box, not the scroll distance — these cutouts are only ~180-260px
 * tall, so even "16%" of that is a ~20px total swing across the ENTIRE
 * section scroll. Confirmed directly via getBoundingClientRect() at 8 scroll
 * steps: the images genuinely only moved a few px per tick, which reads as
 * "stable, not actually moving" exactly as Hero described, even though the
 * mechanism was technically working. Switched `y` to raw pixel values, sized
 * independently of the image's own dimensions, so `depth` now means "pixels
 * of drift per normalized scroll-progress unit" — depth 150 gives a 300px
 * total swing (-150px to +150px) across the section's full scroll range,
 * which is large enough to read as genuine, continuous movement rather than
 * a barely-perceptible wobble.
 *
 * `targetRef` must be the ref of the scrolling container this layer's
 * motion is scoped to (usually the enclosing <section>), so the drift
 * plays out entirely within that section instead of across the whole page.
 *
 * `axis` (added 2026-11-16 for the Approaches to Learning photos): 'y'
 * (default) drifts the layer vertically, same as the British Museum
 * artifacts; 'x' drifts it horizontally instead, for images meant to read
 * as drifting in from a side rather than floating up/down.
 *
 * `filter` (added 2026-11-16, same day): overrides the default tint filter
 * entirely. Added because Hero asked for the Approaches to Learning photos
 * to read brighter/clearer than the deeply dimmed British Museum artifact
 * treatment — a lighter filter string can be passed per-use instead of the
 * component only offering "full default tint" or "no tint at all".
 */
export default function ParallaxArtifact({
  src,
  alt,
  depth = 150,
  targetRef,
  className = '',
  opacity = 0.32,
  tint = true,
  axis = 'y',
  filter,
}) {
  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ['start end', 'end start'],
  })

  const offsetValue = useTransform(scrollYProgress, [0, 1], [-depth, depth])

  return (
    <motion.img
      src={src}
      alt={alt}
      draggable={false}
      style={{
        [axis]: offsetValue,
        opacity,
        // Desaturate + warm the full-color photos toward the site's
        // onyx/gold register so they read as ambient depth, not literal
        // photographs competing with the foreground text — unless a
        // brighter `filter` override was passed in.
        filter: filter ?? (tint ? 'grayscale(0.55) sepia(0.25) brightness(0.9)' : undefined),
      }}
      className={`pointer-events-none absolute select-none ${className}`}
    />
  )
}
