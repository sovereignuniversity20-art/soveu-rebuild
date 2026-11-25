import { useRef } from 'react'
import ManifestoHeading from './ManifestoHeading'
import NetworkTexture from './NetworkTexture'
import ParallaxArtifact from './ParallaxArtifact'
import rosettaStone from '../assets/artifacts/rosetta-stone.webp'
import bronzeAltarGroup from '../assets/artifacts/bronze-altar-group.webp'

export default function Narrative() {
  const sectionRef = useRef(null)

  return (
    <section
      ref={sectionRef}
      id="story"
      // min-h bumped from min-h-screen to 150vh 2026-11-16: the artifacts below
      // only had about one viewport's worth of scroll to drift across, so the
      // parallax read as a single shift rather than something you could watch
      // move continuously — the real Wix robot/drill-rig effect stays on
      // screen for a long scroll (the FAQ/pricing pages beneath it are
      // themselves tall), giving its slow lag plenty of room to be seen. This
      // gives the same room without padding the actual copy.
      className="relative flex min-h-[150vh] items-center justify-center overflow-hidden border-t border-[var(--color-gold)]/25 bg-[var(--color-onyx)] px-6 py-24"
    >
      <NetworkTexture />
      {/* Multi-layer parallax: two British Museum artifact cutouts (backgrounds
          removed 2026-11-16) drifting at different depths, anchoring the
          "ancient learning and intuition" half of the dualistic-contrast brief
          with a real object rather than only description. Rosetta Stone sits
          further back (shallower depth, more faded) on the left; the bronze
          altar-group sits slightly closer (deeper travel) on the right, so
          the two move at visibly different rates as the section scrolls. */}
      <ParallaxArtifact
        src={rosettaStone}
        alt=""
        targetRef={sectionRef}
        depth={200}
        opacity={0.22}
        className="left-[4%] top-[8%] w-[180px] md:w-[260px]"
      />
      <ParallaxArtifact
        src={bronzeAltarGroup}
        alt=""
        targetRef={sectionRef}
        depth={420}
        opacity={0.28}
        className="right-[5%] bottom-[6%] w-[160px] md:w-[230px]"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 48% 32% at 50% 50%, rgba(11,11,13,0.78), transparent 68%)' }}
      />

      <div className="relative mx-auto max-w-4xl text-center">
        <ManifestoHeading />
        <p className="mx-auto mt-10 max-w-2xl text-lg leading-relaxed text-[var(--color-titanium)] md:text-xl">
          Sovereign University is the number one culturally-competent digital learning ecosystem, rooted in
          land, memory, technology and imagination. We exist because the stories, systems, and knowledge that
          shaped us were never meant to be forgotten, only buried under curricula that left us out. We're
          reclaiming that knowledge and putting it in a format built for now: self paced, community driven, and
          honest about where it comes from.
        </p>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-[var(--color-titanium)] md:text-xl">
          We educate from a non-dualistic perspective in which all things are understood to be part of a
          greater whole. We understand that nothing exists in isolation or independently of its context. By
          recognizing and embracing this interconnectedness, we cultivate greater empathy, compassion, and
          understanding for our community and for the world as a whole.
        </p>
      </div>
    </section>
  )
}
