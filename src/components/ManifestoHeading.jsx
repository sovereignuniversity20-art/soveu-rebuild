/**
 * Bold overlapping-collage type treatment, from the "Hidden Art School
 * Services" zine reference: tight stacked lines, mixed scale per line, one
 * line inverted as a solid cut-out block, a slight rotation for asymmetry.
 * Reserved for this one manifesto line, not the whole page's type system.
 */
export default function ManifestoHeading() {
  return (
    <div className="select-none font-[var(--font-body)] font-medium uppercase leading-[0.82] tracking-tight text-[var(--color-paper)]">
      <div className="text-[13vw] sm:text-[9vw] md:text-[6.5vw]">Where</div>
      <div className="-mt-[0.05em] inline-block -rotate-1 bg-[var(--color-paper)] px-3 text-[13vw] text-[var(--color-onyx)] sm:text-[9vw] md:text-[6.5vw]">
        culture and
      </div>
      <div className="-mt-[0.05em] text-[13vw] text-[var(--color-gold)] sm:text-[9vw] md:text-[6.5vw]">
        curriculum
      </div>
      <div className="-mt-[0.05em] text-[13vw] sm:text-[9vw] md:text-[6.5vw]">connect.</div>
    </div>
  )
}
