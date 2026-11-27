/**
 * Back-to-top affordance, added 2026-11-27 per Hero's request for something
 * at the bottom of the homepage to get back up quickly. Plain window scroll
 * (not a route change), so it works from anywhere on the page regardless of
 * which section the person has scrolled into.
 */
export default function BackToTop() {
  return (
    <div className="flex justify-center py-10">
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="group flex flex-col items-center gap-2 text-[var(--color-titanium)] transition-colors hover:text-[var(--color-gold)]"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className="transition-transform duration-200 group-hover:-translate-y-1"
        >
          <path d="M12 19V5M12 5L5 12M12 5l7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-[11px] uppercase tracking-[0.12em]">Back to top</span>
      </button>
    </div>
  )
}
