import { motion, useReducedMotion } from 'framer-motion'

/**
 * The "entering a room" transition motif, built from the actual reference
 * GIF Hero shared: a rotating aperture/pinwheel of blade-like wedges (conic
 * gradient) with thin orbit arcs layered on top. Plays once as each section
 * scrolls into view: a fast multi-turn spin-open combined with a scale/fade
 * pop, not just a static flash. ~1 of 6 recurring moments down the page.
 */
export default function Swirl({ size = 480, className = '', dim = false }) {
  const reduceMotion = useReducedMotion()

  const rayMask = {
    maskImage: 'radial-gradient(circle, black 30%, transparent 72%)',
    WebkitMaskImage: 'radial-gradient(circle, black 30%, transparent 72%)',
  }

  // Gold ray layer: softened edges + a wide blurred bloom behind it, so the
  // rays read as light scatter rather than flat vector blades.
  const wedgeStyle = {
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    mixBlendMode: 'screen',
    filter: 'blur(1.5px)',
    background: `conic-gradient(from 0deg,
      rgba(232,200,116,0.08) 0deg 9deg,
      rgba(232,200,116,0.7) 9deg 16deg,
      rgba(232,200,116,0.06) 16deg 27deg,
      rgba(232,200,116,0.5) 27deg 34deg,
      rgba(232,200,116,0.05) 34deg 45deg,
      rgba(232,200,116,0.6) 45deg 52deg,
      rgba(232,200,116,0.06) 52deg 63deg,
      rgba(232,200,116,0.4) 63deg 70deg,
      rgba(232,200,116,0.05) 70deg 81deg,
      rgba(232,200,116,0.65) 81deg 88deg,
      rgba(232,200,116,0.06) 88deg 99deg,
      rgba(232,200,116,0.45) 99deg 106deg,
      transparent 106deg 360deg)`,
    ...rayMask,
  }

  // A second, offset ray pass in indigo — a faint cool fringe behind the gold,
  // the way a real lens catches a hint of chromatic color at the ray edges.
  const indigoFringeStyle = {
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    mixBlendMode: 'screen',
    filter: 'blur(3px)',
    opacity: 0.5,
    background: `conic-gradient(from 3deg,
      transparent 0deg 7deg,
      rgba(116,120,201,0.35) 7deg 14deg,
      transparent 14deg 25deg,
      rgba(116,120,201,0.28) 25deg 32deg,
      transparent 32deg 50deg,
      rgba(116,120,201,0.3) 50deg 57deg,
      transparent 57deg 79deg,
      rgba(116,120,201,0.22) 79deg 86deg,
      transparent 86deg 360deg)`,
    ...rayMask,
  }

  // Soft wide bloom sitting behind both ray layers, diffusing the whole
  // thing into a glow rather than a hard-edged graphic.
  const bloomStyle = {
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    background: 'radial-gradient(circle, rgba(232,200,116,0.35) 0%, rgba(116,120,201,0.12) 38%, transparent 68%)',
    filter: 'blur(18px)',
    mixBlendMode: 'screen',
  }

  return (
    <div
      className={`relative flex items-center justify-center ${className}`}
      style={{ width: size, height: size, opacity: dim ? 0.5 : 1 }}
      aria-hidden="true"
    >
      <motion.div
        style={{ position: 'relative', width: size, height: size }}
        initial={{ rotate: -40, scale: 0.6, opacity: 0 }}
        whileInView={
          reduceMotion
            ? { opacity: 1, scale: 1, rotate: 0 }
            : { rotate: 400, scale: 1, opacity: 1 }
        }
        viewport={{ once: true, amount: 0.5 }}
        transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <div style={bloomStyle} />
        <div style={indigoFringeStyle} />
        <div style={wedgeStyle} />
      </motion.div>
      <svg viewBox="0 0 480 480" width={size} height={size} className="absolute inset-0">
        <motion.circle
          cx="240" cy="240" r="150" fill="none" stroke="var(--color-gold)" strokeWidth="0.75" opacity="0.4"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.2, delay: 0.3 }}
        />
        <motion.circle
          cx="240" cy="240" r="190" fill="none" stroke="var(--color-indigo-bright)" strokeWidth="0.75" opacity="0.5"
          initial={{ pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 1.2, delay: 0.5 }}
        />
      </svg>
      <div
        className="absolute rounded-full"
        style={{
          width: size * 0.26,
          height: size * 0.26,
          background: 'var(--color-onyx)',
          boxShadow: '0 0 40px 10px rgba(201,162,75,0.15), 0 0 70px 24px rgba(116,120,201,0.1)',
        }}
      />
    </div>
  )
}
