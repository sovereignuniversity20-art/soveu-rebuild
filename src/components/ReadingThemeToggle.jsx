/**
 * Small pill control for the scoped light-reading-mode toggle (2026-11-29).
 * Rendered once at the top of the text-heavy block it controls (Philosophy's
 * mission/vision/curriculum copy, a TierPage's body, the Classroom module
 * reader) -- never in the page's dark showcase sections (hero, video
 * backgrounds, Core Values/Classroom Doors), which stay as-is regardless of
 * this toggle. See src/lib/readingTheme.js and index.css's `.reading-light`.
 */
export default function ReadingThemeToggle({ isLight, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isLight}
      className="inline-flex items-center gap-2 rounded-full border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/50 px-4 py-2 text-xs uppercase tracking-wide text-[var(--color-titanium)] backdrop-blur-[1px] transition-colors hover:border-[var(--color-gold)] hover:text-[var(--color-gold)]"
    >
      {isLight ? (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
        </svg>
      )}
      {isLight ? 'Dark mode' : 'Light reading mode'}
    </button>
  )
}
