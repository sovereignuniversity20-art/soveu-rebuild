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
export function usePrefersReducedMotion() {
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
      {credit.licenseUrl ? (
        <>
          {', '}
          <a href={credit.licenseUrl} target="_blank" rel="noreferrer" className="text-[var(--color-gold)] hover:underline">
            {credit.licenseLabel || 'license'}
          </a>
        </>
      ) : (
        credit.licenseLabel && `, ${credit.licenseLabel}`
      )}
      {credit.adapted ? `. ${credit.adapted}` : ''}
    </p>
  )
}

/**
 * Small pause/play button for anything that moves on its own (2026-12-02).
 * WCAG 2.2.2: looping motion that starts automatically needs a way to stop
 * it. Sits in the corner of the media it controls.
 */
export function MotionToggle({ paused, onToggle, className = '' }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={paused ? 'Play animation' : 'Pause animation'}
      title={paused ? 'Play' : 'Pause'}
      className={`absolute bottom-2 right-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/55 text-white/90 backdrop-blur-sm transition-colors hover:bg-black/75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-gold)] ${className}`}
    >
      {paused ? (
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" aria-hidden="true"><path d="M6 4l10 6-10 6z" fill="currentColor" /></svg>
      ) : (
        <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" aria-hidden="true"><path d="M5 4h3.5v12H5zM11.5 4H15v12h-3.5z" fill="currentColor" /></svg>
      )}
    </button>
  )
}

/**
 * Plays only while on screen: lessons hide the steps a scholar isn't on,
 * and phones skip autoplay for videos they can't see, so play/pause is
 * driven by visibility instead of the autoplay attribute alone. A scholar
 * who pauses it keeps it paused.
 */
function LoopVideo({ src, poster }) {
  const ref = useRef(null)
  const userPaused = useRef(false)
  const [paused, setPaused] = useState(false)
  useEffect(() => {
    const v = ref.current
    if (!v || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.25 }
    )
    io.observe(v)
    return () => io.disconnect()
  }, [])
  function toggle() {
    const v = ref.current
    if (!v) return
    userPaused.current = !userPaused.current
    setPaused(userPaused.current)
    if (userPaused.current) v.pause()
    else v.play().catch(() => {})
  }
  return (
    <div className="relative h-full w-full">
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
      <MotionToggle paused={paused} onToggle={toggle} />
    </div>
  )
}

/**
 * A line-art figure with an animated glow layer (2026-12-02): the glow is
 * revealed by a band that sweeps from the brain down the nerves. Hidden for
 * reduced motion; pausable.
 */
export function GlowFigure({ block }) {
  const reduced = usePrefersReducedMotion()
  const [paused, setPaused] = useState(false)
  return (
    <div className="relative">
      <img src={block.src} alt={block.alt || ''} className="w-full" loading="lazy" />
      {!reduced && (
        <>
          <img
            src={block.glow}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="nerve-signal pointer-events-none absolute inset-0 h-full w-full"
            style={paused ? { animationPlayState: 'paused' } : undefined}
          />
          <MotionToggle paused={paused} onToggle={() => setPaused((p) => !p)} />
        </>
      )}
    </div>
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

  // Tall figures (2026-12-03, Module 5's whole digestive tract): the picture
  // stays narrow, and the info box sits beside it on wide screens or pins to
  // the bottom of the screen on phones, so a tapped organ's text is always
  // in view without scrolling back down.
  const tall = !!block.tall
  return (
    <figure className={tall ? 'md:grid md:grid-cols-[16rem_minmax(0,1fr)] md:items-start md:gap-6' : undefined}>
      {block.prompt && <p className={`mb-3 text-sm text-[var(--color-titanium)] ${tall ? 'md:col-span-2' : ''}`}>{block.prompt}</p>}
      <div className={`${block.image.panel ? 'rounded-sm bg-white p-3' : ''} ${tall ? 'mx-auto max-w-[16rem]' : ''}`}>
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
      <div className={tall ? 'md:self-stretch' : undefined}>
      <div
        aria-live="polite"
        className={`mt-3 min-h-[5.5rem] rounded-sm border border-[var(--color-gold)]/30 p-4 ${
          tall ? 'sticky bottom-2 z-10 bg-[var(--color-onyx-2)] shadow-lg md:bottom-auto md:top-24 md:mt-0' : 'bg-[var(--color-onyx-2)]/60'
        }`}
      >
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
      </div>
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
