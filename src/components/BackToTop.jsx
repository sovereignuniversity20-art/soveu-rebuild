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
      className={`group fixed right-4 top-1/2 z-[150] flex -translate-y-1/2 flex-col items-center gap-1 rounded-full border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-3 text-[var(--color-titanium)] backdrop-blur-sm transition-all duration-300 hover:border-[var(--color-gold)]/60 hover:text-[var(--color-gold)] md:right-6 ${
        visible ? 'opacity-100' : 'pointer-events-none translate-x-4 opacity-0'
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
