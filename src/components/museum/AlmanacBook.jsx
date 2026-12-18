import { useEffect, useState } from 'react'

/* A copy of Banneker's 1792 almanac that a scholar can flip through, page by
 * page, like the book on the table. The pages are real scans (Library of
 * Congress, public domain). It opens on the title page. To add the rest of
 * the almanac, add the page images to PAGES in order: sheets pair them up,
 * front and back. */

const B = '/media/museum/banneker/'
const ALTS = {
  1: 'The title page of Benjamin Banneker’s almanac and ephemeris for 1792, printed in Baltimore.',
  4: 'A page headed Eclipses for the Year 1792, giving the times of a solar eclipse and a lunar eclipse.',
  6: 'The anatomy of man’s body, governed by the twelve constellations, with the characters of the planets.',
  7: 'The January page: Moon phases, planets’ places, and sunrise and sunset for each day.',
}
const PAGES = Array.from({ length: 48 }, (_, i) => {
  const n = i + 1
  const alt = ALTS[n] || `Page ${n} of Benjamin Banneker’s almanac for 1792.`
  return { src: `${B}book/p${String(n).padStart(2, '0')}.webp`, alt }
})

const TB = '/media/museum/timbuktu/book/'
const TD = '/media/museum/timbuktu/docs/'
const TB_PAGES = [
  { src: `${TD}calc-numbers.webp`, alt: 'A page from On the Calculation of Numbers in the Science of Astronomy, brown ink with red heading lines.' },
  { src: `${TD}stars-portend.webp`, alt: 'A stained page with the Arabic title of Knowledge of the Movement of the Stars at the top.' },
  { src: `${TD}circles-l.webp`, alt: 'A manuscript page with two circular diagrams divided into labelled rings.' },
  { src: `${TD}circles-r.webp`, alt: 'A manuscript page with a large circular diagram of labelled rings above lines of Arabic.' },
  { src: `${TD}tables-l.webp`, alt: 'A manuscript page ruled in red ink into a grid of numbers.' },
  { src: `${TD}tables-r.webp`, alt: 'A manuscript page ruled in red ink into a grid of numbers, with stains.' },
  ...Array.from({ length: 64 }, (_, i) => ({
    src: `${TB}p${String(i + 1).padStart(2, '0')}.webp`,
    alt: `Page ${i + 1} of a handwritten Arabic manuscript from Timbuktu, brown ink on aged paper.`,
  })),
]
const BOOKS = {
  almanac: {
    title: 'Banneker’s almanac, 1792',
    pages: PAGES,
    ratio: '0.58',
    label: 'Banneker’s almanac on the table. Turn the pages.',
    credit: 'Real page scans: Library of Congress, Rare Book and Special Collections Division, public domain.',
    href: 'https://www.loc.gov/item/98650590/',
    link: 'See the whole almanac',
  },
  timbuktu: {
    title: 'Manuscripts from Timbuktu',
    pages: TB_PAGES,
    ratio: '0.76',
    label: 'Manuscripts from Timbuktu. Turn the pages.',
    credit:
      'The first six pages are astronomy and mathematics manuscripts: two from the Mamma Haidara Commemorative Library (World Digital Library, Library of Congress) and four pages from photographs by EurAstro, Mission to Mali, 2007. All public domain as listed. The rest is the Book of the Blessed Merits of Crafts and Agriculture, also from the Mamma Haidara library: it is about crafts and farming, not the stars.',
    href: 'https://www.wdl.org/en/item/9669/',
    link: 'See the crafts and agriculture book',
  },
}

export default function AlmanacBook({ onClose, onContinue, which = 'almanac', book = null, closeLabel = 'Back to the gallery', embedded = false }) {
  const BK = book || BOOKS[which]
  const PAGES = BK.pages
  const sheets = []
  for (let n = 0; n < PAGES.length; n += 2) sheets.push({ front: PAGES[n], back: PAGES[n + 1] || null })
  const [turned, setTurned] = useState(0) // how many sheets have been turned
  const total = sheets.length
  /* On a phone held upright a spread is too small to read, so it shows one page at a time. */
  const [single, setSingle] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 639px)').matches)
  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 639px)')
    if (!mq) return
    const f = () => setSingle(mq.matches)
    mq.addEventListener?.('change', f)
    return () => mq.removeEventListener?.('change', f)
  }, [])
  const [pi, setPi] = useState(0)
  const [full, setFull] = useState(false)
  const forward = () => (single ? setPi((p) => Math.min(PAGES.length - 1, p + 1)) : setTurned((t) => Math.min(total, t + 1)))
  const back = () => (single ? setPi((p) => Math.max(0, p - 1)) : setTurned((t) => Math.max(0, t - 1)))
  /* Full screen: bigger pages with everything else tucked away. Uses the browser's own full screen where it has one. */
  const toggleFull = () => {
    const next = !full
    setFull(next)
    try {
      if (next) document.documentElement.requestFullscreen?.()
      else if (document.fullscreenElement) document.exitFullscreen?.()
    } catch {
      /* some phones have no full screen: the bigger view still works */
    }
  }
  useEffect(() => {
    const f = () => {
      if (!document.fullscreenElement) setFull(false)
    }
    document.addEventListener('fullscreenchange', f)
    return () => {
      document.removeEventListener('fullscreenchange', f)
      if (document.fullscreenElement) document.exitFullscreen?.()
    }
  }, [])

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft' || e.key === 'Escape') e.stopPropagation()
      if (e.key === 'ArrowRight') forward()
      else if (e.key === 'ArrowLeft') back()
      else if (e.key === 'Escape') {
        if (full) {
          setFull(false)
          if (document.fullscreenElement) document.exitFullscreen?.()
        } else onClose()
      }
    }
    window.addEventListener('keydown', key, true)
    return () => window.removeEventListener('keydown', key, true)
  }, [onClose, full, single])

  // swipe from left to right goes forward, like everywhere else in the room
  const [sx, setSx] = useState(null)

  /* Inside the slideshow its footer bar sits along the bottom, so the book keeps clear of it. */
  const ex = embedded ? 64 : 0
  const pageStyle = { aspectRatio: BK.ratio, width: full ? `min(48vw, calc((100svh - ${110 + ex}px) * ${BK.ratio}))` : `min(46vw, calc((100svh - ${230 + ex}px) * ${BK.ratio}))` }
  const singleStyle = { aspectRatio: BK.ratio, width: full ? `min(96vw, calc((100svh - ${120 + ex}px) * ${BK.ratio}))` : `min(94vw, calc((100svh - ${330 + ex}px) * ${BK.ratio}))` }
  const closed = turned === 0
  const shift = closed ? 'translateX(-25%)' : turned === total ? 'translateX(25%)' : 'translateX(0)'

  return (
    <div
      className={`fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#05060d] px-3 text-[#f1e6cf] ${embedded ? 'pb-[72px]' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={BK.label}
      onPointerDown={(e) => !e.target.closest('button,a') && setSx(e.clientX)}
      onPointerUp={(e) => {
        if (sx === null) return
        const dx = e.clientX - sx
        if (dx > 70) forward()
        else if (dx < -70) back()
        setSx(null)
      }}
    >
      <button
        type="button"
        onClick={toggleFull}
        aria-pressed={full}
        className="absolute right-3 top-3 z-20 inline-flex min-h-[40px] items-center rounded-full border border-[#c9a24b]/60 bg-[#05060d]/80 px-4 text-sm hover:bg-white/10"
      >
        {full ? 'Exit full screen' : 'Full screen'}
      </button>
      {!full && <p className="relative z-10 mb-3 mt-4 text-center font-serif text-lg md:mt-0 md:text-xl">{BK.title}</p>}
      {single && (
        <div className="relative" style={singleStyle}>
          <style>{`@keyframes ab-in { from { opacity: 0; transform: translateX(26px) } to { opacity: 1; transform: none } }`}</style>
          <img
            key={pi}
            src={PAGES[pi].src}
            alt={PAGES[pi].alt}
            draggable={false}
            className="h-full w-full rounded-sm object-cover object-top shadow-[0_10px_24px_rgba(0,0,0,0.55)]"
            style={{ animation: 'ab-in .45s ease' }}
          />
        </div>
      )}
      <div className={`relative ${single ? 'hidden' : ''}`} style={{ perspective: 2400, transition: 'transform .8s ease', transform: shift }}>
        <div className="relative flex" style={{ transformStyle: 'preserve-3d' }}>
          {/* left side: the back of every sheet already turned */}
          <div style={pageStyle} className="relative">
            {sheets.map((s, n) =>
              n < turned && s.back ? (
                <img
                  key={n}
                  src={s.back.src}
                  alt={s.back.alt}
                  draggable={false}
                  className="absolute inset-0 h-full w-full rounded-l-sm object-cover object-top shadow-[0_10px_24px_rgba(0,0,0,0.55)]"
                  style={{ zIndex: n }}
                />
              ) : null
            )}
            {turned > 0 && !sheets[turned - 1].back && <div className="absolute inset-0 rounded-l-sm bg-[#d9cfb4]" />}
          </div>
          {/* right side: sheets that turn */}
          <div style={pageStyle} className="relative">
            {sheets.map((s, n) => {
              const flipped = n < turned
              return (
                <div
                  key={n}
                  className="absolute inset-0"
                  style={{
                    transformStyle: 'preserve-3d',
                    transformOrigin: 'left center',
                    transition: 'transform 1s cubic-bezier(.5,0,.2,1)',
                    transform: `rotateY(${flipped ? -180 : 0}deg)`,
                    zIndex: flipped ? n : total - n,
                  }}
                >
                  <img
                    src={s.front.src}
                    alt={s.front.alt}
                    draggable={false}
                    className="absolute inset-0 h-full w-full rounded-r-sm object-cover object-top shadow-[0_10px_24px_rgba(0,0,0,0.55)]"
                    style={{ backfaceVisibility: 'hidden' }}
                  />
                  <div className="absolute inset-0 rounded-l-sm" style={{ transform: 'rotateY(180deg)', backfaceVisibility: 'hidden', background: s.back ? undefined : '#d9cfb4' }}>
                    {s.back && <img src={s.back.src} alt={s.back.alt} draggable={false} className="h-full w-full rounded-l-sm object-cover object-top" />}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
      <div className="relative z-10 mt-4 flex items-center gap-3">
        <button
          type="button"
          onClick={back}
          disabled={single ? pi === 0 : turned === 0}
          aria-label="Turn back a page"
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/60 text-lg disabled:opacity-30"
        >
          ‹
        </button>
        <p className="min-w-[9rem] text-center text-sm text-[#e7b95a]">
          {single
            ? `Page ${pi + 1} of ${PAGES.length}`
            : turned === 0
              ? BK.firstLabel || (which === 'almanac' ? 'Title page' : 'First page')
              : turned === total
                ? `Page ${PAGES.length}`
                : `Pages ${turned * 2} and ${turned * 2 + 1} of ${PAGES.length}`}
        </p>
        <button
          type="button"
          onClick={forward}
          disabled={single ? pi === PAGES.length - 1 : turned === total}
          aria-label="Turn the page"
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/60 text-lg disabled:opacity-30"
        >
          ›
        </button>
      </div>
      <p className={`relative z-10 mt-2 max-w-xl text-center text-[11px] leading-snug text-[#f1e6cf]/60 ${full ? 'hidden' : ''}`}>
        {BK.credit}{' '}
        {BK.href && (
          <a href={BK.href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
            {BK.link}
          </a>
        )}
      </p>
      <div className={`relative z-10 mt-3 flex flex-wrap items-center justify-center gap-3 ${full ? 'hidden' : ''}`}>
        <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-6 text-sm hover:bg-white/5">
          {closeLabel}
        </button>
        {onContinue && (
          <button type="button" onClick={onContinue} className="inline-flex min-h-[44px] items-center rounded-full bg-[#f0b24c] px-6 text-sm font-semibold text-[#120d04] hover:brightness-110">
            Continue the story
          </button>
        )}
      </div>
    </div>
  )
}
