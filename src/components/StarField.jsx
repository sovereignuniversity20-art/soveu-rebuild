import { useMemo } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'framer-motion'

function makeStars(count, seed) {
  // deterministic pseudo-random so the layout doesn't reshuffle on re-render
  let s = seed
  const rand = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    x: rand() * 100,
    y: rand() * 100,
    r: 1 + rand() * 1.6,
    delay: rand() * 10,
    duration: 4 + rand() * 6,
    twinkles: rand() < 0.35,
    indigo: rand() < 0.1,
  }))
}

/**
 * A restrained, fixed starfield behind the whole page: two layers drifting
 * at different scroll-linked speeds for real parallax depth. Most stars sit
 * still at a low, constant opacity; only a sparse subset (~1 in 3) actually
 * twinkles, each on its own random duration/delay so it reads as scattered
 * and organic rather than a synchronized shimmer. A small fraction are
 * tinted indigo instead of paper, for a quiet color pop in the field.
 */
export default function StarField() {
  const reduceMotion = useReducedMotion()
  const { scrollY } = useScroll()
  const yFar = useTransform(scrollY, (v) => v * 0.08)
  const yNear = useTransform(scrollY, (v) => v * 0.2)

  const far = useMemo(() => makeStars(80, 7), [])
  const near = useMemo(() => makeStars(38, 42), [])

  const Layer = ({ stars, y, animName, baseOpacity, peakOpacity }) => (
    <motion.div className="absolute inset-0 h-[400vh] w-full" style={{ y: reduceMotion ? 0 : y }}>
      {stars.concat(stars.map((st) => ({ ...st, y: st.y + 100 }))).map((st, i) => (
        <div
          key={i}
          className="absolute rounded-full"
          style={{
            left: `${st.x}%`,
            top: `${st.y}%`,
            width: st.r,
            height: st.r,
            background: st.indigo ? 'var(--color-indigo-bright)' : 'var(--color-paper)',
            opacity: reduceMotion || !st.twinkles ? baseOpacity : undefined,
            animation:
              reduceMotion || !st.twinkles
                ? undefined
                : `${animName} ${st.duration}s ease-in-out ${st.delay}s infinite`,
          }}
        />
      ))}
    </motion.div>
  )

  return (
    <div className="soveu-starfield pointer-events-none fixed inset-0 overflow-hidden">
      <style>{`
        @keyframes soveu-twinkle-far { 0%, 100% { opacity: 0.1; } 50% { opacity: 0.3; } }
        @keyframes soveu-twinkle-near { 0%, 100% { opacity: 0.18; } 50% { opacity: 0.55; } }
      `}</style>
      <Layer stars={far} y={yFar} animName="soveu-twinkle-far" baseOpacity={0.14} />
      <Layer stars={near} y={yNear} animName="soveu-twinkle-near" baseOpacity={0.22} />
    </div>
  )
}
