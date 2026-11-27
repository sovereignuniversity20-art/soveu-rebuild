import { useRef, useState } from 'react'
import ParallaxArtifact from './ParallaxArtifact'

import landTreeClimb from '../assets/approaches/land-tree-climb.webp'
// Swapped a third time 2026-11-22, per Hero's direct "change the farming
// pic one last time, keep same size and proportion": a third attachment,
// same canvas (1320x728) and same real-alpha-cutout format as the second,
// processed with the identical pipeline (crop to real alpha content bbox,
// 6px padding, 1200px max dimension) so the final display size/proportion
// matches what's already wired in (1200x594 here vs. 1200x614 before —
// no layout change needed).
import landGardenGroup from '../assets/approaches/land-garden-group-4.webp'
import techCadHouse from '../assets/approaches/tech-cad-house.webp'
// Swapped 2026-11-23 per Hero's direct "Replace the image of the girl with
// mask with the attached image" — a different mask design (a beaded bird
// motif rather than the triangular geometric one), same pose/cutout format.
// Real alpha transparency confirmed (corner alpha 0, full 0-255 range);
// cropped to its own content bbox (8px padding), resized to a 900px max
// dimension, same pipeline as the first mask photo.
import cultureMaskGirl from '../assets/approaches/culture-mask-girl-2.webp'

// Looping background video per slide (2026-11-22, Hero's 3 attached clips,
// matched to slide by the duration Hero gave for each: the ~10s dim-star/
// moons clip for Land, the ~20s wireframe-tunnel clip for Cultural (the same
// clip as the Pinterest reference image Hero sent alongside this request),
// and the ~7s swirling-energy-sphere clip for Tech. Re-encoded from Hero's
// original phone-export .mp4s: audio stripped (never used, just bytes) and
// re-compressed (libx264, crf 27) — land 1.7MB, tech 0.4MB, cultural 7MB
// (the one still worth a closer look before launch, being 20s of source
// footage). Rendered via a plain <video>, not ParallaxArtifact (which is
// built for <img> cutouts, not video sources).
import landBgVideo from '../assets/approaches/video/land-bg.mp4'
import culturalBgVideo from '../assets/approaches/video/cultural-bg.mp4'
import techBgVideo from '../assets/approaches/video/tech-bg.mp4'

const APPROACHES = [
  {
    key: 'cultural',
    name: 'Cultural Competence',
    body: "We approach our educational experiences as we do life, through the lens of Melanated and Indigenous peoples world-wide. In particular, exploring the areas of commonality between quantum physics and many Eastern/Indigenous spirituality practices and philosophies.",
  },
  {
    key: 'land',
    name: 'Land Stewardship',
    body: 'Agriculture studies encourages empowerment through an understanding of our physical connection to the Earth and the land. Tapping into our greatness by drawing parallels between the nature and magnitude of the physical world and the nature of greatness within us.',
  },
  {
    key: 'tech',
    name: 'Sovereignty through Technology',
    body: 'We understand technology as a passport to the future. We study and engage responsibly as to inspire creation and manufacturing over mere consumption. This is done through onboarding into Web3 technology such as Blockchain, but also A.I., Virtual Reality & Augmented Reality.',
  },
]

// Brighter, lighter-touch tint than the British Museum artifacts' deep
// desaturated treatment — these are living, present-day community photos,
// not ancient-object texture, so Hero asked for them to read clearly rather
// than as a dim ambient backdrop. Still used by Land Stewardship, which
// keeps its original in-flow photo/heading/body/photo treatment.
const BRIGHT_FILTER = 'grayscale(0.15) sepia(0.08) brightness(1.12) contrast(1.03)'

// Two-line display-type breaks for the oversized background title on the
// HeroBleedSlide layout — kept as an explicit map rather than derived from
// `approach.name` so the wrap points are deliberate, not whatever the
// browser happens to pick at a given viewport width.
const TITLE_LINES = {
  cultural: ['Cultural', 'Competence'],
  tech: ['Sovereignty', 'through Tech'],
  land: ['Land', 'Stewardship'],
}

/**
 * Full-bleed "hero photo behind oversized type" slide (2026-11-22), replacing
 * the earlier side-by-side photo-column/text-column layout per Hero's direct
 * follow-up: "make her image bleed or near bleed... title big behind her and
 * paragraph text in front/over the girl instead of under/over" — closer to
 * the Maya Ross reference card than the weather-app-style split column.
 *
 * Layering, back to front: a soft gold glow stands in for environment since
 * these are transparent-background cutouts, not scene photos; the photo
 * itself is sized taller than the slide and anchored to the top, so it
 * bleeds off the bottom edge rather than floating with room to spare; an
 * oversized two-line title sits IN FRONT of the photo (2026-11-22, per
 * Hero's direct follow-up — moved off the back layer it started on), its
 * top line bleeding past the slide's own top edge (cropped by
 * `overflow-hidden`, not padded away from it), with a drop shadow so it
 * reads clearly over whatever part of the photo it crosses; the body copy
 * sits in a small frosted panel overlaid directly on the lower part of the
 * photo, not below it in normal document flow.
 */
function HeroBleedSlide({ approach, image, alt, bgVideo }) {
  const lines = TITLE_LINES[approach.key] ?? [approach.name]

  return (
    <div className="relative flex min-h-[100vh] w-full shrink-0 snap-center flex-col items-center overflow-hidden bg-[var(--color-onyx)]">
      <video
        src={bgVideo}
        autoPlay
        loop
        muted
        playsInline
        disablePictureInPicture
        disableRemotePlayback
        controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-60"
      />

      <div
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{ background: 'radial-gradient(ellipse 60% 70% at 50% 42%, rgba(201,162,77,0.16), transparent 72%)' }}
      />
      <div className="pointer-events-none absolute inset-0 z-[1] bg-[var(--color-onyx)]/35" />

      <img
        src={image}
        alt={alt}
        className="absolute left-1/2 top-0 z-10 h-[116%] w-auto max-w-none -translate-x-1/2 object-contain drop-shadow-[0_28px_48px_rgba(0,0,0,0.55)] md:h-[122%]"
      />

      {/* Anton (2026-11-22): Hero's pick from a shortlist of Google Fonts for
          this specific oversized, in-front-of-the-photo treatment — Fraunces
          (the site's main display face) reads too soft/serif at this scale
          and job; Anton's ultra-bold condensed weight is built for exactly
          this kind of large, high-impact display type.
          Fixed later the same day: the title used to start above the
          slide's own top edge (a negative offset, cropped by
          `overflow-hidden`) as a deliberate Maya-Ross-style bleed — but once
          the title moved in FRONT of the photo that crop just hid real
          words rather than reading as a stylistic edge-bleed, and Hero
          flagged it directly ("still getting cut off") on an actual phone
          screenshot. Now starts safely inside the frame, in full, with a
          smaller size so two lines still fit comfortably above the photo. */}
      <div className="pointer-events-none absolute inset-x-0 top-[6%] z-20 flex flex-col items-center text-center font-[var(--font-impact)] uppercase leading-[0.86] tracking-tight text-[var(--color-paper)] drop-shadow-[0_6px_20px_rgba(0,0,0,0.65)] md:top-[5%]">
        {lines.map((line) => (
          <span key={line} className="text-[9.5vw] md:text-[5.5vw]">
            {line}
          </span>
        ))}
      </div>

      <div className="relative z-30 mt-auto mb-12 flex w-full justify-center px-6 md:mb-16">
        <div className="max-w-sm rounded-sm bg-[var(--color-onyx)]/60 px-5 py-4 backdrop-blur-sm md:max-w-md">
          <p className="text-sm leading-relaxed text-[var(--color-paper)] md:text-base">{approach.body}</p>
        </div>
      </div>
    </div>
  )
}

/**
 * Full-bleed horizontal-scroll section, three full-viewport slides (one per
 * approach). Per Hero's direction (2026-11-14): no scroll-jacking and no
 * peek-of-next sliver — normal vertical page-scroll is untouched, and
 * movement between slides happens only via the arrow controls, the dot
 * nav, or a native touch/trackpad swipe inside the track (free, since the
 * track uses CSS scroll-snap rather than anything hijacking the wheel).
 *
 * Reworked 2026-11-16 (sixth pass, same session) per Hero's direct
 * follow-up: the per-slide `ApproachMark` sigil icons are gone entirely
 * (Hero: "get rid of the icon/logos"); every photo is bigger and brighter
 * (a new `BRIGHT_FILTER`, much lighter than the British Museum artifacts'
 * deep desaturated tint, plus higher opacity across the board); and the
 * images now sit in normal document flow immediately before/after the text
 * with negative margins pulling them in close, rather than floating at a
 * comfortable distance from it — the goal (Hero's words) is text and image
 * reading as "one complete story," not two separate layered elements.
 *
 * Land Stewardship specifically: the tree-climbing photo now sits directly
 * above the heading, sized and margin-pulled so its bottom edge nearly
 * touches the heading's top; the garden-group photo sits directly below
 * the body copy with the same tight, nearly-touching treatment — both via
 * plain in-flow wrapper boxes (not the old absolutely-positioned corner
 * placement), so the vertical stack reads as one continuous unit: photo,
 * heading, body, photo. Unchanged as of 2026-11-22 per Hero's explicit
 * "I like the current layout of land stewardship" — this slide is queued
 * for refinement, not the full-bleed rebuild below.
 *
 * Cultural Competence and Sovereignty through Technology rebuilt 2026-11-22
 * onto `HeroBleedSlide` above (see its own comment for the layout detail),
 * per Hero's direct follow-up that the first same-day attempt (a photo
 * column beside a text column) still read as "under/over" rather than one
 * unified image. Both the wood-figures/king accent images on Cultural and
 * the piano-app/solder-yellow photos on Tech were dropped per Hero's "get
 * rid of the other 2 images on that screen for now" / "using only the image
 * of the boy" — each slide is down to its single focal photo. Not deleted
 * from the repo, just unused here for now.
 *
 * All photos still share one scroll target — `sectionRef`, the outer
 * <section> — so their drift is driven by the same scrollYProgress
 * regardless of which slide is horizontally active.
 */
export default function ApproachesToLearning() {
  const trackRef = useRef(null)
  const sectionRef = useRef(null)
  const [active, setActive] = useState(0)

  const goTo = (index) => {
    const track = trackRef.current
    if (!track) return
    const clamped = Math.max(0, Math.min(APPROACHES.length - 1, index))
    track.scrollTo({ left: clamped * track.clientWidth, behavior: 'smooth' })
    setActive(clamped)
  }

  const handleScroll = () => {
    const track = trackRef.current
    if (!track) return
    const index = Math.round(track.scrollLeft / track.clientWidth)
    setActive(index)
  }

  return (
    <section ref={sectionRef} className="relative border-t border-[var(--color-gold)]/25 bg-[var(--color-onyx)]">
      <div className="relative px-6 pt-14 text-center">
        <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold)]">Approaches to Learning</p>
      </div>

      <div className="relative mt-8">
        {/* Left/right arrow controls (2026-11-23, replacing the dot nav +
            below-track arrow row): semi-transparent arrows pinned to the
            vertical center of the slide track itself, left and right edges,
            rather than a separate control row underneath. Movement is still
            only via these arrows or a native swipe/drag on the track — no
            scroll-jacking, per Hero's original 2026-11-14 direction. */}
        <button
          type="button"
          onClick={() => goTo(active - 1)}
          disabled={active === 0}
          aria-label="Previous approach"
          className="absolute left-3 top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-onyx)]/30 text-3xl text-[var(--color-paper)]/50 backdrop-blur-sm transition-opacity hover:text-[var(--color-paper)]/80 disabled:opacity-0 md:left-6"
        >
          &#8592;
        </button>
        <button
          type="button"
          onClick={() => goTo(active + 1)}
          disabled={active === APPROACHES.length - 1}
          aria-label="Next approach"
          className="absolute right-3 top-1/2 z-40 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-onyx)]/30 text-3xl text-[var(--color-paper)]/50 backdrop-blur-sm transition-opacity hover:text-[var(--color-paper)]/80 disabled:opacity-0 md:right-6"
        >
          &#8594;
        </button>

        <div
          ref={trackRef}
          onScroll={handleScroll}
          // items-start added 2026-11-26: a flex row's default align-items
          // is stretch, so when Land Stewardship's own min-h grew to fit its
          // two bigger photos, the whole track stretched to match -- and
          // Cultural/Tech (whose video/photo layers are sized off their own
          // parent's h-full/percentage height) silently grew too, even
          // though nothing in their own markup changed. items-start lets
          // each slide keep its own intrinsic height instead of being
          // stretched to the tallest sibling.
          className="flex items-start snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
        {APPROACHES.map((approach) => {
          if (approach.key === 'cultural') {
            return (
              <HeroBleedSlide
                key={approach.key}
                approach={approach}
                image={cultureMaskGirl}
                alt="A young girl holding a carved, beaded African mask up to her face"
                bgVideo={culturalBgVideo}
              />
            )
          }

          if (approach.key === 'tech') {
            return (
              <HeroBleedSlide
                key={approach.key}
                approach={approach}
                image={techCadHouse}
                alt="A boy wearing a coat and headphones, viewed from behind, working at a computer"
                bgVideo={techBgVideo}
              />
            )
          }

          return (
            <div
              key={approach.key}
              className="relative flex min-h-[112vh] w-full shrink-0 snap-center flex-col overflow-hidden bg-[var(--color-onyx)]"
            >
              {/* Rebuilt 2026-11-22 per Hero's direct follow-up: both photos
                  full-bleed, zoomed/enlarged, rather than small floating
                  boxes — a top/bottom split (Hero's pick among the layout
                  options asked about), since two full-bleed images can't
                  both occupy the whole frame at once. Each band keeps its
                  own ParallaxArtifact scroll-drift (depth 100/140, as
                  before) and the same BRIGHT_FILTER community-photo
                  treatment, just sized to bleed past the band's own edges
                  instead of sitting in a small contained box. The heading
                  and body now share the same frosted "lightbox" panel
                  treatment as the other two slides, sandwiched between the
                  two photo bands instead of floating in open space. One
                  looping background video now sits behind the whole slide
                  (both bands and the text panel), same as the other two
                  slides, rather than one per band. */}
              <video
                src={landBgVideo}
                autoPlay
                loop
                muted
                playsInline
                disablePictureInPicture
                disableRemotePlayback
                controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
                tabIndex={-1}
                className="pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-60"
              />
              <div className="pointer-events-none absolute inset-0 z-0 bg-[var(--color-onyx)]/35" />

              {/* Title moved above the tree photo and sized to match the
                  other two slides' oversized Anton titles (2026-11-23,
                  Hero's direct follow-up: "Move the text 'Land Stewardship'
                  above the girl on tree and make it the same size as the
                  other slide titles"). Unlike HeroBleedSlide's title, this
                  one sits in normal document flow ahead of the photo band
                  rather than absolutely overlapping it — "above the girl,"
                  not behind/in front of her — but uses the identical
                  font/size/weight treatment (`TITLE_LINES.land`, same
                  text-[9.5vw]/md:text-[5.5vw] Anton sizing) for visual
                  consistency across all three slides. The heading no longer
                  duplicates inside the lightbox panel below — only the body
                  copy remains there. */}
              <div className="relative z-20 flex flex-col items-center pt-6 text-center font-[var(--font-impact)] uppercase leading-[0.86] tracking-tight text-[var(--color-paper)] drop-shadow-[0_6px_20px_rgba(0,0,0,0.65)]">
                {TITLE_LINES.land.map((line) => (
                  <span key={line} className="text-[9.5vw] md:text-[5.5vw]">
                    {line}
                  </span>
                ))}
              </div>

              {/* Tree-climb band no longer clips its own photo (2026-11-22,
                  Hero's direct follow-up: "move the girls body in front of
                  the text panel its still being cut off"). Removing
                  `overflow-hidden` here and raising this layer's z-index
                  above the text panel's means her figure — sized taller
                  than the band on purpose for the bleed effect — now
                  paints OVER the panel where the two overlap, instead of
                  being hard-cropped at the band's own bottom edge. */}
              <div className="relative z-30 flex-1">
                {/* Sized in vh (fixed to the viewport), not % of this
                    flex-1 band. Reworked again 2026-11-26 per Hero's direct
                    request to bring back the original overlap -- the photo
                    is sized to bleed down past its own band into the text
                    panel below (her legs crossing in front of it, same
                    z-30-over-z-20 relationship as the panel's own comment
                    describes), the way HeroBleedSlide's single photo
                    overlaps its own text panel on Cultural/Tech. */}
                <ParallaxArtifact
                  src={landTreeClimb}
                  alt=""
                  targetRef={sectionRef}
                  depth={100}
                  opacity={1}
                  filter={BRIGHT_FILTER}
                  className="left-1/2 top-0 h-[50vh] w-auto max-w-none -translate-x-1/2 object-contain md:h-[56vh]"
                />
              </div>

              {/* Panel shrunk and made transparent (2026-11-22, Hero's direct
                  follow-up: "make the box smaller and transparent, something
                  is covering the girls body making the image look cut off").
                  The panel itself is now a smaller, lighter frosted strip
                  (less padding, lower opacity, lighter blur) instead of a
                  near-solid block. Sits at a lower z-index than the
                  tree-climb photo above (see that layer's comment) so her
                  figure can overlap the panel rather than being clipped by
                  it. */}
              {/* Pulled back up into the tree-climb photo 2026-11-26 (Hero's
                  direct request: "bring the text down some to cover the
                  girl on the tree... like how the text overlaps on the
                  other slides"). A negative top margin moves the panel up
                  underneath the photo's lower reach instead of sitting in
                  the clear gap below it; the photo stays z-30 (above this
                  panel's z-20) so her legs paint over the translucent panel
                  exactly like HeroBleedSlide's own photo/panel overlap. */}
              <div className="relative z-20 -mt-20 flex justify-center px-6 py-3 md:-mt-28">
                <div className="max-w-xs rounded-sm bg-[var(--color-onyx)]/35 px-4 py-3 text-center backdrop-blur-[2px] md:max-w-sm">
                  <p className="text-xs leading-relaxed text-[var(--color-paper)] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] md:text-sm">
                    {approach.body}
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex-1">
                <ParallaxArtifact
                  src={landGardenGroup}
                  alt=""
                  targetRef={sectionRef}
                  depth={140}
                  opacity={1}
                  filter={BRIGHT_FILTER}
                  className="left-1/2 bottom-0 h-[40vh] w-auto max-w-none -translate-x-1/2 object-contain md:h-[46vh]"
                />
              </div>
            </div>
          )
        })}
        </div>
      </div>
      <div className="pb-14" />
    </section>
  )
}
