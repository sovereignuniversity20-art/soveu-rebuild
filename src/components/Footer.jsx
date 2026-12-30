import { Link, useLocation } from 'react-router-dom'

// No footer in the classroom hallway or inside a classroom (Hero,
// 2026-12-08): those pages are places to stand in, not pages to scroll.
// Lessons (/classroom/<class>/module/<n>) keep it.
const IMMERSIVE = /^\/classroom(\/[^/]+)?\/?$/

export default function Footer() {
  const { pathname } = useLocation()
  if (IMMERSIVE.test(pathname)) return null
  return (
    <footer className="[html[data-gate=closed]_&]:hidden border-t border-[var(--color-onyx-2)] px-6 py-10">
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-3">
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <circle cx="12" cy="12" r="9" fill="none" stroke="var(--color-gold)" strokeWidth="1" opacity="0.7" />
        </svg>
        <span className="text-xs tracking-[0.08em] text-[var(--color-titanium)]">SOVEREIGN UNIVERSITY</span>
        {/* Tagline added 2026-11-25 per Hero's direct request. */}
        <span className="font-display text-sm italic text-[var(--color-gold)]">Sovereignty Begins with Freedom of Thought</span>
        <Link to="/community-map" className="inline-flex min-h-[44px] items-center text-sm text-[var(--color-gold)] underline underline-offset-2">
          Community Globe
        </Link>
        {/* Real footer links (FAQ, Privacy, Donate, contact) land in step 9. */}
      </div>
    </footer>
  )
}
