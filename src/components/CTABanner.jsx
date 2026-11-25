import Swirl from './Swirl'
import ShiftingBlack from './ShiftingBlack'

/**
 * Placeholder only — Hero wasn't sold on the first CTA draft and is still
 * deciding on the wording (see project plan, Open items). Marked visibly as
 * pending so it's never mistaken for approved copy if this ships as-is.
 */
export default function CTABanner() {
  return (
    <section
      id="cta"
      className="relative flex min-h-[60vh] items-center justify-center overflow-hidden border-y border-[var(--color-gold)]/25 px-6 py-20"
    >
      <ShiftingBlack />
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 opacity-50">
        <Swirl size={400} dim />
      </div>
      <div className="relative mx-auto max-w-2xl text-center">
        <p className="font-[var(--font-display)] text-2xl italic text-[var(--color-titanium)] md:text-3xl">
          CTA banner copy pending Hero's approval.
        </p>
      </div>
    </section>
  )
}
