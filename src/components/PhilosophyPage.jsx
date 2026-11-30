import { useRef } from 'react'
import NetworkTexture from './NetworkTexture'
import ParallaxArtifact from './ParallaxArtifact'
import ReadingThemeToggle from './ReadingThemeToggle'
import { useReadingTheme } from '../lib/readingTheme'
import kidsTable from '../assets/philosophy/kids-table.webp'
import cultureWoodFigures from '../assets/approaches/culture-wood-figures.webp'
import cultureKing from '../assets/approaches/culture-king.webp'
import selfBg from '../assets/philosophy/video/self-bg.mp4'
import scienceBg from '../assets/philosophy/video/science-bg.mp4'
import criticalBg from '../assets/philosophy/video/critical-bg.mp4'

/**
 * Sovereign Philosophy page (2026-11-23, first build). Copy pulled verbatim
 * from the old Wix site via Hero's screen recording, in the order it
 * appeared there: term definitions, the Sovereign University statement, the
 * non-dualistic-education paragraph (also used on the homepage's Narrative
 * section — the Wix source repeats it in both places, so we do too), Our
 * Vision, Our Curriculum, the gold mission statement, then 3 Core Values.
 * One source typo corrected in transcription: "This idea is best
 * encapsulates in our mission" -> "encapsulated". "enfaces" (likely meant
 * "emphasis") kept as-is pending Hero's confirmation either way.
 *
 * Central image is Hero's own portrait ("man option 1 crop tight v2") —
 * the dictionary/mug photo from the 2026-11-12/13 portrait-background-
 * reimagining thread, background already replaced with a cosmic backdrop
 * at that time. Used here at full size/color as the page's focal photo
 * (design rule 1: photography as hero, not decoration), with the title
 * split above/below it in the oversized Anton treatment already
 * established on the homepage (design rule 2: typography as a graphic
 * element) rather than a modest centered heading. The literal dictionary
 * in his hand is the reason the opening copy is framed as dictionary-style
 * term definitions below (design rule 4: color/content pulled from the
 * subject, not a generic accent).
 */
export default function PhilosophyPage() {
  const missionRef = useRef(null)
  const { isLight, toggle } = useReadingTheme()

  return (
    <main className="relative">
      {/* Hero, rebuilt again 2026-11-25 per Hero's direct request: replace
          the portrait with the attached photo of the kids at the table,
          put "Sovereign Philosophy" big and stacked BEHIND it (not beside
          it, and not in front like Approaches to Learning's HeroBleedSlide
          ended up) so the children read as looking at the exposed title
          text, per the Maya Ross reference -- the same reference the
          Approaches to Learning slides were built from, but here used in
          its original "title behind, photo overlapping" form rather than
          the "title in front" form Approaches settled on for its own
          legibility reasons. The dictionary-definitions text that used to
          live in this hero has moved to open the mission paragraph below,
          per Hero's "place the sove and uni definitions back at the
          beginning of the first paragraph." */}
      <section className="relative flex flex-col items-center overflow-hidden px-4 pb-10 pt-20 md:px-10 md:pt-24">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 70% 60% at 50% 38%, rgba(11,11,13,0.55), transparent 70%)' }}
        />

        {/* Title sits behind the photo (z-0) -- the photo (z-10) overlaps
            only the very bottom of "Philosophy," so "Sovereign" stays fully
            visible above the kids' heads and "Philosophy" reads almost in
            full, with just its base covered, reading as the children
            looking up at the exposed word. Raised 2026-11-25 per Hero's
            request (was covering most of "Philosophy," not just its
            bottom). */}
        <div className="pointer-events-none relative z-0 -mb-[2vh] flex flex-col items-center text-center font-[var(--font-impact)] uppercase leading-[0.86] tracking-tight drop-shadow-[0_6px_20px_rgba(0,0,0,0.65)]">
          <span className="text-[16vw] text-[var(--color-paper)] md:text-[9vw]">Sovereign</span>
          <span className="text-[16vw] text-[var(--color-gold)] md:text-[9vw]">Philosophy</span>
        </div>

        <img
          src={kidsTable}
          alt=""
          className="relative z-10 w-[98vw] max-w-4xl object-contain drop-shadow-[0_24px_50px_rgba(0,0,0,0.6)] md:w-[82vw]"
        />
      </section>

      {/* Mission + non-dualistic education copy. Given the same floating
          parallax/constellation treatment as Narrative.jsx's "Where culture
          and curriculum connect" section, per Hero's direct request for
          visual uniformity with the homepage: the Dogon-style wood-figures
          carving and the Mansa Musa illumination drift behind the text on
          the same NetworkTexture constellation backdrop. Reworked
          2026-11-25: the first pass sized these as small corner accents on
          an oversized (130vh) section, so the images and the text they were
          meant to sit behind ended up on different screens as you scrolled
          — confirmed, not what the first build looked like in testing.
          Fixed by sizing both images much larger, centering each directly
          behind the paragraph it belongs to, and bringing the section back
          to a normal height so image and text are always on screen together.
          Reworked again 2026-11-26, per Hero's direct request to match
          Narrative.jsx's own left/right corner-accent treatment instead of
          the centered-behind-text placement above: wood-figures (Dogon) now
          sits at the section's left edge, the king illumination (Mansa
          Musa) at the right edge, same as Rosetta Stone/bronze altar-group
          in Narrative. */}
      {/* Scoped light-reading mode (2026-11-29): wraps just the text-heavy
          reading block below -- Mission/definitions through the mission
          pull-quote -- not the Hero or Core Values video sections, which
          stay in the dark cosmic treatment on purpose. See index.css's
          `.reading-light` and claude/soveu-seo-ada-darkmode-ux-security-plan.md
          ("Option C"). NetworkTexture is already fully var(--color-*)-driven
          so it adapts automatically; the two ParallaxArtifact photos are
          full-color images at low opacity and read fine against either
          background. */}
      {/* bg-[var(--color-onyx)] on this wrapper (not just relying on each
          inner section's own bg) matters: `.reading-light` only overrides
          CSS custom properties for descendants -- <body>'s own background
          would otherwise still show through any gap, since body is an
          ancestor of this div, not inside it. */}
      <div className={`bg-[var(--color-onyx)] ${isLight ? 'reading-light' : ''}`}>
      <div className="relative z-10 mx-auto flex max-w-2xl justify-end px-6 pt-10">
        <ReadingThemeToggle isLight={isLight} onToggle={toggle} />
      </div>
      <section
        ref={missionRef}
        className="relative overflow-hidden bg-[var(--color-onyx)] px-6 py-24"
      >
        <NetworkTexture />
        <ParallaxArtifact
          src={cultureWoodFigures}
          alt=""
          targetRef={missionRef}
          depth={200}
          opacity={0.32}
          className="left-[4%] top-[10%] w-[220px] md:w-[300px]"
        />
        <ParallaxArtifact
          src={cultureKing}
          alt=""
          targetRef={missionRef}
          depth={340}
          opacity={0.34}
          className="right-[5%] bottom-[8%] w-[190px] md:w-[260px]"
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 48% 42% at 50% 50%, rgba(11,11,13,0.6), transparent 68%)' }}
        />
        <div className="relative mx-auto max-w-2xl space-y-10 text-center">
          {/* Definitions moved into their own frosted lightbox 2026-11-25, ahead
              of the mission paragraph (not inline at its start), per Hero's
              "put the definitions in a frosted lightbox and keep them before
              the paragraph." Same frosted-panel treatment as the paragraphs
              below, just its own separate block. */}
          <div className="rounded-sm border border-[var(--color-gold)]/20 bg-[var(--color-onyx)]/55 px-5 py-4 text-lg leading-relaxed text-[var(--color-titanium)] backdrop-blur-[2px] md:text-xl">
            <span className="text-[var(--color-gold)]">Sovereign</span>: supreme rule or authority.{' '}
            <span className="text-[var(--color-gold)]">University</span>: the universe around us that we
            literally create through the use of our minds.
          </div>
          <p className="rounded-sm bg-[var(--color-onyx)]/45 px-4 py-3 text-lg leading-relaxed text-[var(--color-titanium)] backdrop-blur-[1px] md:text-xl">
            <span className="text-[var(--color-paper)]">Sovereign University</span> represents the idea that
            retaining supreme rule and authority over our minds is the current-day call to action for families
            and individuals looking for new options to revise or replace old paradigms and control their own
            realities.
          </p>
          <p className="rounded-sm bg-[var(--color-onyx)]/45 px-4 py-3 text-lg leading-relaxed text-[var(--color-titanium)] backdrop-blur-[1px] md:text-xl">
            We educate from a non-dualistic perspective in which all things are understood to be part of a
            greater whole; and that nothing exists in isolation or independently of its context. By recognizing
            and embracing this interconnectedness, we cultivate greater empathy, compassion, and understanding
            for our community and for the world as a whole. We also understand how this interconnectedness
            allows us to manipulate our realities to produce and manifest our lives as we know it.
          </p>
        </div>
      </section>

      {/* Our Vision — a short pull-style statement, set apart from the
          surrounding paragraphs. */}
      <section className="relative border-y border-[var(--color-gold)]/25 bg-[var(--color-onyx-2)] px-6 py-16">
        <div className="mx-auto max-w-xl text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold)]">Our Vision</p>
          <p className="mt-4 font-[var(--font-display)] text-2xl leading-snug text-[var(--color-paper)] md:text-3xl">
            To provide the most innovative, culturally competent, relevant, and rewarding educational
            experiences.
          </p>
        </div>
      </section>

      {/* Our Curriculum. */}
      <section className="relative bg-[var(--color-onyx)] px-6 py-20">
        <div className="mx-auto max-w-2xl text-left">
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold)]">Our Curriculum</p>
          <p className="mt-4 text-lg leading-relaxed text-[var(--color-titanium)] md:text-xl">
            The backbone of our curriculum is a dualistic approach in which learners stay grounded but are also
            encouraged to blaze their own trail into the future. We take this quite literally as we put emphasis
            on both Black and indigenous agriculture/farming practices (grounded), and the study and ecstatic
            use of technology (future-focused). We interpret quantum studies as a bridge between both approaches,
            and this trinity forms the basis for our interconnected, experiential approach to learning and
            self-mastery. This idea is best encapsulated in our mission:
          </p>
        </div>
      </section>

      {/* The mission statement itself, as a standalone oversized gold
          pull-quote — the copy's own emotional high point. */}
      <section className="relative overflow-hidden bg-[var(--color-onyx)] px-6 pb-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="font-[var(--font-display)] text-3xl italic leading-snug text-[var(--color-gold)] md:text-5xl">
            Encouraging freedom of thought, through studying the past, and staying in the present to secure
            the future.
          </p>
        </div>
      </section>
      </div>

      {/* Core Values — 3 parallel values, not a sequence, so no numbering
          (design rule: only number real sequences). Rebuilt 2026-11-25:
          each value is now its own full section with a looping video
          background (the 3 clips Hero attached, matched to each value by
          duration — 10s/7s/45s — rather than guessed from filename, since
          all three arrived as unlabeled downloads/a screen recording). A
          flat onyx tint plus a text panel keeps the value's title/body
          legible over the footage, same register as the video-background
          treatment already used on TierPreview and Approaches to Learning. */}
      <div className="border-t border-[var(--color-gold)]/25">
        {CORE_VALUES.map((value) => (
          // Desktop reworked 2026-11-28 (Hero: "resolution of the backgrounds
          // is blurred, make them three smaller bordered sections that sit
          // on top of the black starry background"). Confirmed via ffprobe:
          // all 3 clips are only 480px-wide phone exports -- stretched by
          // object-cover across a full-width 70vh section, that's a 3-4x
          // upscale, which is exactly what read as blurry. Shrinking the
          // display size (not just adding a border) is what actually fixes
          // that, as a side effect of the smaller-card look Hero asked for.
          // Mobile keeps the original full-bleed 70vh band untouched --
          // nothing below here changes unless prefixed md:.
          <section
            key={value.title}
            className="relative flex min-h-[70vh] items-center overflow-hidden px-6 py-20 md:min-h-0 md:justify-center md:px-6 md:py-16"
          >
            {/* `contents` (mobile): this div generates no box of its own, so
                its children lay out exactly as if they were direct children
                of `section`, same as before this wrapper existed -- mobile
                is pixel-for-pixel unchanged. `md:block` cancels `contents`
                at the breakpoint and turns this into the actual bordered
                card: a fixed 16:9 frame, sized well under the viewport width
                so StarField's starfield (rendered globally, behind every
                route, App.jsx) shows as solid black-and-stars on either
                side, per Hero's "sit on top of the black starry
                background". */}
            <div className="contents md:relative md:block md:aspect-video md:w-[min(90vw,620px)] md:overflow-hidden md:rounded-sm md:border md:border-[var(--color-gold)]/35 md:shadow-[0_0_55px_rgba(0,0,0,0.5)]">
              <video
                autoPlay
                loop
                muted
                playsInline
                disablePictureInPicture
                disableRemotePlayback
                controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
                tabIndex={-1}
                src={value.video}
                className="pointer-events-none absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-[var(--color-onyx)]/55" />
              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: 'radial-gradient(ellipse 60% 55% at 50% 50%, rgba(11,11,13,0.6), transparent 72%)' }}
              />
              {/* In-flow on mobile (unchanged); on desktop this now overlays
                  centered on top of the card instead of sitting in normal
                  flow, so it doesn't add its own height to the frame. */}
              <div className="relative mx-auto max-w-2xl rounded-sm bg-[var(--color-onyx)]/40 px-6 py-8 text-center backdrop-blur-[2px] md:absolute md:left-1/2 md:top-1/2 md:z-10 md:w-[85%] md:max-w-sm md:-translate-x-1/2 md:-translate-y-1/2 md:px-6 md:py-6">
                <h3 className="font-[var(--font-display)] text-2xl font-semibold text-[var(--color-paper)] md:text-2xl">
                  {value.title}
                </h3>
                <p className="mt-4 text-base leading-relaxed text-[var(--color-titanium)] md:mt-3 md:text-sm">
                  {value.body}
                </p>
              </div>
            </div>
          </section>
        ))}
      </div>
    </main>
  )
}

const CORE_VALUES = [
  {
    title: 'Sovereignty of Self',
    video: selfBg,
    body:
      'Empowerment, through an understanding of our connection to the Earth and the Cosmos. Encouraging greatness by drawing parallels between the nature and greatness of the physical world and the nature of greatness within us.',
  },
  {
    title: 'Sovereignty, Science and Spirituality',
    video: scienceBg,
    body:
      'Exploring the areas of commonality between quantum physics and many Eastern/Indigenous spirituality practices and philosophies. Promotion of the realization that people, plants, planets, particles, positions, and perspectives (thoughts) can all be reduced to patterns.',
  },
  {
    title: 'Critical Thinking',
    video: criticalBg,
    body:
      'Sovereign scholars are critical, creative, and reflective thinkers, decision makers, and problem solvers who access cooperation and collaboration to achieve goals.',
  },
]
