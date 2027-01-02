import { useEffect, useRef, useState } from 'react'

/**
 * Parallax module cover (2026-12-31). A SoveU portrait that moves with the pointer, with the
 * finger or with scrolling, drifting star dust in front of it, and glowing "objects" you can tap.
 * Each hotspot is a label sitting ON the object (centered, two lines when needed); it glows on
 * hover and focus, and tapping it opens a short card under the picture.
 *
 * block = { src, alt, caption, credit, ratio?: '4 / 5', accent?, hotspots: [{ x, y, label, title, text }] }
 * x and y are fractions of the picture (0 to 1).
 */
export default function ParallaxCover({ block, Inline }) {
  const { src, alt = '', caption, credit, ratio = block.wide ? '16 / 9' : '4 / 5', accent = '#f0b24c', hotspots = [] } = block
  const frame = useRef(null)
  const [open, setOpen] = useState(null)

  useEffect(() => {
    const el = frame.current
    if (!el) return undefined
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduced) return undefined
    let raf = 0
    let px = 0
    let py = 0
    let sy = 0
    const apply = () => {
      raf = 0
      el.style.setProperty('--px', px.toFixed(3))
      el.style.setProperty('--py', (py + sy).toFixed(3))
    }
    const queue = () => {
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const onMove = (e) => {
      const r = el.getBoundingClientRect()
      px = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2))
      py = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2))
      queue()
    }
    const onLeave = () => {
      px = 0
      py = 0
      queue()
    }
    // on a phone the picture also shifts as it scrolls through the screen
    const onScroll = () => {
      const r = el.getBoundingClientRect()
      const mid = r.top + r.height / 2
      sy = Math.max(-1, Math.min(1, (mid - window.innerHeight / 2) / window.innerHeight)) * 0.9
      queue()
    }
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => {
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const active = open != null ? hotspots[open] : null
  const bleed = !!(block.bleed || block.cover)
  // the fade under overlaid text follows the page color, so it is dark in dark mode and light (with charcoal text) in light reading mode
  const onFade = (h) => !!block.overlay && h.y > 0.64
  const fade = (a) => `color-mix(in srgb, var(--color-onyx) ${Math.round(a * 100)}%, transparent)`

  return (
    <figure className={bleed ? 'relative left-1/2 w-screen -translate-x-1/2' : `mx-auto w-full ${block.wide ? 'max-w-3xl' : 'max-w-sm'}`}>
      <style>{`
        @keyframes pc-drift-a { from { background-position: 0 0, 0 0, 0 0 } to { background-position: -120px 160px, 90px 140px, -60px 110px } }
        @keyframes pc-drift-b { from { background-position: 0 0, 0 0 } to { background-position: 140px -200px, -110px -170px } }
        @keyframes pc-twinkle { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
        @keyframes pc-ping { 0% { transform: scale(.85); opacity: .9 } 100% { transform: scale(1.9); opacity: 0 } }
        @media (prefers-reduced-motion: reduce) { .pc-anim { animation: none !important } }
      `}</style>
      <div
        ref={frame}
        className={`relative w-full select-none overflow-hidden bg-black ${bleed ? 'mx-auto max-h-[86vh]' : 'rounded-sm border border-[var(--color-gold)]/30 shadow-[0_24px_60px_-24px_rgba(0,0,0,0.95)]'}`}
        style={{ aspectRatio: bleed ? (block.cover ? '3 / 4' : block.wide ? '16 / 9' : block.overlay ? '4 / 5.6' : '4 / 5') : ratio, '--px': 0, '--py': 0 }}
      >
        {/* the picture and its tappable objects move together, slowly */}
        <div className="absolute inset-0 will-change-transform" style={{ transform: 'translate3d(calc(var(--px) * -9px), calc(var(--py) * -11px), 0) scale(1.06)' }}>
          <img src={src} alt={alt} draggable="false" decoding="async" className="h-full w-full object-cover" />
          {hotspots.map((h, i) => (
            <button
              key={h.label}
              type="button"
              onClick={() => setOpen(open === i ? null : i)}
              aria-expanded={open === i}
              aria-label={`${h.label}. Tap to learn more.`}
              className="group absolute z-[3] -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none"
              style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%` }}
            >
              <span
                className="pc-anim absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full border"
                style={{ borderColor: accent, animation: 'pc-ping 2.4s ease-out infinite', animationDelay: `${i * 0.6}s` }}
              />
              {bleed ? (
                <span className="relative flex items-center py-3">
                  <span className="relative block h-2.5 w-2.5 rounded-full bg-white/90 ring-1 ring-black/40 transition-all duration-300 group-hover:scale-150 group-hover:shadow-[0_0_16px_3px_rgba(255,255,255,0.9)]" />
                  <span
                    className="absolute left-full top-1/2 ml-2 -translate-y-1/2 whitespace-pre text-left text-[10px] font-semibold uppercase leading-tight tracking-[0.16em] text-white/65 transition-colors duration-300 group-hover:text-white"
                    style={onFade(h) ? { color: 'var(--color-paper)', textShadow: '0 0 8px var(--color-onyx), 0 0 3px var(--color-onyx)' } : { textShadow: '0 1px 8px #000, 0 0 2px #000' }}
                  >
                    {h.label}
                  </span>
                </span>
              ) : (
                <span
                  className="relative flex max-w-[6.5rem] flex-col items-center rounded-2xl bg-[#07080f]/70 px-2.5 py-1 text-center font-[family-name:var(--font-impact)] text-[0.78rem] uppercase leading-tight tracking-[0.08em] text-[#f6e7c3] shadow-[0_0_0_1px_rgba(240,178,76,0.35)] transition duration-300 group-hover:bg-[#1a1208]/85 group-hover:text-[var(--color-gold-bright)] group-hover:shadow-[0_0_22px_rgba(240,178,76,0.85)] group-focus-visible:shadow-[0_0_22px_rgba(240,178,76,0.85)]"
                  style={{ textShadow: '0 1px 6px #000', boxShadow: open === i ? `0 0 22px ${accent}` : undefined }}
                >
                  {h.label.split('\n').map((line) => (
                    <span key={line}>{line}</span>
                  ))}
                </span>
              )}
            </button>
          ))}
        </div>
        {/* star dust in front, moving faster than the picture */}
        <div
          className="pc-anim pointer-events-none absolute inset-[-8%] z-[2] opacity-70 mix-blend-screen"
          style={{
            transform: 'translate3d(calc(var(--px) * -22px), calc(var(--py) * -26px), 0)',
            backgroundImage:
              'radial-gradient(1.4px 1.4px at 20% 30%, #fff 50%, transparent 52%), radial-gradient(1px 1px at 70% 60%, #bfe6ff 50%, transparent 52%), radial-gradient(1.8px 1.8px at 45% 85%, #fff 50%, transparent 52%)',
            backgroundSize: '210px 190px, 160px 170px, 260px 240px',
            animation: 'pc-drift-a 90s linear infinite',
          }}
        />
        <div
          className="pc-anim pointer-events-none absolute inset-[-12%] z-[2] opacity-60 mix-blend-screen"
          style={{
            transform: 'translate3d(calc(var(--px) * -40px), calc(var(--py) * -46px), 0)',
            backgroundImage: 'radial-gradient(2.4px 2.4px at 30% 40%, #fff6dc 45%, transparent 50%), radial-gradient(2px 2px at 80% 20%, #ffffff 45%, transparent 50%)',
            backgroundSize: '340px 300px, 420px 380px',
            animation: 'pc-drift-b 55s linear infinite, pc-twinkle 5s ease-in-out infinite',
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 z-[4]"
          style={{
            background: bleed
              ? 'linear-gradient(to bottom, rgba(9,12,20,.55) 0%, rgba(9,12,20,0) 20%, rgba(9,12,20,0) ' +
                (block.overlay ? `60%, ${fade(0.5)} 78%, ${fade(0.86)} 90%, ${fade(0.97)} 96%` : '78%, rgba(9,12,20,.9) 96%') +
                (block.overlay ? `, ${fade(1)} 100%)` : ', rgb(9,12,20) 100%)')
              : 'radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.55) 100%)',
          }}
        />
        {block.cover && (
          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-[5] mx-auto flex max-w-3xl items-start justify-between px-5 pt-4 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/75"
            style={{ textShadow: '0 1px 8px #000' }}
          >
            <span>{block.masthead || 'Sovereign University'}</span>
            <span>{block.issue}</span>
          </div>
        )}
        {block.cover && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] mx-auto max-w-3xl px-5 pb-5">
            <h2
              className="font-[family-name:var(--font-impact)] text-[clamp(3.4rem,17vw,8rem)] uppercase leading-[0.86] tracking-[0.01em] text-[var(--color-paper)]"
              style={{ textShadow: '0 2px 30px rgba(0,0,0,.6)' }}
            >
              {block.title}
            </h2>
            {block.tagline && <p className="mt-3 max-w-md text-lg italic leading-snug text-[var(--color-paper)]/85">{block.tagline}</p>}
            {Array.isArray(block.coverLines) && (
              <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 border-t border-white/25 pt-3 text-[11px] font-semibold uppercase tracking-[0.16em]" style={{ color: accent }}>
                {block.coverLines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            )}
          </div>
        )}
        {active && block.popup !== 'below' && (
          <div
            key={open}
            role="status"
            className="absolute z-[7] rounded-sm border-l-[3px] border-[var(--color-gold)] py-2 pl-3 pr-8 text-left shadow-[0_8px_30px_rgba(0,0,0,.45)] backdrop-blur-[3px]"
            style={{
              background: 'color-mix(in srgb, var(--color-onyx) 86%, transparent)',
              [(active.panel?.side || (active.x > 0.5 ? 'left' : 'right')) === 'right' ? 'right' : 'left']: '3%',
              top: `${(active.panel?.top ?? Math.min(Math.max(active.y - 0.16, 0.04), 0.5)) * 100}%`,
              width: '44%',
              maxHeight: '88%',
              overflowY: 'auto',
            }}
          >
            <button
              type="button"
              onClick={() => setOpen(null)}
              aria-label="Close"
              className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-full text-lg leading-none text-[var(--color-paper)]/80 hover:text-[var(--color-paper)]"
            >
              ×
            </button>
            <p className="font-[family-name:var(--font-impact)] text-[clamp(0.78rem,3.2vw,1rem)] uppercase leading-tight tracking-[0.06em] text-[var(--color-gold-bright)]">{active.title}</p>
            <p className="mt-1 text-[clamp(0.68rem,2.9vw,0.86rem)] leading-snug text-[var(--color-paper)]">{active.text}</p>
          </div>
        )}
        {hotspots.length > 0 && open == null && !block.cover && (
          <span className="pointer-events-none absolute inset-x-0 top-2 z-[5] text-center text-[0.7rem] uppercase tracking-[0.18em] text-[#f6e7c3]/80" style={{ textShadow: '0 1px 6px #000' }}>
            Tap a dot
          </span>
        )}
      </div>
      {block.overlay && Inline && (
        <div className="pointer-events-none relative z-[6] mx-auto -mt-14 max-w-3xl px-5">
          <p
            className="text-[18px] leading-[1.65] text-[var(--color-paper)] first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-[family-name:var(--font-impact)] first-letter:text-[4rem] first-letter:leading-[0.8] first-letter:text-[var(--dc)]"
            style={{ '--dc': accent, textShadow: '0 1px 3px var(--color-onyx), 0 2px 16px var(--color-onyx)' }}
          >
            <Inline text={block.overlay} />
          </p>
        </div>
      )}
      {active && block.popup === 'below' && (
        <div className={`mt-3 border-l-[3px] border-[var(--color-gold)] bg-transparent py-1 pl-4 text-left ${bleed ? 'mx-auto max-w-3xl px-5' : ''}`} role="status">
          <p className="font-[family-name:var(--font-impact)] text-sm uppercase tracking-[0.08em] text-[var(--color-gold-bright)]">{active.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-[var(--color-paper)]/90">{active.text}</p>
        </div>
      )}
      {caption && <figcaption className={`mt-2 text-sm text-[var(--color-titanium)] ${bleed ? 'mx-auto max-w-3xl px-5' : ''}`}>{caption}</figcaption>}
      {credit && <p className={`mt-1 text-xs text-[var(--color-titanium)]/70 ${bleed ? 'mx-auto max-w-3xl px-5' : ''}`}>{credit}</p>}
    </figure>
  )
}
