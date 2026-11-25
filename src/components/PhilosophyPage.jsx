import NetworkTexture from './NetworkTexture'
import manPortrait from '../assets/philosophy/man-portrait.webp'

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
  return (
    <main className="relative">
      {/* Hero: bold type above and below a centered, full-color portrait,
          thin gold lines flanking it for an "around" frame, per Hero's
          direct brief. A radial scrim behind the whole stack keeps both
          the type and the photo's edges legible against the page's own
          starfield background (design rule 6: scrims, not flat dimming). */}
      <section className="relative flex flex-col items-center overflow-hidden px-6 pb-16 pt-28 text-center">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: 'radial-gradient(ellipse 60% 55% at 50% 45%, rgba(11,11,13,0.55), transparent 70%)' }}
        />
        <h1 className="relative z-10 font-[var(--font-impact)] uppercase leading-[0.86] tracking-tight text-[var(--color-paper)] text-[13vw] md:text-[7vw]">
          Sovereign
        </h1>

        <div className="relative z-10 mt-6 flex items-center gap-4 md:mt-8 md:gap-8">
          <span className="h-px w-16 bg-[linear-gradient(to_right,transparent,var(--color-gold))] opacity-70 md:w-32" />
          <img
            src={manPortrait}
            alt=""
            className="h-[48vh] w-auto max-w-[80vw] rounded-sm object-cover shadow-[0_20px_60px_rgba(0,0,0,0.6)] md:h-[56vh]"
          />
          <span className="h-px w-16 bg-[linear-gradient(to_left,transparent,var(--color-gold))] opacity-70 md:w-32" />
        </div>

        <h1 className="relative z-10 mt-6 font-[var(--font-impact)] uppercase leading-[0.86] tracking-tight text-[var(--color-gold)] text-[13vw] md:text-[7vw]">
          Philosophy
        </h1>
      </section>

      {/* Dictionary-style term definitions, a direct nod to the dictionary
          in the hero photo rather than a decorative flourish. */}
      <section className="relative overflow-hidden border-t border-[var(--color-gold)]/25 bg-[var(--color-onyx)] px-6 py-20">
        <NetworkTexture opacity={0.1} />
        <div className="relative mx-auto max-w-2xl space-y-8 text-left">
          <p className="font-[var(--font-display)] text-xl leading-relaxed text-[var(--color-paper)] md:text-2xl">
            <span className="text-[var(--color-gold)]">Sovereign</span> — supreme rule or authority.
          </p>
          <p className="font-[var(--font-display)] text-xl italic leading-relaxed text-[var(--color-paper)] md:text-2xl">
            <span className="not-italic text-[var(--color-gold)]">University</span> — the universe around us
            that we literally create through the use of our minds.
          </p>
        </div>
      </section>

      {/* Mission + non-dualistic education copy. */}
      <section className="relative bg-[var(--color-onyx)] px-6 py-20">
        <div className="mx-auto max-w-2xl space-y-6 text-center">
          <p className="text-lg leading-relaxed text-[var(--color-titanium)] md:text-xl">
            <span className="text-[var(--color-paper)]">Sovereign University</span> represents the idea that
            retaining supreme rule and authority over our minds is the current-day call to action for families
            and individuals looking for new options to revise or replace old paradigms and control their own
            realities.
          </p>
          <p className="text-lg leading-relaxed text-[var(--color-titanium)] md:text-xl">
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

      {/* Core Values — 3 parallel values, not a sequence, so no numbering
          (design rule: only number real sequences). Kept as a plain
          vertical-bar list, matching the Wix source's own structure,
          restyled into the site's type system. */}
      <section className="relative border-t border-[var(--color-gold)]/25 bg-[var(--color-onyx-2)] px-6 py-20">
        <h2 className="mx-auto mb-12 max-w-2xl text-center font-[var(--font-display)] text-3xl font-semibold text-[var(--color-paper)] md:text-5xl">
          Core Values
        </h2>
        <div className="mx-auto max-w-2xl divide-y divide-[var(--color-gold)]/15">
          {CORE_VALUES.map((value) => (
            <div key={value.title} className="flex gap-5 py-8">
              <span className="mt-1 h-full w-1 shrink-0 rounded-full bg-[var(--color-gold)]" />
              <div>
                <h3 className="font-[var(--font-display)] text-xl font-semibold text-[var(--color-paper)] md:text-2xl">
                  {value.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-[var(--color-titanium)] md:text-lg">
                  {value.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  )
}

const CORE_VALUES = [
  {
    title: 'Sovereignty of Self',
    body:
      'Empowerment, through an understanding of our connection to the Earth and the Cosmos. Encouraging greatness by drawing parallels between the nature and greatness of the physical world and the nature of greatness within us.',
  },
  {
    title: 'Sovereignty, Science and Spirituality',
    body:
      'Exploring the areas of commonality between quantum physics and many Eastern/Indigenous spirituality practices and philosophies. Promotion of the realization that people, plants, planets, particles, positions, and perspectives (thoughts) can all be reduced to patterns.',
  },
  {
    title: 'Critical Thinking',
    body:
      'Sovereign scholars are critical, creative, and reflective thinkers, decision makers, and problem solvers who access cooperation and collaboration to achieve goals.',
  },
]
