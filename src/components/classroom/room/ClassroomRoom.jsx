import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { BOOK_SUMMARIES } from '../../../content/bookSummaries'
import { isModuleLocked, splitClassTitle } from '../../../lib/classroom'
import { classProgress } from '../../../lib/progress'
import { fetchMyVaultEntries } from '../../../lib/vault'
import RoomScene from './RoomScene'

/**
 * Inside a classroom (2026-12-08): the room scene, the class's progress
 * slate, and a bookcase of face-out books, one per module. Every book can be
 * opened, like a library (Hero, 2026-12-08); opening one shows what the
 * module is about. Module 1 of every class is free to read; the rest of the
 * lesson stays with paid tiers, and ModulePage is still the real gate.
 */

// Earthen plaster: a warm base, soft light from above, and fine grain.
const PLASTER = {
  backgroundColor: '#2a190f',
  backgroundImage: [
    'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(255, 190, 120, 0.16), transparent 70%)',
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 0.55 0 0 0 0 0.36 0 0 0 0 0.22 0 0 0 0.5 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
    'repeating-linear-gradient(90deg, rgba(0,0,0,0) 0 140px, rgba(0,0,0,0.18) 140px 146px, rgba(255,200,140,0.05) 146px 150px)',
  ].join(', '),
}

const WOOD = 'linear-gradient(180deg, #8a5a33 0%, #6b4223 35%, #4a2c16 100%)'
const WOOD_GRAIN = 'repeating-linear-gradient(90deg, rgba(0,0,0,0.12) 0 2px, transparent 2px 9px, rgba(255,220,170,0.05) 9px 10px, transparent 10px 23px)'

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
    <div className="relative z-10 -mt-14 mb-10 flex justify-center md:-mt-20 md:mb-14">
      <div className="max-w-[min(92%,44rem)] rounded-sm border border-[#d9b46a]/70 bg-[#0b0a14]/70 p-1 shadow-[0_0_40px_rgba(0,0,0,0.6)] backdrop-blur-[2px]">
        <div className="rounded-[1px] border border-[#d9b46a]/35 px-5 py-3 text-center md:px-8 md:py-4">
          <h1 className="text-[var(--color-paper)]" style={{ fontFamily: 'var(--font-display)' }}>
            {subject && (
              <span className="mb-1 block text-[11px] uppercase tracking-[0.28em] md:text-xs" style={{ color: palette.glow, fontFamily: 'var(--font-body)' }}>
                {subject}
                <span className="sr-only">: </span>
              </span>
            )}
            <span className="block text-2xl leading-tight md:text-4xl">{name}</span>
          </h1>
        </div>
      </div>
    </div>
  )
}

/**
 * The progress slate: a carved stone tablet with one groove per module.
 * A groove fills with light when its module is finished.
 */
function ProgressSlate({ total, finishedSet, signedIn, palette }) {
  const done = finishedSet.size
  return (
    <div className="mx-auto w-full max-w-md">
      <div
        className="relative rounded-md p-[3px]"
        style={{ background: 'linear-gradient(160deg, #57524c, #26231f 55%, #3b3631)', boxShadow: '0 10px 30px rgba(0,0,0,0.55), inset 0 1px 0 rgba(255,255,255,0.08)' }}
      >
        <div
          className="rounded-[5px] px-5 py-4"
          style={{
            background: 'radial-gradient(ellipse at 30% 20%, #3a3733, #1d1b19 70%)',
            boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.7), inset 0 -1px 0 rgba(255,255,255,0.05)',
          }}
        >
          <p className="text-center text-[11px] uppercase tracking-[0.24em] text-[#cbbfae]/80">Your progress</p>
          <div className="mt-3 flex justify-center gap-[6px]" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => {
              const lit = finishedSet.has(i + 1)
              return (
                <span
                  key={i}
                  className="h-7 w-[7px] rounded-full"
                  style={{
                    background: lit ? `linear-gradient(180deg, #fff3cf, #d9b46a)` : '#121110',
                    boxShadow: lit ? `0 0 10px ${palette.foil}, 0 0 2px #fff3cf` : 'inset 0 2px 3px rgba(0,0,0,0.9), 0 1px 0 rgba(255,255,255,0.07)',
                  }}
                />
              )
            })}
          </div>
          <p className="mt-3 text-center text-sm text-[#e9dfcf]">
            {signedIn ? (
              <>
                {done} of {total} modules finished
              </>
            ) : (
              'Sign in to keep track of your progress.'
            )}
          </p>
        </div>
      </div>
    </div>
  )
}

function Book({ mod, palette, status, free, onOpen }) {
  const [artFailed, setArtFailed] = useState(false)
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group relative block w-full text-left outline-none"
      aria-label={`Module ${mod.order_index}: ${mod.title}${status === 'finished' ? ', finished' : status === 'started' ? ', in progress' : ''}`}
    >
      <span
        className="relative block aspect-[3/4] w-full overflow-hidden rounded-r-[6px] rounded-l-[2px] transition-transform duration-300 ease-out group-hover:-translate-y-1.5 group-focus-visible:-translate-y-1.5"
        style={{
          background: `linear-gradient(135deg, ${palette.cover} 0%, ${palette.coverDeep} 100%)`,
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
            Module {mod.order_index}
          </span>
          <span
            className="relative mt-[7%] w-[56%] overflow-hidden rounded-t-full border"
            style={{ aspectRatio: '1 / 1.12', borderColor: `${palette.foil}88`, boxShadow: `0 0 16px ${palette.glowSoft}` }}
          >
            {mod.cover_art && !artFailed ? (
              <img src={mod.cover_art} alt="" loading="lazy" decoding="async" onError={() => setArtFailed(true)} className="h-full w-full object-cover" />
            ) : (
              <span className="flex h-full w-full items-center justify-center text-2xl" style={{ color: palette.foil, fontFamily: 'var(--font-display)' }}>
                {mod.order_index}
              </span>
            )}
          </span>
          <span className="mt-auto line-clamp-4 font-serif text-[12px] leading-snug text-[#f3ead8] md:text-[13px]">{mod.title}</span>
        </span>

        {/* a gold ribbon bookmark once the module is finished */}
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
          className="pointer-events-none absolute inset-0 rounded-r-[6px] opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
          style={{ boxShadow: `0 0 0 2px ${palette.foil}, 0 0 24px ${palette.glowSoft}` }}
        />
      </span>
      {(free || mod.published === false) && (
        <span className="mt-1.5 block text-center text-[10px] uppercase tracking-[0.16em]" style={{ color: mod.published === false ? '#fcd34d' : palette.glow }}>
          {mod.published === false ? 'Draft' : 'Free to read'}
        </span>
      )}
    </button>
  )
}

function Bookcase({ modules, palette, progress, freeOrder, onOpen }) {
  return (
    <div className="relative mx-auto max-w-5xl">
      {/* palm-wood beam ends jutting from the wall, as on the Djenné facade */}
      {['12%', '38%', '64%', '88%'].map((top) => (
        <span key={top} aria-hidden="true" className="absolute -left-3 h-3 w-5 rounded-full md:-left-5 md:h-4 md:w-8" style={{ top, background: WOOD, boxShadow: '0 3px 6px rgba(0,0,0,0.6)' }} />
      ))}
      {['12%', '38%', '64%', '88%'].map((top) => (
        <span key={top} aria-hidden="true" className="absolute -right-3 h-3 w-5 rounded-full md:-right-5 md:h-4 md:w-8" style={{ top, background: WOOD, boxShadow: '0 3px 6px rgba(0,0,0,0.6)' }} />
      ))}

      {/* the niche the shelves are set into */}
      <div
        className="relative rounded-t-[999px] px-3 pb-4 pt-16 md:px-8 md:pt-24"
        style={{
          background: 'linear-gradient(180deg, #120b07, #1b110a 30%, #150d08)',
          boxShadow: 'inset 0 18px 40px rgba(0,0,0,0.85), inset 0 -6px 20px rgba(0,0,0,0.5), 0 0 0 6px #3a2415, 0 0 0 7px rgba(255,200,140,0.12)',
        }}
      >
        <ul className="grid grid-cols-2 gap-x-0 gap-y-0 sm:grid-cols-3 lg:grid-cols-4">
          {modules.map((mod) => {
            const p = progress.get(mod.order_index)
            const status = p?.finished ? 'finished' : p ? 'started' : 'new'
            return (
              <li key={mod.id} className="relative px-3 pb-6 pt-2 md:px-5">
                <Book mod={mod} palette={palette} status={status} free={mod.order_index === freeOrder} onOpen={() => onOpen(mod)} />
                {/* this book's stretch of shelf plank; neighbors join into one shelf */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 bottom-0 h-4"
                  style={{ background: `${WOOD_GRAIN}, ${WOOD}`, boxShadow: '0 6px 10px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,220,170,0.25)' }}
                />
              </li>
            )
          })}
          {[2, 3, 4].map((cols) =>
            Array.from({ length: (cols - (modules.length % cols)) % cols }, (_, i) => (
              <li key={`gap-${cols}-${i}`} aria-hidden="true" className={`relative px-3 pb-6 pt-2 md:px-5 ${cols === 2 ? 'sm:hidden' : cols === 3 ? 'hidden sm:block lg:hidden' : 'hidden lg:block'}`}>
                <span className="absolute inset-x-0 bottom-0 h-4" style={{ background: `${WOOD_GRAIN}, ${WOOD}`, boxShadow: '0 6px 10px rgba(0,0,0,0.65), inset 0 1px 0 rgba(255,220,170,0.25)' }} />
              </li>
            ))
          )}
        </ul>
      </div>
    </div>
  )
}

function BookDetail({ mod, slug, classTitle, palette, summary, status, locked, onClose }) {
  const closeRef = useRef(null)
  useEffect(() => {
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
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
              {subject ? `${subject}, ` : ''}Module {mod.order_index}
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

            {locked && <p className="mt-5 text-sm text-[var(--color-titanium)]">Members can read the full lesson.</p>}
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to={`/classroom/${slug}/module/${mod.order_index}`}
                className="rounded-sm px-5 py-2.5 text-sm font-semibold text-[#1c1206]"
                style={{ background: `linear-gradient(180deg, #f3dc9a, ${palette.foil})` }}
              >
                Open the lesson
              </Link>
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
  const lastBook = useRef(null)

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

  const progress = useMemo(() => classProgress(entries, slug), [entries, slug])
  const finishedSet = useMemo(() => new Set([...progress].filter(([, p]) => p.finished).map(([o]) => o)), [progress])
  const freeOrder = Math.min(...modules.map((m) => m.order_index))
  const palette = theme.palette

  const openBook = (mod) => {
    lastBook.current = document.activeElement
    setOpen(mod)
  }
  const closeBook = () => {
    setOpen(null)
    lastBook.current?.focus?.()
  }

  return (
    <div className="-mt-px">
      <RoomScene theme={theme}>
        <div className="absolute left-4 top-4 z-10 md:left-8 md:top-6">{backLink}</div>
      </RoomScene>

      <div style={PLASTER} className="px-5 pb-24 md:px-10">
        <TitlePlaque title={klass.title} palette={palette} />
        <ProgressSlate total={modules.length} finishedSet={finishedSet} signedIn={Boolean(user)} palette={palette} />
        <div className="mt-12 md:mt-16">
          <Bookcase modules={modules} palette={palette} progress={progress} freeOrder={freeOrder} onOpen={openBook} />
        </div>
      </div>

      {open && (
        <BookDetail
          mod={open}
          slug={slug}
          classTitle={klass.title}
          palette={palette}
          summary={BOOK_SUMMARIES[slug]?.[open.order_index]}
          status={progress.get(open.order_index)?.finished ? 'finished' : progress.get(open.order_index) ? 'started' : 'new'}
          locked={isModuleLocked({ classTierRequired: klass.tier_required, isFirstModule: open.order_index === freeOrder, profile })}
          onClose={closeBook}
        />
      )}
    </div>
  )
}
