import { useEffect, useRef, useState } from 'react'

/**
 * Visual content blocks (2026-12-01, Hero: "too much text, needs more
 * visuals and possible interactivity").
 *
 * - `systems`: a card per body system with a short looping video of Hero's
 *   (muted, no controls, paused for reduced-motion users, who see the
 *   still frame instead).
 * - `hotspots`: an illustration with tappable points; each opens that
 *   part's name and job. The points are real buttons, so keyboards and
 *   screen readers reach every one.
 * - `Credit`: the credit line under an image, with the source and license
 *   linked (Servier Medical Art requires CC BY 4.0 attribution).
 */
function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)')
    if (!mq) return
    setReduced(mq.matches)
    const onChange = (e) => setReduced(e.matches)
    mq.addEventListener?.('change', onChange)
    return () => mq.removeEventListener?.('change', onChange)
  }, [])
  return reduced
}

export function Credit({ credit }) {
  if (!credit) return null
  return (
    <p className="mt-2 text-xs text-[var(--color-titanium)]/80">
      {credit.text}
      {credit.sourceUrl && (
        <>
          {' '}
          <a href={credit.sourceUrl} target="_blank" rel="noreferrer" className="text-[var(--color-gold)] hover:underline">
            {credit.sourceLabel || 'Source'}
          </a>
        </>
      )}
      {credit.licenseUrl && (
        <>
          {', '}
          <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="text-[var(--color-gold)] hover:underline">
            {credit.licenseLabel || 'license'}
          </a>
        </>
      )}
      {credit.adapted ? `. ${credit.adapted}` : ''}
    </p>
  )
}

/**
 * Plays only while on screen: lessons hide the steps a scholar isn't on,
 * and phones skip autoplay for videos they can't see, so play/pause is
 * driven by visibility instead of the autoplay attribute alone.
 */
function LoopVideo({ src, poster }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.25 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="metadata"
      aria-hidden="true"
      className="h-full w-full object-cover"
    />
  )
}

export function SystemsBlock({ block }) {
  const reduced = usePrefersReducedMotion()
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-4">
      {block.items.map((item) => (
        <figure key={item.name} className="overflow-hidden rounded-sm border border-[var(--color-titanium)]/20 bg-[var(--color-onyx-2)]/60">
          <div className="aspect-square w-full bg-[#0b1020]">
            {item.video && !reduced ? (
              <LoopVideo src={item.video} poster={item.poster} />
            ) : item.poster ? (
              <img src={item.poster} alt="" className="h-full w-full object-cover" loading="lazy" />
            ) : (
              <div className="flex h-full w-full items-center justify-center" style={{ background: item.color || '#3a2f1f' }}>
                <span className="font-display text-2xl text-[var(--color-paper)]">{item.organ}</span>
              </div>
            )}
          </div>
          <figcaption className="p-3">
            <p className="text-sm font-semibold text-[var(--color-paper)]">{item.name}</p>
            {item.parts && <p className="mt-0.5 text-xs text-[var(--color-gold)]/90">{item.parts}</p>}
            {item.job && <p className="mt-1.5 text-sm leading-snug text-[var(--color-titanium)]">{item.job}</p>}
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export function HotspotsBlock({ block }) {
  const [active, setActive] = useState(null)
  const [seen, setSeen] = useState(() => new Set())
  const spot = active !== null ? block.spots[active] : null

  function open(i) {
    setActive(i)
    setSeen((prev) => new Set(prev).add(i))
  }

  return (
    <figure>
      {block.prompt && <p className="mb-3 text-sm text-[var(--color-titanium)]">{block.prompt}</p>}
      <div className={block.image.panel ? 'rounded-sm bg-white p-3' : undefined}>
      <div className="relative">
        <img src={block.image.src} alt={block.image.alt} className="w-full select-none" draggable="false" />
        {block.spots.map((s, i) => {
          const isActive = i === active
          return (
            <button
              key={s.label}
              type="button"
              onClick={() => open(i)}
              aria-pressed={isActive}
              aria-label={`${s.label}${seen.has(i) ? ' (explored)' : ''}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full p-2"
              style={{ left: `${s.x}%`, top: `${s.y}%` }}
            >
              <span
                className={`block h-5 w-5 rounded-full border-2 border-white shadow-[0_0_0_3px_rgba(0,0,0,0.35)] transition-transform ${
                  isActive ? 'scale-125 bg-[var(--color-gold)]' : seen.has(i) ? 'bg-[var(--color-gold)]/70' : 'bg-[var(--color-gold)] motion-safe:animate-pulse'
                }`}
              />
            </button>
          )
        })}
      </div>
      </div>
      <div aria-live="polite" className="mt-3 min-h-[5.5rem] rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx-2)]/60 p-4">
        {spot ? (
          <>
            <p className="font-display text-lg font-semibold text-[var(--color-gold)]">{spot.label}</p>
            <p className="mt-1 text-sm leading-relaxed text-[var(--color-paper)]">{spot.text}</p>
          </>
        ) : (
          <p className="text-sm text-[var(--color-titanium)]">Tap a gold dot to learn what that part does.</p>
        )}
        <p className="mt-2 text-xs text-[var(--color-titanium)]/70">
          {seen.size} of {block.spots.length} explored
        </p>
      </div>
      <Credit credit={block.image.credit} />
    </figure>
  )
}

/** One looping clip with a caption (2026-12-02), e.g. next to a ritual. */
export function VideoBlock({ block }) {
  const reduced = usePrefersReducedMotion()
  return (
    <figure className="mx-auto max-w-sm overflow-hidden rounded-sm border border-[var(--color-titanium)]/20 bg-[#0b1020]">
      <div className="aspect-square w-full">
        {reduced ? (
          <img src={block.poster} alt={block.alt || ''} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <LoopVideo src={block.src} poster={block.poster} />
        )}
      </div>
      {block.caption && <figcaption className="p-3 text-sm text-[var(--color-titanium)]">{block.caption}</figcaption>}
    </figure>
  )
}
