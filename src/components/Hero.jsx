import { motion } from 'framer-motion'
import heroBgVideo from '../assets/hero/video/hero-bg.mp4'

export default function Hero() {
  return (
    <section className="relative flex min-h-screen items-center overflow-hidden bg-[var(--color-onyx)] px-6 py-24">
      {/* spinning spiral-burst swirl removed 2026-11-23 (Hero's direct request:
          dragged/ran slow on mobile, along with Narrative's GifBurst pinwheel —
          see Narrative.jsx). Replaced 2026-11-27 with a looping video behind
          the headline (Hero's own clip -- flowing light-strands on black),
          same darken-for-legibility treatment the other section-background
          videos already use elsewhere on the site. */}
      {/* reserved for Hero's own figure-portrait image once produced */}
      {/* <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"><img src={heroPortrait} alt="" /></div> */}
      <video
        src={heroBgVideo}
        autoPlay
        loop
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        style={{ filter: 'brightness(0.75) saturate(1.05)' }}
      />
      {/* soft vignette so the headline stays legible over the video */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 45% 32% at 50% 55%, rgba(11,11,13,0.78), transparent 65%)' }}
      />

      <div className="relative mx-auto flex max-w-4xl flex-col items-center text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="font-[var(--font-display)] text-5xl font-semibold leading-[1.05] text-[var(--color-paper)] sm:text-6xl md:text-8xl"
        >
          Sovereignty begins with freedom of thought.
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="mt-8 max-w-xl text-lg text-[var(--color-titanium)] md:text-xl"
        >
          An education platform rooted in ancient wisdom, built for how we actually learn, connect, and grow, together.
        </motion.p>

        <motion.button
          type="button"
          // Plain scrollIntoView instead of href="#tiers" (2026-11-23,
          // still correct after the 2026-11-27 BrowserRouter switch):
          // a literal #tiers anchor is indistinguishable from a real
          // in-page hash link, which a scroll-restoration library or a
          // browser's own back/forward handling can fight with. The
          // explicit scrollIntoView call sidesteps that entirely. See
          // App.jsx for the router history.
          onClick={() => document.getElementById('tiers')?.scrollIntoView({ behavior: 'smooth' })}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.85 }}
          className="mt-10 inline-flex items-center rounded-sm bg-[var(--color-gold)] px-8 py-4 text-sm font-medium tracking-wide text-[var(--color-ink-on-gold)] transition-colors hover:bg-[var(--color-gold-bright)]"
        >
          Begin your path
        </motion.button>
      </div>
    </section>
  )
}
