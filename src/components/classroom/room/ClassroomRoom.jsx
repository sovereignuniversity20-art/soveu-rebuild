import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { lockScroll } from '../../../lib/scrollLock'
import NavArrow from '../../ui/NavArrow'

import { BOOK_SUMMARIES } from '../../../content/bookSummaries'
import { isModuleLocked, isPreviewModule, moduleLabel, splitClassTitle } from '../../../lib/classroom'
import LockedNotice from '../LockedNotice'
import { classProgress } from '../../../lib/progress'
import { fetchMyVaultEntries } from '../../../lib/vault'
import { usePrefersReducedMotion } from '../MediaBlocks'
import RoomScene from './RoomScene'

/**
 * Inside a classroom (2026-12-08). The classroom is one horizontal space
 * (Hero: "swipe horizontally to see the shelf to mimic the room's feel"):
 * scholars arrive facing the room's centerpiece, then swipe, scroll or use
 * the arrows to turn toward the side wall, where the progress slate and a
 * long bookcase of face-out books run along the earthen plaster. Walking
 * right moves through the modules in order. As the wall slides in, the room
 * drifts at a slower pace behind it, so the turn has depth.
 *
 * Every book can be opened, like a library (Hero, 2026-12-08); opening one
 * shows what the module is about. Module 1 of every class is free to read;
 * the rest of the lesson stays with paid tiers, and ModulePage is still the
 * real gate.
 */

const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.55 0 0 0 0 0.36 0 0 0 0 0.22 0 0 0 0.5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

// The side wall, matched to the room: the thatched ring and its warm light
// along the top, earthen plaster lit from above between lamplit pilasters,
// and the dark polished floor at the bottom.
const WALL = {
  backgroundColor: '#2a190f',
  backgroundImage: [
    'linear-gradient(180deg, #120b07 0, #3a2617 3.2%, #7a5333 3.6%, rgba(255,205,140,0.55) 4%, transparent 9%)',
    'linear-gradient(0deg, #0b0806 0, #15100c 7%, rgba(60,40,26,0.9) 7.4%, transparent 10%)',
    'radial-gradient(ellipse 60% 40% at 50% 8%, rgba(255, 190, 120, 0.14), transparent 70%)',
    GRAIN,
    'repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 260px, rgba(0,0,0,0.22) 260px 268px, rgba(255,190,120,0.07) 268px 290px, rgba(0,0,0,0.18) 290px 296px)',
  ].join(', '),
}

const WOOD = 'linear-gradient(180deg, #8a5a33 0%, #6b4223 35%, #4a2c16 100%)'
const WOOD_GRAIN = 'repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 9px, rgba(255,220,170,0.05) 9px 10px, transparent 10px 23px)'
const PLANK_STYLE = { background: `${WOOD_GRAIN}, ${WOOD}`, boxShadow: '0 6px 10px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,220,170,0.25)' }

function Bold({ text }) {
  const parts = String(text || '').split(/(\*\*[^*]+\*\*)/)
  return parts.map((p, i) =>
    p.startsWith('**') ? (
      <strong key={i} className="font-semibold text-[var(--color-paper)]">
        {p.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{p}</span>
    )
  )
}

function TitlePlaque({ title, palette }) {
  const { subject, name } = splitClassTitle(title)
  return (
    <div className="absolute inset-x-0 bottom-5 z-10 flex justify-center px-4 md:bottom-7">
      <div className="max-w-[min(88%,36rem)] rounded-sm border border-[#d9b46a]/70 bg-[#0b0a14]/85 p-1 shadow-[0_0_40px_rgba(0,0,0,0.6)]">
        <div className="rounded-[1px] border border-[#d9b46a]/35 px-5 py-2.5 text-center md:px-7 md:py-3">
          <h1 className="text-[var(--color-paper)]" style={{ fontFamily: 'var(--font-display)' }}>
            {subject && (
              <span className="mb-1 block text-[11px] uppercase tracking-[0.28em]" style={{ color: palette.glow, fontFamily: 'var(--font-body)' }}>
                {subject}
                <span className="sr-only">: </span>
              </span>
            )}
            <span className="block text-xl leading-tight md:text-3xl">{name}</span>
          </h1>
        </div>
      </div>
    </div>
  )
}

/**
 * The progress strip (2026-12-20, Hero: no frame of its own, smaller, over the
 * module list, with the modules and progress in one frame). One groove per
 * module; a groove fills with light when its module is finished.
 */
function ProgressStrip({ total, finishedSet, signedIn, palette }) {
  const done = finishedSet.size
  return (
    <div className="mb-3 flex w-max max-w-[calc(100vw-5rem)] shrink-0 flex-wrap items-center gap-x-3 gap-y-1 md:mb-4">
      <div className="flex gap-[4px]" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => {
          const lit = finishedSet.has(i + 1)
          return (
            <span
              key={i}
              className="h-4 w-[5px] rounded-full"
              style={{
                background: lit ? 'linear-gradient(180deg, #fff3cf, #d9b46a)' : '#2a211a',
                boxShadow: lit ? `0 0 8px ${palette.foil}, 0 0 2px #fff3cf` : 'inset 0 1px 2px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.07)',
              }}
            />
          )
        })}
      </div>
      <p className="text-xs text-[#e9dfcf] md:text-sm">{signedIn ? `${done} of ${total} modules finished` : 'Sign in to keep track of your progress.'}</p>
    </div>
  )
}

/** One face-out book. It sizes itself to the height of its shelf. */
// A scatter of tiny stars on the cloth, for the Astronomy room's books
// (they echo the class's starry door).
const STARRY_CLOTH = [
  'radial-gradient(1px 1px at 18% 22%, rgba(255,240,210,0.8), transparent)',
  'radial-gradient(1px 1px at 72% 14%, rgba(255,240,210,0.6), transparent)',
  'radial-gradient(1.4px 1.4px at 84% 58%, rgba(255,240,210,0.7), transparent)',
  'radial-gradient(1px 1px at 30% 76%, rgba(255,240,210,0.5), transparent)',
  'radial-gradient(1px 1px at 58% 88%, rgba(200,190,255,0.6), transparent)',
  'radial-gradient(1px 1px at 9% 52%, rgba(200,190,255,0.5), transparent)',
].join(', ')

function Book({ mod, palette, status, free, onOpen }) {
  const [artFailed, setArtFailed] = useState(false)
  const tag = mod.published === false ? 'Draft' : free ? 'Free to read' : null
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative block h-full w-full outline-none"
      aria-label={`${moduleLabel(mod.order_index)}: ${mod.title}${status === 'finished' ? ', finished' : status === 'started' ? ', in progress' : ''}${tag ? `, ${tag.toLowerCase()}` : ''}`}
    >
      <span
        className="relative block h-full w-full overflow-hidden rounded-l-[2px] rounded-r-[6px] [@media(hover:hover)]:transition-transform [@media(hover:hover)]:duration-300 [@media(hover:hover)]:ease-out [@media(hover:hover)]:group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5"
        style={{
          background: `${palette.stars ? `${STARRY_CLOTH}, ` : ''}linear-gradient(135deg, ${palette.cover} 0%, ${palette.coverDeep} 100%)`,
          boxShadow: '0 12px 18px -8px rgba(0,0,0,0.8), inset 0 0 0 1px rgba(0,0,0,0.4)',
        }}
      >
        {/* cloth texture */}
        <span
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, rgba(255,255,255,0.03) 0 1px, transparent 1px 3px), repeating-linear-gradient(-45deg, rgba(0,0,0,0.12) 0 1px, transparent 1px 3px)',
          }}
        />
        {/* spine shadow and page edges */}
        <span className="absolute inset-y-0 left-0 w-[7%]" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.55), rgba(255,255,255,0.06) 70%, transparent)' }} />
        <span className="absolute inset-y-[3%] right-0 w-[2.5%]" style={{ background: 'repeating-linear-gradient(180deg, #efe4cc 0 1px, #cdbf9f 1px 2px)' }} />
        {/* gold foil frame */}
        <span className="absolute inset-[7%] rounded-[2px] border" style={{ borderColor: `${palette.foil}99` }} />
        <span className="absolute inset-[9%] rounded-[1px] border" style={{ borderColor: `${palette.foil}40` }} />

        <span className="absolute inset-[11%] flex flex-col items-center text-center">
          <span className="text-[10px] uppercase tracking-[0.2em] md:text-[11px]" style={{ color: palette.foil }}>
            {moduleLabel(mod.order_index)}
          </span>
          <span
            className="relative mt-[7%] w-[56%] overflow-hidden rounded-t-full border"
            style={{ aspectRatio: '1 / 1.12', borderColor: `${palette.foil}88`, boxShadow: `0 0 16px ${palette.glowSoft}` }}
          >
            {mod.cover_art && !artFailed ? (
              <img src={mod.cover_art} alt="" decoding="async" onError={() => setArtFailed(true)} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-2xl" style={{ color: palette.foil, fontFamily: 'var(--font-display)' }}>
                {mod.order_index}
              </span>
            )}
          </span>
          <span className="mt-auto line-clamp-4 font-serif text-[12px] leading-snug text-[#f3ead8] md:text-[13px]">{mod.title}</span>
          {tag && (
            <span className="mt-1.5 text-[9px] uppercase tracking-[0.16em] md:text-[10px]" style={{ color: mod.published === false ? '#fcd34d' : palette.glow }}>
              {tag}
            </span>
          )}
        </span>

        {/* a gold ribbon bookmark once the module is finished, a short one while in progress */}
        {status === 'finished' && (
          <span
            className="absolute right-[14%] top-0 flex h-[22%] w-[11%] items-end justify-center pb-[3%]"
            style={{ background: `linear-gradient(180deg, #f3dc9a, ${palette.foil})`, clipPath: 'polygon(0 0,100% 0,100% 100%,50% 82%,0 100%)' }}
            aria-hidden="true"
          >
            <span className="text-[9px] text-[#3a2a10]">✓</span>
          </span>
        )}
        {status === 'started' && (
          <span className="absolute right-[14%] top-0 h-[10%] w-[11%]" style={{ background: `${palette.foil}aa`, clipPath: 'polygon(0 0,100% 0,100% 100%,50% 75%,0 100%)' }} aria-hidden="true" />
        )}
        <span
          className="pointer-events-none absolute inset-0 rounded-r-[6px] opacity-0 group-focus-visible:opacity-100 [@media(hover:hover)]:transition-opacity [@media(hover:hover)]:duration-300 [@media(hover:hover)]:group-hover:opacity-100"
          style={{ boxShadow: `0 0 0 2px ${palette.foil}, 0 0 24px ${palette.glowSoft}` }}
        />
      </span>
    </button>
  )
}

/**
 * The bookcase along the side wall: two long shelves that run to the right,
 * filled column by column, so walking right goes through the modules in
 * order (1 above 2, then 3 above 4, and so on). It is set into a deep
 * recess with a stepped Sahelian crown and palm-wood beam ends above it,
 * like the Djenné facade.
 */
function Bookcase({ modules, palette, progress, klass, user, profile, onOpen, header }) {
  // Books take their size from the height of the shelves: each shelf is half
  // the recess, less its plank, and every book keeps a 3:4 cover.
  const shelvesRef = useRef(null)
  const [bookH, setBookH] = useState(0)
  useEffect(() => {
    const el = shelvesRef.current
    if (!el) return
    // Round to whole 4px steps and ignore tiny changes: on iPhone the shelf
    // height flickers by a pixel as the toolbar and rounding settle, and each
    // flicker re-sized every book (the 1px side-to-side shake, Hero 2026-12-20).
    const fit = () => {
      const next = Math.max(120, Math.round((el.clientHeight / 2 - 30) / 4) * 4)
      setBookH((prev) => (prev && Math.abs(prev - next) < 8 ? prev : next))
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const bookSize = { height: bookH, width: bookH * 0.75 }
  // Two shelves, read like a page: left to right along the top shelf, then
  // the bottom (Hero, 2026-12-08).
  const columns = Math.ceil(modules.length / 2)
  const cells = [...modules, ...Array.from({ length: columns * 2 - modules.length }, () => null)]
  return (
    <div className="relative flex h-full items-stretch py-[15svh] pb-[12svh] md:py-[9svh] md:pb-[7svh]">
      <div className="relative flex h-full flex-col">
        {/* palm-wood beam ends above the recess */}
        <div aria-hidden="true" className="absolute -top-[5.5%] left-[4%] right-[4%] flex justify-between">
          {Array.from({ length: Math.max(3, columns + 1) }, (_, i) => (
            <span key={i} className="h-3 w-5 rounded-full md:h-4 md:w-7" style={{ background: WOOD, boxShadow: '0 4px 6px rgba(0,0,0,0.6)' }} />
          ))}
        </div>
        {/* stepped crown */}
        <div aria-hidden="true" className="mx-auto h-3 w-[96%] rounded-t-sm md:h-4" style={{ background: '#3a2415', boxShadow: '0 -1px 0 rgba(255,200,140,0.12)' }} />
        <div
          className="relative flex min-h-0 flex-1 flex-col rounded-sm px-3 pt-3 md:px-6 md:pt-5"
          style={{
            background: 'linear-gradient(180deg, #120b07, #1b110a 30%, #150d08)',
            boxShadow: 'inset 0 18px 40px rgba(0,0,0,0.85), inset 0 -6px 20px rgba(0,0,0,0.5), 0 0 0 6px #3a2415, 0 0 0 7px rgba(255,200,140,0.12)',
          }}
        >
          {header}
          <ul ref={shelvesRef} className="grid min-h-0 flex-1" style={{ gridTemplateRows: 'repeat(2, minmax(0, 1fr))', gridTemplateColumns: `repeat(${columns}, max-content)`, gridAutoFlow: 'row' }}>
            {cells.map((mod, i) => {
              const p = mod && progress.get(mod.order_index)
              const status = p?.finished ? 'finished' : p ? 'started' : 'new'
              return (
                <li key={mod ? mod.id : `gap-${i}`} aria-hidden={mod ? undefined : 'true'} className="relative flex min-h-0 flex-col px-2.5 pt-2 md:px-4">
                  <div className="mt-auto pb-1" style={{ ...bookSize, contain: 'layout paint', isolation: 'isolate' }}>
                    {mod && bookH > 0 && (
                      <Book
                        mod={mod}
                        palette={palette}
                        status={status}
                        free={isPreviewModule(mod.order_index) && !isModuleLocked({ klass, order: mod.order_index, user, profile })}
                        onOpen={() => onOpen(mod)}
                      />
                    )}
                  </div>
                  {/* this book's stretch of shelf plank; neighbors join into one shelf */}
                  <span aria-hidden="true" className="relative -mx-2.5 h-3.5 shrink-0 md:-mx-4 md:h-4" style={PLANK_STYLE} />
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}

function BookDetail({ mod, slug, classTitle, palette, summary, status, locked, onClose, user, klass }) {
  const closeRef = useRef(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const unlock = lockScroll()
    return () => {
      document.removeEventListener('keydown', onKey)
      unlock()
    }
  }, [onClose])
  const { subject } = splitClassTitle(classTitle)
  return (
    <div className="fixed inset-0 z-[200] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-detail-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-lg border sm:rounded-lg"
        style={{ background: 'linear-gradient(160deg, #1b1410, #0f0b09)', borderColor: `${palette.foil}66`, boxShadow: `0 0 60px ${palette.glowSoft}` }}
      >
        <div className="grid gap-5 p-6 sm:grid-cols-[10rem_1fr] sm:p-8">
          <div className="mx-auto w-36 sm:w-40">
            <div className="overflow-hidden rounded-t-full border" style={{ aspectRatio: '1 / 1.12', borderColor: `${palette.foil}88`, boxShadow: `0 0 24px ${palette.glowSoft}` }}>
              {mod.cover_art ? <img src={mod.cover_art} alt="" className="h-full w-full object-cover" /> : null}
            </div>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em]" style={{ color: palette.glow }}>
              {subject ? `${subject}, ` : ''}
              {moduleLabel(mod.order_index)}
            </p>
            <h2 id="book-detail-title" className="mt-1 text-2xl leading-tight text-[var(--color-paper)]" style={{ fontFamily: 'var(--font-display)' }}>
              {mod.title}
            </h2>
            {status === 'finished' && (
              <p className="mt-2 text-xs uppercase tracking-[0.16em]" style={{ color: palette.foil }}>
                ✓ Finished
              </p>
            )}
            {status === 'started' && <p className="mt-2 text-xs uppercase tracking-[0.16em] text-[var(--color-titanium)]">In progress</p>}

            {summary?.identity && (
              <p className="mt-4 text-base leading-relaxed text-[var(--color-titanium)]">
                <Bold text={summary.identity} />
              </p>
            )}
            {summary?.question && (
              <>
                <h3 className="mt-5 text-xs uppercase tracking-[0.2em]" style={{ color: palette.foil }}>
                  The big question
                </h3>
                <p className="mt-1 text-base leading-relaxed text-[var(--color-paper)]">{summary.question}</p>
              </>
            )}
            {summary?.summary && <p className="mt-4 text-base leading-relaxed text-[var(--color-titanium)]">{summary.summary}</p>}
            {summary?.learn && (
              <>
                <h3 className="mt-5 text-xs uppercase tracking-[0.2em]" style={{ color: palette.foil }}>
                  You’ll learn
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-base leading-relaxed text-[var(--color-titanium)]" style={{ '--tw-prose-bullets': palette.foil }}>
                  {summary.learn.map((l) => (
                    <li key={l}>{l}</li>
                  ))}
                </ul>
              </>
            )}

            {locked && <LockedNotice user={user} klass={klass} compact />}
            <div className="mt-6 flex flex-wrap gap-3">
              {!locked && (
                <Link
                  to={`/classroom/${slug}/module/${mod.order_index}`}
                  className="rounded-sm px-5 py-2.5 text-sm font-semibold text-[#1c1206]"
                  style={{ background: `linear-gradient(180deg, #f3dc9a, ${palette.foil})` }}
                >
                  Open the lesson
                </Link>
              )}
              <button ref={closeRef} type="button" onClick={onClose} className="rounded-sm border px-5 py-2.5 text-sm text-[var(--color-paper)]" style={{ borderColor: `${palette.foil}66` }}>
                Back to the shelf
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function ClassroomRoom({ klass, modules, slug, theme, profile, user, backLink }) {
  const [entries, setEntries] = useState([])
  const [open, setOpen] = useState(null)
  const [edges, setEdges] = useState({ atStart: true, atEnd: false })
  const lastBook = useRef(null)
  const trackRef = useRef(null)
  const still = usePrefersReducedMotion()

  useEffect(() => {
    let active = true
    if (!user) {
      setEntries([])
      return
    }
    fetchMyVaultEntries({ limit: 500 })
      .then((rows) => active && setEntries(rows || []))
      .catch(() => active && setEntries([]))
    return () => {
      active = false
    }
  }, [user])

  // Track how far scholars have turned, for the parallax and the arrows.
  const lastSx = useRef(0)
  const onScroll = useCallback(() => {
    const el = trackRef.current
    if (!el) return
    // Only the room picture uses --sx. Writing it on the whole scrolling
    // wall restyled every book on every swipe frame, and iPhone browsers then
    // showed stale tiles (Module 5 and 6 books flashing Module 1 and 2's
    // covers, Hero, 2026-12-11). Now it goes straight to the parallax layers,
    // and stops once the room picture has scrolled out of view.
    const sx = still ? 0 : el.scrollLeft
    if (sx <= el.clientWidth * 1.5 || lastSx.current <= el.clientWidth * 1.5) {
      el.querySelectorAll('[data-parallax]').forEach((n) => n.style.setProperty('--sx', sx))
    }
    lastSx.current = sx
    const atStart = el.scrollLeft < 8
    const atEnd = el.scrollLeft + el.clientWidth > el.scrollWidth - 8
    setEdges((e) => (e.atStart === atStart && e.atEnd === atEnd ? e : { atStart, atEnd }))
  }, [still])

  // A mouse wheel scrolls up and down; inside the room it walks sideways
  // instead, until the wall ends, then the page scrolls on as usual.
  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return
      const max = el.scrollWidth - el.clientWidth
      if ((e.deltaY > 0 && el.scrollLeft >= max - 1) || (e.deltaY < 0 && el.scrollLeft <= 0)) return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    onScroll()
    return () => el.removeEventListener('wheel', onWheel)
  }, [onScroll])

  // The classroom is a place to stand in, not a page (Hero, 2026-12-09):
  // the page itself doesn't scroll up and down while a scholar is inside.
  // The room fills the screen below the header, and only sideways
  // movement (room to shelf) is left.
  const [trackH, setTrackH] = useState(null)
  useEffect(() => {
    window.scrollTo(0, 0)
    const unlock = lockScroll({ noBounce: true })
    const fit = () => {
      const el = trackRef.current
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY
      // iPhone Safari fires visualViewport resizes all through a swipe as its
      // toolbar settles; re-fitting on each one made the whole shelf shake.
      // Only a real change (rotation, keyboard) is followed.
      const next = Math.max(320, Math.round(window.innerHeight - top))
      setTrackH((prev) => (prev && Math.abs(prev - next) < 80 ? prev : next))
    }
    fit()
    window.addEventListener('resize', fit)
    return () => {
      unlock()
      window.removeEventListener('resize', fit)
    }
  }, [])

  const walk = (dir) => {
    const el = trackRef.current
    el?.scrollBy({ left: dir * el.clientWidth * 0.85, behavior: still ? 'auto' : 'smooth' })
  }

  const progress = useMemo(() => classProgress(entries, slug), [entries, slug])
  // Only count modules that are on the shelf (saves can outlive a module).
  const finishedSet = useMemo(() => {
    const onShelf = new Set(modules.map((m) => m.order_index))
    return new Set([...progress].filter(([o, p]) => p.finished && onShelf.has(o)).map(([o]) => o))
  }, [progress, modules])
  const palette = theme.palette

  const openBook = (mod) => {
    lastBook.current = document.activeElement
    setOpen(mod)
  }
  const closeBook = () => {
    setOpen(null)
    lastBook.current?.focus?.()
  }

  // Scene arrows (2026-12-12, Hero: larger and more active, on phones too).
  const arrow = 'absolute top-1/2 z-20 -translate-y-1/2'

  return (
    <div className="relative">
      <div
        ref={trackRef}
        onScroll={onScroll}
        style={trackH ? { height: trackH, touchAction: 'pan-x' } : { touchAction: 'pan-x' }}
        className="flex h-[calc(100svh-5rem)] overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {/* facing the room */}
        <div className="relative h-full w-screen shrink-0">
          <RoomScene theme={theme} className="h-full">
            <div className="absolute left-4 top-4 z-10 md:left-8 md:top-6">{backLink}</div>
            <TitlePlaque title={klass.title} palette={palette} />
          </RoomScene>
          {/* the room's right edge turns into the side wall */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 w-[12%]" style={{ background: 'linear-gradient(90deg, transparent, rgba(42,25,15,0.55))' }} />
        </div>

        {/* the side wall: the bookcase, with the progress strip inside its frame */}
        <div className="relative flex h-full shrink-0 items-center gap-8 pl-8 pr-[12vw] md:gap-14 md:pl-14" style={WALL}>
          {modules.length > 0 && (
            <div className="h-full shrink-0">
              <Bookcase
                modules={modules}
                palette={palette}
                progress={progress}
                klass={klass}
                user={user}
                profile={profile}
                onOpen={openBook}
                header={<ProgressStrip total={modules.length} finishedSet={finishedSet} signedIn={Boolean(user)} palette={palette} />}
              />
            </div>
          )}
        </div>
      </div>

      <NavArrow dir="left" size="lg" label="Back to the room" onClick={() => walk(-1)} disabled={edges.atStart} color={palette.foil} className={`${arrow} left-3 md:left-5`} />
      <NavArrow dir="right" size="lg" label="See the bookshelf" onClick={() => walk(1)} disabled={edges.atEnd} color={palette.foil} className={`${arrow} right-3 md:right-5`} />

      {open && (
        <BookDetail
          mod={open}
          slug={slug}
          classTitle={klass.title}
          palette={palette}
          summary={BOOK_SUMMARIES[slug]?.[open.order_index]}
          status={progress.get(open.order_index)?.finished ? 'finished' : progress.get(open.order_index) ? 'started' : 'new'}
          locked={isModuleLocked({ klass, order: open.order_index, user, profile })}
          user={user}
          klass={klass}
          onClose={closeBook}
        />
      )}
    </div>
  )
}
