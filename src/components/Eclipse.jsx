import { motion, useReducedMotion } from 'framer-motion'

/**
 * The hero's orbital/eclipse motif: a dark disk with a gold accretion ring,
 * encircled by thin orbit rings — drawn in once on load (an orchestrated
 * moment, not scattered animation), then the outer ring drifts slowly.
 *
 * Source: the "eclipse / black hole" and "orbital ring diagram" references
 * on the mood board (see project plan, Mood board content section).
 */
export default function Eclipse({ size = 420 }) {
  const reduceMotion = useReducedMotion()
  const draw = {
    hidden: { pathLength: 0, opacity: 0 },
    visible: (i) => ({
      pathLength: 1,
      opacity: 1,
      transition: { pathLength: { duration: 1.4, delay: i * 0.25, ease: 'easeInOut' }, opacity: { duration: 0.4, delay: i * 0.25 } },
    }),
  }

  return (
    <motion.svg
      viewBox="0 0 420 420"
      width={size}
      height={size}
      initial="hidden"
      animate="visible"
      role="img"
      aria-label="A dark disk eclipsed by a gold ring, encircled by orbiting lines"
    >
      <title>Eclipse and orbit motif</title>
      {/* outer orbit rings, drawn in, then the outermost drifts */}
      <motion.ellipse
        cx="210" cy="210" rx="195" ry="70"
        fill="none" stroke="var(--color-titanium)" strokeWidth="0.75" opacity="0.5"
        variants={draw} custom={0}
        style={{ transformOrigin: '210px 210px' }}
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={reduceMotion ? undefined : { rotate: { duration: 90, repeat: Infinity, ease: 'linear' } }}
      />
      <motion.ellipse
        cx="210" cy="210" rx="150" ry="150"
        fill="none" stroke="var(--color-indigo-bright)" strokeWidth="0.75" opacity="0.4"
        variants={draw} custom={1}
      />
      <motion.ellipse
        cx="210" cy="210" rx="110" ry="40"
        fill="none" stroke="var(--color-titanium)" strokeWidth="0.75" opacity="0.5"
        variants={draw} custom={2}
        style={{ transformOrigin: '210px 210px' }}
      />

      {/* the eclipsed disk */}
      <motion.circle
        cx="210" cy="210" r="62"
        fill="var(--color-onyx)" stroke="var(--color-gold)" strokeWidth="2"
        variants={draw} custom={1.6}
      />
      {/* accretion glow, a thin bright ring just outside the disk */}
      <motion.circle
        cx="210" cy="210" r="70"
        fill="none" stroke="var(--color-gold-bright)" strokeWidth="1"
        variants={draw} custom={1.8}
      />
    </motion.svg>
  )
}
