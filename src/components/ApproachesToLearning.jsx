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
function HeroBleedSlide({ approach, image, alt, bgVideo, arrows }) {
  const lines = TITLE_LINES[approach.key] ?? [approach.name]

  return (
    <div className="relative flex min-h-[100vh] w-full shrink-0 snap-center flex-col items-center overflow-hidden bg-[var(--color-onyx)]">
      {arrows}
      {/* Tech slide's video-level blur (md:scale-110 md:blur-md, added
          2026-11-28) REMOVED 2026-11-28 (same day, follow-up): Hero sent a
          screenshot showing it read as a large, distracting soft white/
          orange wash across most of the right half of the slide, not a
          subtle "ambient texture" treatment. The actual fix for the "arrows
          visible" complaint was always the targeted PIL blur baked directly
          into tech-cad-house.webp's own monitor-screen region (that part is
          untouched and still does the real work here) -- this video-level
          blur was an extra, and Hero's direct "remove the blur screen from
          the sove thru tech slide" removes it. Tech's video now renders
          exactly like Cultural Competence's (plain object-cover, no filter). */}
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
        {/* Left/right arrow controls (2026-11-23, replacing the dot nav +
            below-track arrow row): semi-transparent arrows, left and right
            edges. Movement is still only via these arrows or a native
            swipe/drag on the track -- no scroll-jacking, per Hero's original
            2026-11-14 direction.

            Round 8 (2026-11-28, same day): moved from one shared pair
            rendered ONCE outside the track to one pair rendered PER SLIDE,
            inside each slide's own root div -- Hero's direct "approaches
            arrow and back to top arrow overlapping" on mobile turned out to
            trace back to how these were positioned before: `top-1/2` inside
            a single wrapper that contained ALL THREE slides side by side,
            whose own height (as a block wrapping a `flex items-start` row)
            is the MAX of the three slides' heights -- so the arrows' vertical
            center was pinned to the center of whichever slide happened to be
            tallest (Land Stewardship, 112vh), regardless of which slide was
            actually scrolled into view, or what was at that exact pixel
            inside it. That's also why this kept resurfacing in different
            shapes each round (BackToTop, now the body text too, after round
            8's own frame-height fix below changed where Land Stewardship's
            content sits) -- the arrows were never actually centered on
            visible content, just on a fixed, coincidental pixel offset.
            Each slide already renders its own `relative` root box sized to
            its own real content (100vh for Cultural/Tech, 112vh for Land
            Stewardship) -- rendering one arrow pair inside EACH of those,
            instead of once outside all of them, means `top-1/2` now always
            means that specific slide's own vertical center, and only one
            pair is ever on screen at a time anyway (the other slides' pairs
            scroll off with them, same as the rest of their content). */}
        {APPROACHES.map((approach, index) => {
          // Land Stewardship's own slide (945px on a typical phone, 112vh)
          // keeps a `top-1/2` landing spot -- round 8's own frame-fill fix
          // above redistributed its content so the text panel now sits
          // right across that 42.5%-60%-of-slide-height band, which
          // `top-1/2` falls inside. Cultural/Tech never had this problem
          // (their own vertical center sits over empty photo, same as
          // before), so only Land gets a different mobile-only offset --
          // top-[26%], inside the tree-climb photo above the panel, well
          // clear of both the title (top-[4%], roughly two line-heights at
          // 9.5vw each) and the text panel. md:top-1/2 either way -- Hero's
          // "leave everything else as is" on desktop, which never had this
          // issue since the frame's fixed desktop layout doesn't move.
          const mobileTop = approach.key === 'land' ? 'top-[26%]' : 'top-1/2'
          const arrows = (
            <>
              <button
                type="button"
                onClick={() => goTo(index - 1)}
                disabled={index === 0}
                aria-label="Previous approach"
                className={`absolute left-3 ${mobileTop} z-40 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-onyx)]/30 text-3xl text-[var(--color-paper)]/50 backdrop-blur-sm transition-opacity hover:text-[var(--color-paper)]/80 disabled:opacity-0 md:left-6 md:top-1/2`}
              >
                &#8592;
              </button>
              <button
                type="button"
                onClick={() => goTo(index + 1)}
                disabled={index === APPROACHES.length - 1}
                aria-label="Next approach"
                className={`absolute right-3 ${mobileTop} z-40 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[var(--color-onyx)]/30 text-3xl text-[var(--color-paper)]/50 backdrop-blur-sm transition-opacity hover:text-[var(--color-paper)]/80 disabled:opacity-0 md:right-6 md:top-1/2`}
              >
                &#8594;
              </button>
            </>
          )

          if (approach.key === 'cultural') {
            return (
              <HeroBleedSlide
                key={approach.key}
                approach={approach}
                image={cultureMaskGirl}
                alt="A young girl holding a carved, beaded African mask up to her face"
                bgVideo={culturalBgVideo}
                arrows={arrows}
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
                arrows={arrows}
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
              // [SUPERSEDED same day, round 3 -- see below]
              // oversized height pushing past its content.
              //
              // Round 3 (2026-11-28, same day): Hero's direct follow-up on
              // round 2's enlarged, uncropped frame -- "getting better" but
              // now too TALL: "scale it down to fit the height dimension of
              // the other 2 slides. I want the user to slide between the 3
              // slides while keeping everything in the same screen
              // dimension." Cultural/Tech (HeroBleedSlide above) are
              // min-h-[100vh] on every breakpoint, so this slide now matches
              // that exactly on desktop (md:min-h-[100vh], not md:min-h-0)
              // instead of growing to whatever height its uncropped photos
              // need. md:overflow-visible removed -- content is sized to
              // actually fit within 100vh now (see the frame below), so
              // there's nothing that needs to spill past this slide's own
              // box anymore, same as its siblings (plain overflow-hidden,
              // inherited from the unprefixed class already on this div).
              //
              // md:py-10 -> md:py-6 (round 3) -> md:py-2 (round 4, same-day
              // follow-up): Hero asked twice, same direction both times --
              // "enlarge the image frame just a little" (round 3), then
              // "enlarge the bounding box on land stewardship slide to frame
              // the images" (round 4). The slide is pinned to exactly 100vh
              // (see above), so the only way to grow the frame further
              // without breaking that is recovering more of the outer
              // padding and handing it to the frame's own calc() budget
              // below -- down to a thin 0.5rem/side margin, as far as this
              // lever goes before the frame would touch the viewport edges.
              className="relative flex min-h-[112vh] w-full shrink-0 snap-center flex-col overflow-hidden bg-[var(--color-onyx)] md:min-h-[100vh] md:items-center md:justify-center md:py-2"
            >
              {arrows}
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
              {/* Round 8 (2026-11-28, same day): Hero's direct follow-up on
                  round 7's overflow-x-visible/overflow-y-hidden axis-split --
                  "let 'land stewardship' title text extend outside the
                  border" (it had stopped doing so). The axis-split's own
                  reasoning (in the long comment below) assumed overflow-x
                  computing to "auto" would behave just like true "visible"
                  for the title, since there was supposedly no genuine LAYOUT
                  overflow on that axis -- that assumption was wrong. The
                  title's own text IS wider than this frame at this size
                  (that's the whole point of letting it bleed), which is
                  real layout overflow, and "auto" clips real layout overflow
                  visually exactly like "hidden" does (it only adds a
                  scrollbar if one is needed, it does not paint content
                  outside the box) -- so round 7 silently reintroduced the
                  round-4 clipping bug it was never trying to touch.
                  Fixed by not mixing overflow axes on this frame at all: the
                  frame goes back to genuinely unset/visible overflow (the
                  title can bleed past it on every axis again, same as
                  Cultural/Tech's own title-over-photo treatment), and the
                  parallax-drift clipping round 7 actually needed moves down
                  to each photo band's own wrapper div instead (md:overflow-
                  hidden on each, see their own comments below) -- those
                  bands' box edges already align exactly with the frame's
                  left/right/top/bottom border (full width, heights summing
                  to the frame's fixed height), so clipping at that level is
                  visually identical to clipping at the frame level for the
                  photos, without ever touching the title's own overflow. */}
              {/* md:h-[62vh] (round 1) replaced 2026-11-28 (round 2) with no
                  explicit height at all -- content-driven, which fixed
                  round 1's cropping but made the frame grow far past one
                  screen's height (~1500-1700px), taller than Cultural/Tech.
                  Round 3 (same day): Hero's follow-up wants this matched to
                  the other two slides' own 100vh, with the lightbox text
                  kept at its current size and everything else scaled down
                  proportionally to fit. Fixed height (calc(100vh-5rem),
                  matching the outer slide's md:py-10) plus md:items-center
                  (so this frame shrink-wraps to its actual content width
                  instead of stretching to md:w-[90vw]/max-w-6xl, now that
                  the photos below are height- not width-driven) replace the
                  old sizing entirely -- see each photo's own comment for how
                  they now split that fixed height while the panel stays
                  unscaled. md:w-fit is what lets the gold border hug the
                  photos' own (now narrower, since they're shorter) edges
                  rather than leaving empty mat space inside the frame.
                  calc(100vh-5rem) -> calc(100vh-3rem) (round 3) ->
                  calc(100vh-1rem) (round 4, same-day follow-up): matches the
                  outer slide's md:py-2 (reduced again from md:py-6), Hero's
                  "enlarge the bounding box on land stewardship slide to
                  frame the images" -- same lever as round 3, pushed further.
                  md:overflow-hidden dropped round 4: the title below (now
                  sized to match Cultural/Tech, md:text-[5.5vw]) needed room
                  to bleed past this frame's edges horizontally, the same way
                  it bleeds past the photo on those two slides, rather than
                  being clipped at the gold border.
                  Round 5 (same-day follow-up): dropping overflow-hidden
                  entirely turned out to ALSO uncover a pre-existing vertical
                  bug it had been silently hiding -- the two photo bands
                  below (flex-[1.37]/flex-1 sharing this fixed height) each
                  have a flex item's default min-height:auto, which refuses
                  to let a child with intrinsic image content shrink below
                  its own aspect-ratio-driven natural height. That meant the
                  bands were never actually being compressed to fit the
                  flex-resolved share of this box's fixed height -- they were
                  rendering at their natural (larger) height and spilling
                  past the frame's bottom edge, with the gold border's
                  bottom/corner then sitting God-knows-where relative to the
                  actual visible content ("the border should not have
                  anything outside of it"). The actual bug turned out to be
                  one level deeper than the min-h-0 fix above addresses: this
                  box's own md:w-fit was asking the browser to size the frame
                  to its widest child's natural width, while that child's
                  width was itself computed FROM an md:aspect-[...] ratio
                  applied to a flex-resolved HEIGHT that depends on this same
                  box's total height split across siblings -- a genuine
                  circular dependency (frame width needs child width; child
                  width needs child height; child height needs the frame's
                  total height, divided by flex-grow against siblings whose
                  own widths also feed back into the same fit-content
                  calculation). Chromium's fallback for that cycle produced a
                  wider "natural" width estimate for the photo bands than the
                  fit-content frame actually ended up rendering at --
                  confirmed directly via getBoundingClientRect(): the frame
                  box measured 434px wide, but its own child <img> measured
                  569px, 135px wider than its own parent, explaining exactly
                  the "stuff outside the border" Hero described. Fixed by
                  breaking the cycle instead of patching the symptom: the
                  frame now gets an explicit width (not fit-content, so no
                  child-width lookup is ever needed to size it), and both
                  photo bands below are simple md:w-full (100% of that now-
                  definite width) rather than aspect-ratio-driven -- see each
                  band's own updated comment. object-contain still guarantees
                  the "entire scene" shows with nothing cropped (it only ever
                  shrinks content to fit a definite box, never grows it past
                  one), but now that box is actually bounded, so there's
                  nothing left to spill past the gold border on any edge --
                  from THAT bug. A real round-7 follow-up (Hero, after
                  actually testing: "the girl on tree and farm scene still
                  outside of border") turned out to be a second, completely
                  different overflow source the round-6 fix never touched:
                  each photo band's own ParallaxArtifact (see each band's
                  comment, depth 100/140) drifts its image via a Framer
                  Motion `transform: translateY(...)`, independent of
                  layout -- getBoundingClientRect() (what round 6's fix was
                  verified against) reports an element's un-transformed
                  layout box, so that verification never saw this: the photo's
                  LAYOUT box genuinely does match the frame now, but its
                  PAINTED position still drifts up to 140px above or below
                  that box as the user scrolls, with nothing clipping it once
                  it leaves the box's bounds. Cultural/Tech's own frames never
                  showed this because they still have their own
                  overflow-hidden intact -- Land Stewardship is the only slide
                  that ever had it removed (for the title-bleed reason above),
                  which incidentally uncovered this too. Fixed below by
                  splitting overflow per axis: overflow-x stays visible (the
                  title still needs to bleed horizontally), overflow-y is
                  hidden (clips the parallax drift vertically, same
                  protection the other two slides already have). This does
                  NOT reintroduce the round-6 bug: per spec, mixing
                  visible/hidden across axes forces the "visible" axis to
                  compute as "auto" rather than true "visible" -- but "auto"
                  only matters (shows a scrollbar, clips differently) when
                  there's actual LAYOUT overflow to scroll to, and there is
                  none here (round 6 already eliminated that); a
                  transform-only paint overflow, like this parallax drift,
                  has no effect on an element's scrollable-overflow area per
                  the CSS Transforms spec, so "auto" clips it exactly like
                  plain "hidden" would, with no scrollbar ever appearing. */}
              {/* flex-1 md:flex-none added round 8: this frame div is the
                  OUTER slide's only child, and the outer slide is itself
                  `flex flex-col` -- but a flex container's default main-axis
                  (vertical, since flex-col) sizing for a child comes from
                  flex-grow/shrink/basis, NOT from the "stretch" behavior
                  that only applies to the cross-axis. With no flex-grow of
                  its own, this frame was sizing to its exact content height
                  (title + both photo bands + text panel) and just sitting
                  at the top of the slide's min-h-[112vh] box, leaving
                  whatever was left over as dead space below it -- the real
                  cause of Hero's "bunch of empty space at the bottom"
                  (min-h-[260px]/[190px] on the bands below, round 8's own
                  fix for the aspect-ratio regression, grew the frame's
                  content height from round 7's collapsed-near-0 total, but
                  didn't make the frame itself stretch to fill the slide,
                  so the gap just became visible instead of going away).
                  flex-1 makes this frame actually grow to fill the slide's
                  full height, which is what lets the bands' own flex-1
                  below do anything at all -- both levels needed it, not
                  just the bands. md:flex-none at desktop: the frame already
                  gets an explicit md:h-[calc(100vh-1rem)] and is centered
                  within the slide via the slide's own md:items-center
                  md:justify-center, the same as before this round. */}
              <div className="relative flex w-full flex-1 flex-col md:h-[calc(100vh-1rem)] md:w-[clamp(380px,32vw,620px)] md:mx-auto md:flex-none md:items-center md:justify-center md:rounded-sm md:border md:border-[var(--color-gold)]/35 md:shadow-[0_0_70px_rgba(0,0,0,0.55)]">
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
                {/* md:text-[5.5vw] swapped for fixed sizes twice today, each
                    time because the frame's own width kept changing
                    independent of the viewport and a vw-relative-to-viewport
                    size kept coming out wrong for whatever the frame was at
                    that moment (md:text-6xl for round 2's ~90vw/6xl frame,
                    then md:text-4xl once round 3 made the frame
                    height-driven and much narrower, ~530-680px).
                    Round 3 (same-day follow-up): Hero's direct "make land
                    stewardship title big (same size as other title slides)"
                    -- back to the literal md:text-[5.5vw] Cultural/Tech use,
                    this time for real, since the frame above just lost its
                    md:overflow-hidden specifically so this can bleed past
                    the frame's own width onto the plain slide background
                    exactly the way it already bleeds past the photo on
                    those two slides, instead of needing to fit inside it. */}
                {TITLE_LINES.land.map((line) => (
                  <span key={line} className="text-[9.5vw] md:text-[5.5vw]">
                    {line}
                  </span>
                ))}
              </div>

              {/* md:aspect-[675/456] added 2026-11-28 (round 2): this photo's
                  own real dimensions, so the band's height is now driven by
                  the photo's actual content (via object-contain above)
                  rather than splitting a fixed frame height in half.
                  Round 3 (same day): the frame itself is now a fixed
                  calc(100vh-5rem) height (see the frame div's own comment),
                  so this band's HEIGHT needs to come from flex-grow again
                  (md:flex-[1.37], replacing md:flex-none) rather than from
                  its own width -- md:w-full is dropped so aspect-ratio can
                  compute this band's WIDTH from that flex-resolved height
                  instead (auto width + aspect-ratio + a definite height is
                  exactly the case aspect-ratio is built for). 1.37 is this
                  photo's own height share relative to the garden photo
                  below (778.9px : 570.2px at the frame's old round-2 width,
                  ~1.37:1) -- carried forward so the two bands keep roughly
                  the same relative proportions "scaled down" rather than an
                  arbitrary new split. */}
              {/* md:aspect-[675/456] (round 2's fix for cropping) dropped
                  round 5: it was the source of the frame-overflow bug (see
                  the frame's own comment above) -- the band's width was
                  being derived from this ratio against a flex-resolved
                  height, feeding back into the frame's now-removed
                  md:w-fit. Replaced with plain md:w-full, since the frame
                  has an explicit width now: the band simply fills it, full
                  height comes from md:flex-[1.37] as before, and
                  object-contain on the image below still shows the whole
                  photo letterboxed within whatever box that resolves to --
                  no cropping, no overflow, no circular sizing. */}
              {/* aspect-[675/456] (round 7's fix for "land stewardship not
                  visible at all" -- this band collapsing to ~0 height on
                  mobile since its only child is `absolute`-positioned and
                  flex-1 alone has nothing to grow into without a definite
                  container height) REPLACED round 8 with a min-height FLOOR
                  instead: aspect-ratio turned out to force a genuinely FIXED
                  height (once a flex item's cross-size is definite via
                  stretch, aspect-ratio determines its flex-basis outright,
                  which is exactly why it fixed the collapse -- but that also
                  means flex-grow no longer has any effect, so the band
                  stopped filling the slide's 112vh container the way it did
                  pre-round-7, leaving Hero's reported "bunch of empty space
                  at the bottom"). min-h-[260px] (this photo's own
                  round-7-verified good size at a typical phone width) is a
                  floor flex-grow still respects and can grow past -- same
                  real anti-collapse guarantee, but flex-1 actually fills
                  the container's available height again like it used to.
                  md:overflow-hidden added round 8 too: this band's own box
                  (full frame width, flex-resolved share of the frame's
                  height) now does the vertical parallax-drift clipping that
                  round 7 had put on the frame itself -- see the frame's own
                  round-8 comment above for why that moved down here. */}
              <div className="relative z-30 flex-1 min-h-[260px] md:min-h-0 md:w-full md:flex-[1.37] md:overflow-hidden">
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
                    Desktop sizing replaced a second time 2026-11-28 (round
                    2): round 1's md:inset-0/h-full/w-full/object-cover made
                    the photo fill its band exactly, but that meant cropping
                    it -- the opposite of Hero's "I still want the whole
                    scene visible." Fixed by giving the wrapper div itself a
                    real aspect-ratio (675/456, this photo's actual
                    dimensions) instead of a flex-1 share of an arbitrary
                    frame height: the photo's full content now determines
                    the band's height directly, and object-contain (not
                    cover) means nothing is cut off even if a rounding
                    difference ever puts the box a hair off true aspect. */}
                <ParallaxArtifact
                  src={landTreeClimb}
                  alt=""
                  targetRef={sectionRef}
                  depth={100}
                  opacity={1}
                  filter={BRIGHT_FILTER}
                  className="left-1/2 top-0 h-[118%] w-auto max-w-none -translate-x-1/2 object-contain md:inset-0 md:h-full md:w-full md:max-w-none md:translate-x-0 md:object-contain"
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
              {/* md:shrink-0 added round 3 (2026-11-28): the frame around this
                  panel is now a fixed calc(100vh-5rem) height with the two
                  photo bands as flex-grow items absorbing all the
                  available space -- shrink-0 guarantees this panel never
                  gets squeezed to make room for them, so the lightbox text
                  stays exactly its current size, per Hero's explicit "keep
                  the lightbox text the same size." */}
              <div className="relative z-20 mt-6 flex justify-center px-6 py-3 md:mb-0 md:mt-8 md:shrink-0">
                <div className="max-w-xs rounded-sm bg-[var(--color-onyx)]/35 px-4 py-3 text-center backdrop-blur-[2px] md:max-w-sm">
                  <p className="text-xs leading-relaxed text-[var(--color-paper)] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)] md:text-sm">
                    {approach.body}
                  </p>
                </div>
              </div>

              {/* md:aspect-[1200/594] added 2026-11-28 (round 2), same
                  reasoning as the tree-climb band above: full photo
                  visible via its own real aspect ratio, not cropped to a
                  flex-1 share of an arbitrary frame height.
                  Round 3 (same day): same change as the tree-climb band --
                  md:flex-1 (replacing md:flex-none) lets this band's height
                  come from the frame's fixed calc(100vh-5rem) budget via
                  flex-grow (its share relative to the tree-climb band's
                  1.37 above, i.e. roughly 1:1.37, matching their original
                  570px:779px proportions), md:w-full dropped so
                  aspect-ratio computes width from that resolved height. */}
              {/* md:aspect-[1200/594] dropped round 5, same reasoning as the
                  tree-climb band above -- md:w-full instead, now that the
                  frame has an explicit width. */}
              {/* aspect-[1200/594] (round 7's zero-height fix, same reasoning
                  as the tree-climb band above) REPLACED round 8 with the
                  same min-height-floor-plus-flex-grow fix, same reasoning:
                  190px is this photo's own round-7-verified good size.
                  md:overflow-hidden added round 8, same reasoning as the
                  band above -- parallax clipping moved here from the frame. */}
              <div className="relative z-10 flex-1 min-h-[190px] md:min-h-0 md:w-full md:flex-1 md:overflow-hidden">
                {/* Same mobile-dialed-back / desktop-stretched split as the
                    tree photo above (h-[138%] baseline reduced to h-[108%]
                    for the same legibility reason). Desktop sizing swapped
                    to md:object-contain on a real-aspect-ratio band
                    2026-11-28 (round 2) -- round 1's object-cover fill
                    treatment was cropping the photo, which Hero flagged
                    directly ("I still want the whole scene visible"). */}
                <ParallaxArtifact
                  src={landGardenGroup}
                  alt=""
                  targetRef={sectionRef}
                  depth={140}
                  opacity={1}
                  filter={BRIGHT_FILTER}
                  className="left-1/2 bottom-0 h-[108%] w-auto max-w-none -translate-x-1/2 object-contain md:inset-0 md:h-full md:w-full md:max-w-none md:translate-x-0 md:object-contain"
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
