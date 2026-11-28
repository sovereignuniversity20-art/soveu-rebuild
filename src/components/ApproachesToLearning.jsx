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
      {/* Tech slide only, desktop only (2026-11-28): the "arrows... visible
          on the video backgrounds" Hero flagged turned out to be baked into
          tech-bg.mp4's own footage, not a UI overlay of ours — the clip
          shows a kid's monitor with a CAD/building-tool's own on-screen
          icon toolbar (up/down arrows, a magnifier, a trash can), legible
          even through the existing dimming. Confirmed via frame-by-frame
          inspection of Hero's screen recording. Nothing in our markup
          overlays those icons, so they can't be targeted/cropped out
          individually — a light blur on just this video is what makes them
          read as ambient texture instead of a readable toolbar, without
          flattening the whole slide into mush. Scoped to `approach.key ===
          'tech'` so Cultural Competence's clip (fine as-is) is untouched,
          and to md: only per Hero's "dont change anything on mobile yet". */}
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
        className={`pointer-events-none absolute inset-0 z-0 h-full w-full object-cover opacity-60 ${
          approach.key === 'tech' ? 'md:scale-110 md:blur-md' : ''
        }`}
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
              // min-h scoped to md: 2026-11-27 (Hero's direct report: "On
              // mobile the land stewardship page should go back to its last
              // layout/proportions. When we enlarged for desktop it
              // affected mobile too.") -- 155vh and the width-driven photo
              // sizing below were both tuned against desktop screenshots
              // during the 2026-11-26 "stretch edge to edge" round and
              // never separately checked on mobile. Mobile first reverted
              // to its pre-enlargement baseline (min-h-[100vh], per commit
              // 29bcf91) -- but a real mobile screenshot of that exact
              // baseline (same day, Hero's follow-up: "Too compact. Needs
              // to be smaller so lightbox is legible") showed the baseline
              // itself was never actually legible on a real phone: both
              // photos' height-driven zoom overlapped the lightbox text
              // panel almost completely. min-h raised slightly to 112vh to
              // give the panel its own clear vertical room, and both
              // photos below are now toned down from the baseline's own
              // numbers rather than reverted to them -- see each photo's
              // own comment for the specific value. Mobile unchanged since.
              //
              // Desktop reworked 2026-11-28 (Hero: "now too big... decrease
              // it like it was"): the edge-to-edge 155vh stretch is gone on
              // desktop -- md:min-h-0 plus the new centering flex below lets
              // the frame (next comment) size itself to its own content
              // again, same as before that stretch was ever added. This is
              // also what closes the empty black gap Hero flagged between
              // this section and Paths: that gap was just this slide's own
              // oversized height pushing past its content.
              className="relative flex min-h-[112vh] w-full shrink-0 snap-center flex-col overflow-hidden bg-[var(--color-onyx)] md:min-h-0 md:items-center md:justify-center md:overflow-visible md:py-16"
            >
              {/* Desktop-only framed container (2026-11-28, Hero's request):
                  "frame the top and bottom images, the lightbox text and
                  the burst background in a frame with a thin gold border,
                  outside the border just leave a solid black background."
                  Everything from the bg video down through the second photo
                  moved inside this one wrapper so the border/overflow-hidden
                  wraps all of it as a single unit; the outer slide's own
                  plain onyx background (unchanged) is what shows as solid
                  black on either side once this frame is narrower than the
                  viewport. md:w-fit + the photos' own md:w-[80%] (now 80%
                  of this frame, not 80% of the viewport) is what actually
                  shrinks everything back down -- no mobile classes touched,
                  so md: is the only thing gating all of this. */}
              {/* md:h-[62vh] added 2026-11-28, same pass as the frame itself:
                  the two photo bands below are `flex-1` (always were, from
                  the original 155vh build) -- that only splits real space
                  when the frame actually HAS a height to split. Without an
                  explicit height here the frame was collapsing to just the
                  lightbox panel's own content height (the photos are
                  absolutely positioned for their zoom/bleed effect, so they
                  don't contribute height on their own), which is what was
                  squashing both photo bands into thin cropped strips and
                  letting the title overlap the panel. 62vh is the "decreased
                  like it was" number -- real presence for both photos, far
                  short of the old 155vh stretch. */}
              <div className="relative flex w-full flex-col md:mx-auto md:h-[62vh] md:w-full md:max-w-4xl md:overflow-hidden md:rounded-sm md:border md:border-[var(--color-gold)]/35 md:shadow-[0_0_70px_rgba(0,0,0,0.55)]">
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

              {/* Corrected 2026-11-26, Hero's direct follow-up: "'Land
                  Stewardship' should be on top of the tree girl" -- the
                  title, not the body paragraph, is what's meant to overlap
                  the photo, matching HeroBleedSlide's own title-over-photo
                  treatment on Cultural/Tech (title z-above the image). The
                  previous version put the title in normal flow ahead of the
                  photo (no overlap at all) and instead pulled the body
                  panel up to overlap -- backwards from what was asked.
                  Title is now absolutely positioned over the top of the
                  whole slide, in front of the tree-climb photo (z-40 vs.
                  the photo's z-30). */}
              <div className="pointer-events-none absolute inset-x-0 top-[4%] z-40 flex flex-col items-center text-center font-[var(--font-impact)] uppercase leading-[0.86] tracking-tight text-[var(--color-paper)] drop-shadow-[0_6px_20px_rgba(0,0,0,0.65)] md:top-[3%]">
                {/* md:text-[5.5vw] (sized off the full viewport) swapped for a
                    fixed md:text-5xl 2026-11-28: that vw sizing was tuned
                    for the old edge-to-edge 155vh slide, where the frame WAS
                    the viewport. Now the frame itself is capped at
                    max-w-4xl, so vw-relative-to-viewport text was coming out
                    oversized for its new, much narrower container -- large
                    enough to run into the lightbox panel below regardless of
                    how much vertical room the frame had. */}
                {TITLE_LINES.land.map((line) => (
                  <span key={line} className="text-[9.5vw] md:text-5xl">
                    {line}
                  </span>
                ))}
              </div>

              <div className="relative z-30 flex-1">
                {/* Mobile sizing dialed back further 2026-11-27 (same day,
                    follow-up round): the pre-enlargement baseline's own
                    h-[156%] (commit 29bcf91, used in an earlier pass today)
                    turned out to swallow the lightbox panel below almost
                    entirely on a real phone screenshot -- not a tradeoff
                    worth keeping just because it matches old history.
                    Reduced to h-[118%], still a real bleed past the band's
                    own edge (this is the whole point of the top/bottom
                    full-bleed treatment) but far short of reaching the
                    panel. Desktop keeps the width-driven md:w-[80%]
                    treatment added 2026-11-26 per Hero's "stretch those
                    images more to cover the entire page from left to
                    right": height-based sizing left empty gutters on
                    desktop widths since this photo's aspect ratio (675x456,
                    ~1.48:1) is wider than tall, so width-driven sizing was
                    needed there specifically to actually reach toward both
                    edges.
                    Desktop sizing replaced again 2026-11-28: that
                    width-driven md:w-[80%]/md:h-auto math was tuned against
                    the old 155vh frame, where each flex-1 band had enormous
                    height to spare. Inside the new, much shorter ~31vh band
                    (half of the frame's 62vh), that same width-driven photo
                    rendered far taller than its own band and spilled over
                    the lightbox panel below. md:inset-0/h-full/w-full/
                    object-cover makes the photo fill exactly its own band
                    (cropped, not stretched) instead of sizing off the
                    frame's width. */}
                <ParallaxArtifact
                  src={landTreeClimb}
                  alt=""
                  targetRef={sectionRef}
                  depth={100}
                  opacity={1}
                  filter={BRIGHT_FILTER}
                  className="left-1/2 top-0 h-[118%] w-auto max-w-none -translate-x-1/2 object-contain md:inset-0 md:h-full md:w-full md:max-w-none md:translate-x-0 md:object-cover"
                />
              </div>

              {/* Nudged down 2026-11-26 per Hero's "bring the lightbox text
                  down just a lil, it can be behind the ladies head" -- a
                  small negative bottom margin pulls the garden-group band
                  up underneath this panel's lower edge, so the panel now
                  sits close enough to overlap the top of that photo (where
                  one of the standing figures' heads is) instead of leaving
                  clear air between the two. */}
              {/* Mobile: the negative -mb pull (overlapping the garden photo
                  below) was tuned 2026-11-26 against the desktop-sized
                  slide; on mobile this is a plain positive gap instead, and
                  (same-day follow-up) that gap was widened from mt-4 to
                  mt-6 so the panel reads as clearly separated from the tree
                  photo above it, not grazing its hem -- desktop keeps the
                  overlap Hero asked for ("bring the lightbox text down just
                  a lil, it can be behind the ladies head"). */}
              {/* md:-mb-10 (a heavy overlap onto the garden photo below) eased
                  back to md:mb-0 2026-11-28 -- at the old 155vh edge-to-edge
                  scale a slight overlap read as intentional ("behind the
                  lady's head"), but inside the new, much smaller framed
                  container that same offset was heavy enough to cover the
                  text itself. z-20 still keeps this panel above the photo
                  band beneath it if the two ever end up close regardless. */}
              <div className="relative z-20 mt-6 flex justify-center px-6 py-3 md:mb-0 md:mt-8">
                <div className="max-w-xs rounded-sm bg-[var(--color-onyx)]/35 px-4 py-3 text-center backdrop-blur-[2px] md:max-w-sm">
                  <p className="text-xs leading-relaxed text-[var(--color-paper)] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] md:text-sm">
                    {approach.body}
                  </p>
                </div>
              </div>

              <div className="relative z-10 flex-1">
                {/* Same mobile-dialed-back / desktop-stretched split as the
                    tree photo above (h-[138%] baseline reduced to h-[108%]
                    for the same legibility reason). Desktop sizing swapped
                    to the same md:inset-0/h-full/w-full/object-cover
                    fill-the-band treatment 2026-11-28, same reasoning as
                    the tree photo above. */}
                <ParallaxArtifact
                  src={landGardenGroup}
                  alt=""
                  targetRef={sectionRef}
                  depth={140}
                  opacity={1}
                  filter={BRIGHT_FILTER}
                  className="left-1/2 bottom-0 h-[108%] w-auto max-w-none -translate-x-1/2 object-contain md:inset-0 md:h-full md:w-full md:max-w-none md:translate-x-0 md:object-cover"
                />
              </div>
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
