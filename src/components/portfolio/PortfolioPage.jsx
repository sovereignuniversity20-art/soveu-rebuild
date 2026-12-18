import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { fetchClasses, moduleLabel, splitClassTitle } from '../../lib/classroom'
import { classProgress } from '../../lib/progress'
import { useReadingTheme } from '../../lib/readingTheme'
import { deleteVaultEntry, fetchMyVaultEntries } from '../../lib/vault'
import { fetchEntryContexts } from '../../lib/vaultContext'
import { BADGES, badgeByName } from '../../content/badges'
import { roomThemeFor } from '../classroom/room/roomThemes'
import { usePrefersReducedMotion } from '../classroom/MediaBlocks'
import ReadingThemeToggle from '../ReadingThemeToggle'
import VaultNoteCard from '../vault/VaultNoteCard'
import PortfolioCover, { BrassPin } from './PortfolioCover'
import { BadgeCard, PortfolioGuide } from './PortfolioDialogs'

/**
 * My Portfolio, rebuilt as a leather portfolio on a study desk (2026-12-12,
 * Hero's art and plan, claude/soveu-portfolio-plan.md). Everything the vault
 * page did still works: every saved entry as a notebook page, editing notes,
 * delete, export, badges, the Origins note. New: the closed cover with badge
 * pins and outlines, class tabs, a guide (first open, and again after the
 * first badge), "how to earn" badge cards, empty pages that point to the
 * next step, and Undo after deleting.
 *
 * The bronze vault wall stays behind the desk (Hero: "Keep for now").
 */
const VAULT_WALL = '/media/vault/vault-wall.webp'
const GUIDE_KEY = 'soveu-portfolio-guide'
const BADGE_GUIDE_KEY = 'soveu-portfolio-guide-badge'
const OPENED_KEY = 'soveu-portfolio-opened'
const UNDO_MS = 6000

const store = {
  get: (s, k) => {
    try {
      return s.getItem(k)
    } catch {
      return null
    }
  },
  set: (s, k, v) => {
    try {
      s.setItem(k, v)
    } catch {
      /* storage can be off; the guide just shows again */
    }
  },
}
const local = typeof window !== 'undefined' ? window.localStorage : null
const session = typeof window !== 'undefined' ? window.sessionStorage : null

function downloadJson(entries) {
  const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `soveu-portfolio-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

// A page of the open portfolio: Hero's leather and tooled indigo frame, cut
// from her art and stretched around the content (9-slice), cream paper inside.
function Page({ side = 'left', className = '', innerClass = '', children }) {
  const src = side === 'left' ? '/media/portfolio/page.webp' : '/media/portfolio/page-r.webp'
  const slice = side === 'left' ? '56 62 55 57' : '56 57 55 62'
  return (
    <div
      className={`relative min-w-0 [border-width:26px] md:[border-width:38px] ${className}`}
      style={{
        borderStyle: 'solid',
        borderImageSource: `url(${src})`,
        borderImageSlice: slice,
        backgroundImage: 'url(/media/portfolio/paper.webp)',
        backgroundSize: '256px 256px',
        backgroundClip: 'padding-box',
        backgroundOrigin: 'padding-box',
        borderImageRepeat: 'round',
        filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.55))',
      }}
    >
      <div className={`relative px-5 py-4 text-[#2b1d10] md:px-7 md:py-6 ${innerClass}`}>{children}</div>
    </div>
  )
}

const INK_BTN =
  'inline-flex items-center gap-2 rounded-full bg-[#2a170b] px-4 py-2 text-sm font-semibold text-[#f1dcae] hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a3d14]'
const LINE_BTN =
  'inline-flex items-center gap-2 rounded-full border border-[#7a5530]/60 px-4 py-2 text-sm font-semibold text-[#3a230c] hover:bg-white/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a3d14]'

export default function PortfolioPage() {
  const { user, profile, canSaveToVault, loading: authLoading } = useAuth()
  const { isLight, toggle } = useReadingTheme()
  const still = usePrefersReducedMotion()
  const [entries, setEntries] = useState(null)
  const [classes, setClasses] = useState([])
  const [contexts, setContexts] = useState({})
  const [error, setError] = useState(null)
  const [open, setOpen] = useState(() => store.get(session, OPENED_KEY) === '1')
  const [opening, setOpening] = useState(false)
  const [tab, setTab] = useState('all')
  const [badgeCard, setBadgeCard] = useState(null)
  const [guide, setGuide] = useState(null) // null | 'full' | 'badge'
  const [pending, setPending] = useState(null) // { entry, timer } awaiting delete
  const coverRef = useRef(null)
  const pendingRef = useRef(null)
  pendingRef.current = pending

  useEffect(() => {
    if (!user) return
    let active = true
    Promise.all([fetchMyVaultEntries(), fetchClasses().catch(() => [])])
      .then(([rows, list]) => {
        if (!active) return
        setEntries(rows)
        setClasses(list || [])
        fetchEntryContexts(rows)
          .then((found) => active && setContexts(found))
          .catch(() => {})
      })
      .catch(() => active && setError('Your Portfolio could not be loaded. Please try again in a moment.'))
    return () => {
      active = false
    }
  }, [user])

  // A delete waiting on Undo still goes through if the scholar leaves the page.
  useEffect(
    () => () => {
      const p = pendingRef.current
      if (p) {
        clearTimeout(p.timer)
        deleteVaultEntry(p.entry.id).catch(() => {})
      }
    },
    []
  )

  const shown = useMemo(() => (entries || []).filter((e) => e.id !== pending?.entry.id), [entries, pending])
  const earned = useMemo(() => new Set(shown.filter((e) => e.tags?.includes('badge') && e.content?.badge).map((e) => e.content.badge)), [shown])
  const classList = useMemo(() => {
    const titles = Object.fromEntries(classes.map((c) => [c.slug, c.title]))
    const slugs = [...new Set([...classes.map((c) => c.slug), ...shown.map((e) => e.class_slug).filter(Boolean)])]
    return slugs.map((slug) => ({ slug, title: titles[slug] || slug, glow: roomThemeFor(slug)?.palette?.glow || '#e8c879', count: shown.filter((e) => e.class_slug === slug).length }))
  }, [classes, shown])
  const tabEntries = tab === 'all' ? shown : shown.filter((e) => e.class_slug === tab)
  const byModule = useMemo(() => {
    const groups = new Map()
    for (const e of tabEntries) {
      const key = tab === 'all' ? e.class_slug || '' : Number.isInteger(e.module_order) ? e.module_order : -1
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(e)
    }
    return [...groups.entries()]
  }, [tabEntries, tab])
  const titleFor = (slug) => classList.find((c) => c.slug === slug)?.title || slug || 'Saved work'
  // One saved page per leaf, in the order they were grouped (2026-12-17: the Portfolio turns pages instead of scrolling).
  const leaves = useMemo(
    () => byModule.flatMap(([key, items]) => items.map((entry) => ({ entry, heading: tab === 'all' ? titleFor(key) : key === -1 ? 'Other work' : moduleLabel(key) }))),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [byModule, tab, classList]
  )

  // The guide: on the first open, and again the first time a badge is pinned.
  const maybeGuide = useCallback(() => {
    if (store.get(local, GUIDE_KEY) !== 'seen') setGuide('full')
    else if (earned.size > 0 && store.get(local, BADGE_GUIDE_KEY) !== 'seen') setGuide('badge')
  }, [earned])
  useEffect(() => {
    if (open && entries) maybeGuide()
  }, [open, entries, maybeGuide])
  const closeGuide = useCallback(() => {
    store.set(local, GUIDE_KEY, 'seen')
    if (earned.size > 0) store.set(local, BADGE_GUIDE_KEY, 'seen')
    setGuide(null)
  }, [earned])
  const closeBadge = useCallback(() => setBadgeCard(null), [])

  // Opening the cover (2026-12-12, Hero: "swipe the portfolio open" and no
  // flash of the bare desk). A page now waits under the cover, so the swing
  // reveals paper, and the cover follows a finger or mouse dragged to the
  // left; let go past a third of the way and it finishes opening.
  const drag = useRef(null)
  // Load the page art before the cover opens, so the pages are ready the moment it does.
  useEffect(() => {
    ;['page.webp', 'page-r.webp', 'paper.webp'].forEach((f) => {
      const img = new Image()
      img.src = `/media/portfolio/${f}`
    })
  }, [])
  function swingTo(fromDeg) {
    const el = coverRef.current
    store.set(session, OPENED_KEY, '1')
    if (still || !el?.animate) return setOpen(true)
    setOpening(true)
    const left = Math.max(0.15, (100 + fromDeg) / 100)
    const anim = el.animate(
      [
        { transform: `perspective(1600px) rotateY(${fromDeg}deg)`, opacity: 1 + fromDeg / 125 },
        { transform: 'perspective(1600px) rotateY(-100deg)', opacity: 0.2 },
      ],
      { duration: 900 * left, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }
    )
    anim.onfinish = () => {
      setOpening(false)
      setOpen(true)
    }
  }
  function openPortfolio() {
    swingTo(0)
  }
  function onCoverDown(e) {
    if (opening || still || e.button > 0) return
    drag.current = { x: e.clientX, y: e.clientY, deg: 0, moved: false, w: e.currentTarget.getBoundingClientRect().width }
  }
  function onCoverMove(e) {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x
    if (!d.moved && Math.abs(dx) < 8) return
    if (!d.moved && Math.abs(e.clientY - d.y) > Math.abs(dx)) return (drag.current = null)
    if (!d.moved) e.currentTarget.setPointerCapture?.(e.pointerId)
    d.moved = true
    d.deg = Math.max(-100, Math.min(0, (dx / d.w) * 120))
    const el = coverRef.current
    if (el) {
      el.style.transform = `perspective(1600px) rotateY(${d.deg}deg)`
      el.style.opacity = String(1 + d.deg / 125)
    }
  }
  function onCoverUp() {
    const d = drag.current
    drag.current = null
    if (!d?.moved) return
    suppressClick.current = true
    const el = coverRef.current
    if (d.deg < -33) return swingTo(d.deg)
    if (el?.animate) {
      el.animate([{ transform: `perspective(1600px) rotateY(${d.deg}deg)` }, { transform: 'perspective(1600px) rotateY(0deg)' }], { duration: 300, easing: 'ease-out' })
    }
    if (el) {
      el.style.transform = ''
      el.style.opacity = ''
    }
  }
  const suppressClick = useRef(false)
  function onCoverClick() {
    if (suppressClick.current) {
      suppressClick.current = false
      return
    }
    openPortfolio()
  }

  function handleDelete(id) {
    const entry = entries.find((e) => e.id === id)
    if (!entry) return
    if (pending) {
      clearTimeout(pending.timer)
      commitDelete(pending.entry)
    }
    const timer = setTimeout(() => commitDelete(entry), UNDO_MS)
    setPending({ entry, timer })
  }
  function commitDelete(entry) {
    setPending((p) => (p?.entry.id === entry.id ? null : p))
    deleteVaultEntry(entry.id)
      .then(() => setEntries((prev) => prev.filter((e) => e.id !== entry.id)))
      .catch(() => setError('That page could not be deleted. Please try again.'))
  }
  function undoDelete() {
    clearTimeout(pending.timer)
    setPending(null)
  }
  function handleSaved(row) {
    setEntries((prev) => prev.map((e) => (e.id === row.id ? row : e)))
  }

  const wall = { backgroundImage: `linear-gradient(rgba(9,9,13,0.62), rgba(9,9,13,0.82)), url(${VAULT_WALL})`, backgroundSize: 'cover', backgroundPosition: 'center' }
  const desk = { backgroundImage: 'url(/media/portfolio/desk.webp)', backgroundSize: 'cover', backgroundPosition: 'center 30%' }
  const count = shown.length
  const courses = classList.filter((c) => c.count > 0).length
  const summary = entries ? `${count} ${count === 1 ? 'page' : 'pages'} across ${courses} ${courses === 1 ? 'class' : 'classes'}` : 'Loading your pages...'

  let body
  if (authLoading) {
    body = <p className="py-24 text-center text-sm text-[var(--color-titanium)]">Loading...</p>
  } else if (!user) {
    body = (
      <div className="flex flex-col items-center py-10 text-center">
        <PortfolioCover earned={new Set()} className="w-[min(70vw,300px)]" />
        <h1 className="mt-8 text-3xl text-[var(--color-paper)]" style={{ fontFamily: 'var(--font-impact)' }}>
          My Portfolio
        </h1>
        <p className="mt-4 max-w-lg text-sm leading-relaxed text-[var(--color-titanium)]">Your Portfolio keeps every reflection and activity you complete at SoveU. Log in to see yours.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/login" className="rounded-sm bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]">
            Log in
          </Link>
          <Link to="/paths" className="rounded-sm border border-[var(--color-titanium)]/30 px-5 py-3 text-sm text-[var(--color-titanium)] hover:border-[var(--color-gold)]">
            Compare paths
          </Link>
        </div>
      </div>
    )
  } else {
    const originsClosed = profile && !canSaveToVault && entries && entries.length === 0
    body = (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="text-3xl text-[var(--color-paper)] md:text-4xl" style={{ fontFamily: 'var(--font-impact)' }}>
            My Portfolio
          </h1>
          <div className="flex flex-wrap items-center gap-3">
            <ReadingThemeToggle isLight={isLight} onToggle={toggle} />
          </div>
        </div>

        {profile && !canSaveToVault && (
          <p className="mt-4 max-w-2xl rounded-sm border border-[var(--color-gold)]/30 bg-black/40 p-4 text-sm leading-relaxed text-[var(--color-titanium)]">
            Your Origins path does not include a Portfolio, so new work is not saved here. Anything you saved before stays until you delete it. Saving to a Portfolio comes with the Rooted Collective
            and The Vanguard paths.{' '}
            <Link to="/paths" className="text-[var(--color-gold)] hover:underline">
              Compare paths
            </Link>
          </p>
        )}
        {error && <p className="mt-4 text-sm text-red-300">{error}</p>}

        <section className="relative mt-6 overflow-hidden rounded-xl p-3 shadow-[0_24px_60px_rgba(0,0,0,0.6)] md:p-8" style={desk} aria-label="Your desk">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_70%_80%,rgba(255,180,90,0.12),transparent_60%)]" />
          {/* Hero's glowing brass medallion is the guide's button (2026-12-12), like a desk lamp you switch on. */}
          <button
            type="button"
            onClick={() => setGuide('full')}
            className="group absolute right-2 top-2 z-10 flex w-24 flex-col items-center rounded-lg p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--color-gold)] md:right-5 md:top-3 md:w-auto md:flex-row-reverse md:gap-3"
          >
            <span className="pf-medallion block h-14 w-14 rounded-full transition-transform group-hover:scale-110 md:h-20 md:w-20">
              <img src="/media/portfolio/medallion.webp" alt="" className="h-full w-full rounded-full" draggable="false" />
            </span>
            <span className="mt-1.5 rounded-full bg-black/75 px-2.5 py-1 text-center text-[11px] leading-tight text-[#f1dcae] md:mt-0 md:px-3 md:py-1.5 md:text-sm">How your Portfolio works</span>
          </button>
          {!open ? (
            <div className="relative flex flex-col items-center pb-6 pt-24 md:py-10">
              <div className="relative">
                {/* the first page, waiting under the cover */}
                <div
                  aria-hidden="true"
                  className="absolute inset-y-[2%] left-[1%] right-[7%] overflow-hidden rounded-md shadow-[inset_0_0_30px_rgba(80,50,20,0.45)]"
                  style={{ backgroundImage: 'url(/media/portfolio/paper.webp)', backgroundSize: '256px 256px' }}
                >
                  <div className="flex h-full flex-col items-center justify-center px-6 text-center text-[#2b1d10]">
                    <p className="font-serif text-2xl">My Portfolio</p>
                    <p className="mt-2 text-sm">{summary}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCoverClick}
                  onPointerDown={onCoverDown}
                  onPointerMove={onCoverMove}
                  onPointerUp={onCoverUp}
                  onPointerCancel={onCoverUp}
                  disabled={opening || originsClosed}
                  aria-label="Open your Portfolio"
                  className="relative block rounded-md [touch-action:pan-y] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-[var(--color-gold)] disabled:cursor-default"
                >
                  <PortfolioCover ref={coverRef} earned={earned} tier={profile?.tier} className="w-[min(78vw,400px)]" style={{ transformOrigin: 'left center' }} />
                </button>
              </div>
              <p className="mt-6 rounded-full bg-black/60 px-4 py-1.5 text-sm text-[var(--color-paper)]">{summary}</p>
              {!originsClosed && !still && <p className="mt-2 rounded-full bg-black/60 px-3 py-1 text-xs text-[var(--color-paper)]">Swipe the cover to the left, or tap to open</p>}
              {!originsClosed && (
                <button
                  type="button"
                  onClick={openPortfolio}
                  disabled={opening}
                  className="mt-4 rounded-full bg-[var(--color-gold)] px-6 py-3 text-sm font-semibold text-black shadow-[0_0_24px_rgba(232,200,121,0.45)] hover:brightness-110"
                >
                  Open your Portfolio
                </button>
              )}
            </div>
          ) : (
            <div className="relative pt-[104px] md:pt-[88px]">
              {/* class tabs, like leather dividers */}
              <div role="tablist" aria-label="Classes" className="-mb-1 flex gap-1.5 overflow-x-auto pb-1 pl-2 pr-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                {[{ slug: 'all', title: 'All work', glow: '#e8c879', count }, ...classList].map((c) => {
                  const on = tab === c.slug
                  const { subject, name } = c.slug === 'all' ? { name: c.title } : splitClassTitle(c.title)
                  return (
                    <button
                      key={c.slug}
                      role="tab"
                      aria-selected={on}
                      onClick={() => setTab(c.slug)}
                      className={`shrink-0 rounded-t-lg border-x border-t px-4 pb-2 pt-2.5 text-left transition-[transform,background-color] ${on ? 'translate-y-0 bg-[#3b2414]' : 'translate-y-1 bg-[#2a190d]/90 hover:translate-y-0.5'}`}
                      style={{ borderColor: `${c.glow}aa`, boxShadow: on ? `0 -2px 14px ${c.glow}55` : undefined }}
                    >
                      <span className="block text-[10px] uppercase tracking-[0.14em]" style={{ color: c.glow }}>
                        {subject || (c.slug === 'all' ? 'Everything' : 'Class')}
                      </span>
                      <span className="block max-w-[11rem] truncate text-sm text-[#f1dcae]">{name}</span>
                    </button>
                  )
                })}
              </div>

              <BookSpread
                left={
                  <>
                    <p className="text-xs uppercase tracking-[0.12em] text-[#7a5530]">{summary}</p>
                    <h2 className="mt-3 font-serif text-xl">Badges</h2>
                    <p className="mt-1 text-sm text-[#5a4026]">Tap a badge to see how to earn it.</p>
                    <ul className="mt-3 grid grid-cols-3 gap-3">
                      {BADGES.map((b) => (
                        <li key={b.name}>
                          <button
                            type="button"
                            onClick={() => setBadgeCard(b.name)}
                            className="group flex w-full flex-col items-center rounded-md p-1 text-center hover:bg-white/30 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#7a3d14]"
                          >
                            <BrassPin name={b.name} earned={earned.has(b.name)} className="h-16 w-16 transition-transform group-hover:scale-105" />
                            <span className={`mt-2 text-xs font-semibold leading-tight ${earned.has(b.name) ? '' : 'text-[#7a5530]'}`}>{b.name}</span>
                            <span className="text-[11px] text-[#7a5530]">{earned.has(b.name) ? 'Earned' : 'Not yet'}</span>
                          </button>
                        </li>
                      ))}
                    </ul>

                    {tab !== 'all' && <ClassProgress entries={shown} slug={tab} />}

                    <div className="mt-6 flex flex-wrap gap-3 border-t border-[#7a5530]/30 pt-5">
                      {count > 0 && (
                        <button type="button" onClick={() => downloadJson(shown)} className={INK_BTN}>
                          Export my Portfolio
                        </button>
                      )}
                      <button type="button" onClick={() => setOpen(false)} className={LINE_BTN}>
                        Close the Portfolio
                      </button>
                    </div>
                    <p className="mt-4 text-xs leading-relaxed text-[#5a4026]">Your account owns this archive. SoveU does not track you or sell your work. Export or delete any page, anytime.</p>
                  </>
                }
                leaves={leaves}
                tab={tab}
                entries={entries}
                titleFor={titleFor}
                canSave={canSaveToVault}
                contexts={contexts}
                onSaved={handleSaved}
                onDelete={handleDelete}
              />
            </div>
          )}
        </section>
      </>
    )
  }

  return (
    <div className={isLight ? 'reading-light' : ''}>
      <div className="min-h-screen" style={wall}>
        <div className="mx-auto max-w-6xl px-3 pb-24 pt-24 md:px-5 md:pt-28">{body}</div>
      </div>
      {badgeCard && <BadgeCard badge={badgeByName(badgeCard)} earned={earned.has(badgeCard)} onClose={closeBadge} />}
      {guide && <PortfolioGuide firstBadge={guide === 'badge'} onClose={closeGuide} />}
      {pending && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[140] flex -translate-x-1/2 items-center gap-4 rounded-full bg-[#1a0f07] px-5 py-3 text-sm text-[#f1dcae] shadow-[0_10px_30px_rgba(0,0,0,0.6)]"
        >
          Page deleted.
          <button type="button" onClick={undoDelete} className="font-semibold text-[var(--color-gold)] underline underline-offset-2">
            Undo
          </button>
        </div>
      )}
    </div>
  )
}

function ClassProgress({ entries, slug }) {
  const done = [...classProgress(entries, slug).values()].filter((m) => m.finished).length
  const started = classProgress(entries, slug).size
  return (
    <div className="mt-6">
      <h2 className="font-serif text-xl">This class</h2>
      <p className="mt-1 text-sm">
        {done} {done === 1 ? 'module' : 'modules'} finished, {started} started.
      </p>
      <Link to={`/classroom/${slug}`} className="mt-2 inline-block text-sm font-semibold text-[#7a3d14] underline underline-offset-2">
        Go to this class
      </Link>
    </div>
  )
}

const BOOK_H = 'h-[min(78svh,700px)]'
const prefersReduced = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

/* The open Portfolio: a left page that stays put (badges and controls) and a right page
 * that turns, one saved page at a time. The book never changes size. */
function BookSpread({ left, leaves, tab, entries, titleFor, canSave, contexts, onSaved, onDelete }) {
  const n = leaves.length
  const [pg, setPg] = useState(0)
  const [turn, setTurn] = useState(null) // { from, to, dir }
  const [showInfo, setShowInfo] = useState(false) // phones only: the left page
  const overRef = useRef(null)
  const touch = useRef(null)
  useEffect(() => {
    setPg(0)
    setTurn(null)
  }, [tab])
  useEffect(() => {
    if (pg > Math.max(0, n - 1)) setPg(Math.max(0, n - 1))
  }, [n, pg])

  const go = useCallback(
    (to) => {
      const t = Math.min(Math.max(0, n - 1), Math.max(0, to))
      if (t === pg || turn) return
      if (prefersReduced()) return setPg(t)
      setTurn({ from: pg, to: t, dir: t > pg ? 1 : -1 })
      setPg(t)
    },
    [n, pg, turn]
  )
  useEffect(() => {
    if (!turn) return
    const el = overRef.current
    if (!el?.animate) return setTurn(null)
    const keys = [
      { transform: 'rotateY(0deg)', opacity: 1, offset: 0 },
      { transform: 'rotateY(-70deg)', opacity: 1, offset: 0.7 },
      { transform: 'rotateY(-96deg)', opacity: 0.1, offset: 1 },
    ]
    const a = el.animate(turn.dir > 0 ? keys : [...keys].reverse().map((k, i) => ({ ...k, offset: [0, 0.3, 1][i] })), { duration: 750, easing: 'cubic-bezier(.55,0,.25,1)', fill: 'forwards' })
    a.onfinish = () => setTurn(null)
    return () => a.cancel()
  }, [turn])
  useEffect(() => {
    const key = (e) => {
      if (e.target.closest?.('input,textarea,select,[contenteditable]')) return
      if (e.key === 'ArrowRight') go(pg + 1)
      else if (e.key === 'ArrowLeft') go(pg - 1)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [go, pg])

  const leaf = (i) => {
    if (n === 0) return <EmptyLeaf entries={entries} tab={tab} />
    const { entry, heading } = leaves[i]
    return (
      <>
        <h2
          className="mb-4 inline-block rounded-[3px] border border-[#5a3f10]/70 px-3 py-1 font-display text-sm text-[#2a1d08] shadow-[0_3px_8px_rgba(0,0,0,0.35)]"
          style={{ background: 'linear-gradient(180deg, #f0cf83, #c39340 60%, #a77a2c)' }}
        >
          {heading}
        </h2>
        <VaultNoteCard
          key={entry.id}
          entry={entry}
          where={Number.isInteger(entry.module_order) ? moduleLabel(entry.module_order) : null}
          context={contexts[entry.id]}
          canEdit={canSave}
          onSaved={onSaved}
          onDelete={onDelete}
          tilt={0}
          onPaper
        />
      </>
    )
  }
  const pageEl = (i, extra = {}) => (
    <Page side="right" className={`h-full ${extra.className || ''}`} innerClass="h-full overflow-y-auto">
      {entries ? leaf(i) : <p className="text-sm">Loading your pages...</p>}
    </Page>
  )
  const shownIdx = turn ? (turn.dir > 0 ? turn.to : turn.from) : pg // what lies underneath
  const overIdx = turn ? (turn.dir > 0 ? turn.from : turn.to) : null // the page that is turning

  return (
    <div>
      <div className="grid gap-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className={`${showInfo ? '' : 'hidden'} lg:block`}>
          <Page side="left" className={BOOK_H} innerClass="h-full overflow-y-auto">
            {left}
          </Page>
        </div>
        <div
          className={`${showInfo ? 'hidden' : ''} relative lg:block ${BOOK_H}`}
          style={{ perspective: 2200, touchAction: 'pan-y' }}
          onPointerDown={(e) => e.pointerType !== 'mouse' && (touch.current = { x: e.clientX, y: e.clientY })}
          onPointerUp={(e) => {
            const t = touch.current
            touch.current = null
            if (!t) return
            const dx = e.clientX - t.x
            if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(e.clientY - t.y) * 1.5) go(pg + (dx < 0 ? 1 : -1))
          }}
        >
          <div className="absolute inset-0">{pageEl(shownIdx)}</div>
          {turn && (
            <div ref={overRef} className="absolute inset-0" style={{ transformOrigin: 'left center', backfaceVisibility: 'hidden', willChange: 'transform' }}>
              {pageEl(overIdx)}
            </div>
          )}
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={() => setShowInfo((v) => !v)} className="rounded-full bg-black/60 px-4 py-2 text-sm text-[#f1dcae] lg:hidden">
          {showInfo ? 'Back to my pages' : 'Badges and tools'}
        </button>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => go(pg - 1)}
            disabled={pg === 0 || !!turn}
            aria-label="Turn back a page"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full bg-black/65 text-lg text-[#f1dcae] disabled:opacity-30"
          >
            ‹
          </button>
          <p className="min-w-[8rem] rounded-full bg-black/60 px-3 py-1.5 text-center text-sm text-[#f1dcae]" aria-live="polite">
            {n === 0 ? 'No pages yet' : `Page ${pg + 1} of ${n}`}
          </p>
          <button
            type="button"
            onClick={() => go(pg + 1)}
            disabled={pg >= n - 1 || !!turn}
            aria-label="Turn the page"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full bg-black/65 text-lg text-[#f1dcae] disabled:opacity-30"
          >
            ›
          </button>
        </div>
      </div>
    </div>
  )
}

function EmptyLeaf({ entries, tab }) {
  if (!entries) return <p className="text-sm">Loading your pages...</p>
  // Empty pages say what to do next and go straight there.
  return tab === 'all' ? (
    <div className="py-10 text-center">
      <h2 className="font-serif text-2xl">Your Portfolio is ready</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed">Open a class and finish your first reflection. It will appear here as your first page.</p>
      <Link to="/classroom" className={`${INK_BTN} mt-5`}>
        Go to Classrooms
      </Link>
    </div>
  ) : (
    <div className="py-10 text-center">
      <h2 className="font-serif text-2xl">No pages in this class yet</h2>
      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed">Finish a reflection in Module 1 to add your first page.</p>
      <Link to={`/classroom/${tab}/module/1`} className={`${INK_BTN} mt-5`}>
        Go to Module 1
      </Link>
    </div>
  )
}
