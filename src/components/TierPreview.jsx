import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'

import originsIcon from '../assets/tier-icons/origins-icon.webp'
import rootedIcon from '../assets/tier-icons/rooted-icon.webp'
import vanguardIcon from '../assets/tier-icons/vanguard-icon.webp'

import originsBgVideo from '../assets/tier-backgrounds/video/origins-bg.mp4'
import rootedBgVideo from '../assets/tier-backgrounds/video/rooted-bg.mp4'
import vanguardBgVideo from '../assets/tier-backgrounds/video/vanguard-bg.mp4'

const TIER_ICONS = {
  origins: originsIcon,
  rooted: rootedIcon,
  vanguard: vanguardIcon,
}

/* Backgrounds switched from static cosmos stills to Hero's own looping
 * video clips (2026-11-23). Each tier's clip length is whatever Hero sent
 * (25s / 59s / 11s); the <video> loops natively so the run length doesn't
 * matter to the loop itself. */
const TIER_BACKGROUND_VIDEOS = {
  origins: originsBgVideo,
  rooted: rootedBgVideo,
  vanguard: vanguardBgVideo,
}

/* Per-image mute levels (2026-11-16): the plexus still (Origins) and the gold
 * light-streak still (Vanguard) are already dark-keyed source photos, so a
 * moderate brightness cut is enough. The root/branch still (Rooted) is a
 * high-key, mostly-light-grey photo — the same brightness cut left it far
 * too bright for the white/gold text to sit on, so it needs a much heavier
 * cut plus a tighter crop toward its darker lower-left corner. */
const BACKGROUND_FILTERS = {
  origins: 'opacity-80 brightness-[0.45] saturate-[0.75]',
  rooted: 'opacity-85 brightness-[0.18] contrast-[1.15] saturate-[0.4]',
  vanguard: 'opacity-70 brightness-[0.35] saturate-[0.65]',
}

/**
 * Scroll-reveal treatment (option 4 from the 2026-11-14 "sliding/animating
 * assets" discussion) — the equivalent of the card-reveal feel on Wix's
 * "Sovereign University Classrooms" carousel, built here as a staggered
 * fade-and-rise on each tier's icon/heading/copy as it scrolls into view,
 * rather than being static from page load. Applied to the icon, heading,
 * and copy together; the icon slot now renders Hero's own Midjourney
 * renders (see `TIER_ICONS` below), received and wired in 2026-11-16.
 *
 * `viewport={{ once: false }}` (changed 2026-11-16, Hero's direct request):
 * Framer Motion's `whileInView` defaults to replaying every time an element
 * crosses into view, but this was first built with `once: true`, which
 * plays the reveal a single time ever and then leaves the content visible
 * for good — reading as "it only flashes on first load" exactly as Hero
 * described, since scrolling away and back (or a page reload after it's
 * already been seen once per session) wouldn't replay it. `once: false`
 * makes every tier replay its fade-and-rise each time it re-enters the
 * viewport, on every scroll pass.
 */
const revealContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12 } },
}
const revealItem = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
}

/**
 * Eyebrow + body copy pulled verbatim 2026-11-14 from two screenshots of the
 * old Wix site's tier cards (text-only crop, then a fuller crop with Wix's
 * own card images). The Vanguard column's body copy originally duplicated
 * Origins' verbatim (a copy-paste leftover from the old Wix build) — Hero
 * supplied real, distinct Vanguard copy 2026-11-23, now in place below.
 * Vanguard's eyebrow fixed 2026-11-23 too (was duplicating Origins') with
 * Hero's own line: "Those who move ahead with purpose."
 */
const TIERS = [
  {
    key: 'origins',
    name: 'Origins',
    price: 'Free',
    tagline: 'Where knowledge begins.',
    description:
      'Origins is the open entry point into the Sovereign University ecosystem; a space for curiosity, reflection, and connection.',
  },
  {
    key: 'rooted',
    name: 'The Rooted Collective',
    // Price added 2026-11-25: kept at $99/month, the figure already live
    // here, since Hero's new full-length tier copy doc didn't specify a
    // Rooted Collective price at all (see project plan doc).
    price: '$99/month',
    tagline: 'Where Learning Takes Root.',
    location: 'In person in the St. Louis metro area',
    description:
      'The Rooted Collective is our community-centered learning experience for middle and high school scholars in and around the St. Louis metro area who thrive through connection, creativity, and real-world engagement.',
  },
  {
    key: 'vanguard',
    name: 'The Vanguard',
    // Corrected 2026-11-25 from $199/month: Hero's new tier copy doc gives
    // $200/month or $2,000/year for the virtual plan (plus a separate
    // $300/month St. Louis metro plan, surfaced on the full tier page
    // rather than this homepage card).
    price: '$200/month',
    tagline: 'Those who move ahead with purpose.',
    description:
      "The Vanguard is Sovereign University's flagship learning experience, a distributed microschool network designed for young people and families who are ready to move from exploration into intentional practice.",
  },
]
// `align` (left/right mirroring between tiers) was dropped 2026-11-27 when
// desktop switched from 3 stacked full-bleed rows to a 3-column grid (see
// below) -- a side-by-side comparison layout reads better uniform/centered
// than mirrored. Mobile still stacks, but plainly top-to-bottom, not
// alternating sides either.

export default function TierPreview() {
  return (
    <section id="tiers" className="relative border-y border-[var(--color-gold)]/25 bg-[var(--color-onyx)] px-6 py-20">
      <h2 className="relative mx-auto mb-4 max-w-5xl font-display text-4xl font-semibold text-[var(--color-paper)] md:text-6xl">
        Multiple paths to the same destination: <span className="text-[var(--color-gold)]">Sovereignty.</span>
      </h2>

      {/* Layout rebuilt 2026-11-27, Hero's direct request: the old design
          stacked all 3 tiers as full-bleed min-h-[70vh] rows (~210vh of
          scroll total) -- a visitor had to scroll through each one in turn
          to compare them. Hero's goal is explicit: "I need potential
          community members to be able to easily compare options," so
          desktop now renders all 3 as a single row of compact cards,
          visible together without scrolling past the section's own height.
          Mobile keeps the familiar single-column stack (still full-bleed
          background video per card, just no side-by-side comparison --
          there isn't screen width for it). */}
      <div className="relative mx-auto grid max-w-6xl gap-6 md:grid-cols-3 md:items-stretch md:gap-5">
        {TIERS.map((tier, i) => (
          // Wrapped in a Link 2026-11-25 (was a plain div): each tier card
          // now opens its own full landing page (/tiers/<key>, see
          // TierPage.jsx) per Hero's "Homepage cards link out" answer,
          // rather than only ever being a homepage preview.
          <Link
            to={`/tiers/${tier.key}`}
            key={tier.key}
            className={`group relative flex min-h-[70vh] flex-col items-start justify-center gap-6 overflow-hidden py-16 md:min-h-0 md:items-center md:justify-start md:gap-4 md:rounded-sm md:py-10 md:text-center ${
              /* Divider between tier rows (2026-11-23, replacing the removed
               * per-tier TextileTrim band): a plain gold gradient line that
               * fades to transparent at both edges, same masking idea as
               * TextileTrim but without the woven indigo texture — a quiet
               * separator rather than a hard rule. Skipped on the last tier
               * (nothing to separate it from below), and on desktop entirely
               * (2026-11-27): a grid of side-by-side cards has no "row
               * boundary" left to mark -- each card gets its own full border
               * instead, see md:border below. */
              i < TIERS.length - 1
                ? "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-[linear-gradient(to_right,transparent,var(--color-gold),transparent)] after:opacity-40 after:content-[''] md:after:hidden"
                : ''
            } md:border md:border-[var(--color-onyx-2)]`}
          >
            {/* Per-tier background (2026-11-16, replaced same-day): the
                generated NetworkTexture/GifBurst swirl is gone per Hero's
                direct request ("take the swirl off"). All three tiers now
                use Hero's own cosmos reference stills, each run through the
                same brightness/saturation mute plus the dark radial vignette
                below so the paper-white and gold text stays legible over
                dense photographic texture:
                - Origins: cosmos_830357510 — the plexus/network-line still,
                  the same image Hero pointed to as "the culture page"
                  background.
                - The Rooted Collective: cosmos_1949757322 — the root/branch
                  photo.
                - The Vanguard: cosmos_661673758 — the warm gold light-streak
                  still (muted harder since it runs brightest of the three). */}
            <video
              src={TIER_BACKGROUND_VIDEOS[tier.key]}
              autoPlay
              loop
              muted
              playsInline
              disablePictureInPicture
              disableRemotePlayback
              controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
              aria-hidden="true"
              tabIndex={-1}
              className={`pointer-events-none absolute inset-0 h-full w-full object-cover ${BACKGROUND_FILTERS[tier.key]}`}
            />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 50%, rgba(11,11,13,0.6), transparent 75%)' }}
            />
            <div className="pointer-events-none absolute inset-0 bg-[var(--color-onyx)]/35" />

            {/* Hero's own symbolic icon per tier (2026-11-16): the 3 Midjourney
                renders from the gold-line-art kamon prompts (replacing the old
                Doorway icon removed 2026-11-13). Source files had a near-black
                (not fully black) backdrop, so a plain color chroma-key would
                have left a faint square; converted to real alpha instead via a
                brightness ramp (fully transparent below ~22/255, fully opaque
                above ~58/255), which also cleanly preserves the anti-aliased
                edges of the linework. Box size unchanged from the reserved
                placeholder so nothing reflows. */}
            <motion.div
              variants={revealItem}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.4 }}
              className="relative z-10 h-[72px] w-[72px] shrink-0 md:h-12 md:w-12"
            >
              {/* Recolored gold -> indigo (2026-11-27, Hero's request) via a CSS
                  hue-rotate: these source webps carry real gold-hued pixels (not
                  grayscale, unlike hero-spiral-burst.webp), so no sepia pre-pass
                  is needed -- hue-rotate(196deg) alone lands squarely on
                  --color-indigo's own hue (measured ~236deg vs. the source gold's
                  ~40deg). Applied identically here and on TierPage.jsx so the
                  homepage preview and the explainer pages match. */}
              <img
                src={TIER_ICONS[tier.key]}
                alt=""
                className="h-full w-full object-contain [filter:hue-rotate(196deg)_saturate(1.1)_brightness(1.05)]"
              />
            </motion.div>

            <motion.div
              variants={revealContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: false, amount: 0.4 }}
              className="relative z-10 flex flex-col items-start md:items-center"
            >
              <div
                className="pointer-events-none absolute -inset-x-6 -inset-y-5"
                style={{ background: 'radial-gradient(ellipse 85% 85% at 50% 50%, rgba(11,11,13,0.6), transparent 72%)' }}
              />
              <motion.div variants={revealItem} className="flex items-center gap-3">
                <h3 className="font-display text-2xl font-semibold text-[var(--color-paper)] md:text-xl">
                  {tier.name}
                </h3>
              </motion.div>
              {tier.price && (
                <motion.p variants={revealItem} className="mt-2 text-xs tracking-wide text-[var(--color-gold)]">
                  {tier.price}
                </motion.p>
              )}
              {/* 2026-12-05: where the path meets, when it meets in person. */}
              {tier.location && (
                <motion.p variants={revealItem} className="mt-1 text-xs font-medium tracking-wide text-[var(--color-paper)]">
                  {tier.location}
                </motion.p>
              )}
              <motion.p
                variants={revealItem}
                className="mt-4 text-sm font-medium uppercase tracking-wide text-[var(--color-gold)] md:mt-3 md:text-xs"
              >
                {tier.tagline}
              </motion.p>
              {/* Desktop: md:line-clamp-4 (Tailwind v4 ships line-clamp built
                  in, no plugin needed) keeps every card the same rough
                  height regardless of how long its copy runs, so the 3-way
                  comparison stays visually even -- full copy is always one
                  tap away on the tier's own page. Mobile keeps the full,
                  unclamped paragraph as before. */}
              <motion.p
                variants={revealItem}
                className="mt-2 max-w-md text-base leading-relaxed text-[var(--color-titanium)] md:mt-2 md:max-w-none md:text-sm md:leading-snug md:line-clamp-4"
              >
                {tier.description}
              </motion.p>
              <span className="mt-5 hidden text-xs font-medium uppercase tracking-wide text-[var(--color-titanium)] underline-offset-4 group-hover:underline md:inline-block">
                Compare &amp; join &rarr;
              </span>
            </motion.div>
          </Link>
        ))}
      </div>
    </section>
  )
}
