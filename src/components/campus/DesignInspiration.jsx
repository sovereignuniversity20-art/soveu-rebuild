import { useEffect, useId, useState } from 'react'

/**
 * The photo and art credits, folded into one small balloon (2026-12-11,
 * Hero: "The text at the bottom is too long. Hide it in a clickable balloon
 * labeled design inspiration"). One tap opens the full credits, which the
 * Creative Commons licenses require to be reachable; tap again or press
 * Escape to close.
 */
export default function DesignInspiration({ children, className = '' }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])
  return (
    <div className={`mx-auto flex max-w-3xl flex-col items-center ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="inline-flex items-center gap-2 rounded-full border border-[var(--color-gold)]/50 bg-[var(--color-onyx)]/80 px-4 py-2 text-xs font-semibold tracking-[0.08em] text-[var(--color-gold)] backdrop-blur-sm transition-colors hover:border-[var(--color-gold)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-gold)]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
          <path d="M12 3 L13.6 9.2 L20 10.5 L13.6 12.4 L12 19 L10.4 12.4 L4 10.5 L10.4 9.2 Z" fill="currentColor" />
        </svg>
        Design inspiration
        <svg viewBox="0 0 24 24" className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true">
          <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      {open && (
        <div
          id={id}
          className="relative mt-3 w-full rounded-2xl border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/95 px-5 py-4 text-left text-xs leading-relaxed text-[var(--color-titanium)] shadow-[0_20px_60px_rgba(0,0,0,0.6)]"
        >
          <span className="absolute -top-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-l border-t border-[var(--color-gold)]/30 bg-[var(--color-onyx)]" aria-hidden="true" />
          {children}
        </div>
      )}
    </div>
  )
}
