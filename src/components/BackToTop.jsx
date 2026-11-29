import { useEffect, useState } from 'react'

/**
 * Back-to-top affordance. Originally (2026-11-27) a plain arrow sitting in
 * normal flow at the bottom of the homepage -- Hero's direct follow-up
 * (2026-11-28): "instead of the back to top arrow being located all the way
 * at the bottom of the page keep it over to the right side so that the user
 * can go back up fast no matter how far down they are- add this to
 * philosophy page too."
 *
 * Rebuilt as a fixed, floating button pinned to the right edge of the
 * viewport rather than a page element -- reachable from any scroll
 * position, not just after scrolling all the way to the bottom. Rendered
 * once in App.jsx (outside <Routes>, alongside StarField/Nav) rather than
 * added page-by-page: "no matter how far down they are" is a property of
 * being signed in everywhere, not of any one page, and it's what actually
 * covers her explicit second ask (Philosophy) along with every other page
 * without a per-page import. Hidden until the user has actually scrolled
 * down some (no reason to show it sitting at the very top of a page), and
 * hidden entirely for reduced-motion users' sake is unnecessary here since
 * the scroll itself is the only motion -- kept smooth regardless.
 *
 * Moved from vertically-centered (top-1/2) to bottom-anchored 2026-11-28
 * (round 7), Hero's direct "the back to top arrow is blocking the approaches
 * slide arrow on desktop too": ApproachesToLearning's own carousel next-arrow
 * is `absolute right-3/md:right-6, top-1/2` *within* each slide, and since
 * each slide is close to full-viewport height, its vertical center lands at
 * roughly the same screen position as this button's old vertical center --
 * directly on top of it, with this button's higher z-index (150 vs. the
 * carousel arrow's 40) winning every click. Bottom-right is the far more
 * conventional spot for a back-to-top affordance anyway, and it's nowhere
 * near either carousel arrow's own vertical position.
 */
const SHOW_AFTER_PX = 420

export default function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    function onScroll() {
      setVisible(window.scrollY > SHOW_AFTER_PX)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className={`group fixed bottom-6 right-4 z-[150] flex flex-col items-center gap-1 rounded-full border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-3 text-[var(--color-titanium)] backdrop-blur-sm transition-all duration-300 hover:border-[var(--color-gold)]/60 hover:text-[var(--color-gold)] md:bottom-8 md:right-6 ${
        visible ? 'opacity-100' : 'pointer-events-none translate-y-4 opacity-0'
      }`}
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="transition-transform duration-200 group-hover:-translate-y-0.5"
      >
        <path d="M12 19V5M12 5L5 12M12 5l7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
