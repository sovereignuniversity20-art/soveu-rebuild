import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { AISLES, CABINETS, GAMES } from '../../lib/arcadeGames'

/**
 * Arcade v1 -- planned 2026-11-29 with Hero (screen recordings of the old
 * Wix arcade page plus the games' own lovable.dev/base44.app dashboards to
 * settle self-host-vs-iframe per game -- see arcadeGames.js for the full
 * reasoning and the per-game embed-type decision).
 *
 * Hero's spec, verbatim: games played *inside* the SoveU site rather than
 * opening an external tab; contained in the page "like an actual arcade";
 * an option to pop out/enlarge a game while staying on-site; and the
 * ability to move quickly between games. That maps to three pieces:
 *
 *   1. One player "cabinet screen" -- a bordered frame (same gold-on-onyx
 *      bordered-frame language as ApproachesToLearning.jsx's desktop
 *      frame) holding an <iframe> for whichever game is active. Works
 *      identically for a self-hosted game (same-origin, served out of
 *      public/arcade/<slug>/) and an iframed one (cross-origin, the
 *      game's live base44.app host) -- the frame doesn't know or care
 *      which kind it's showing.
 *   2. A maximize toggle -- deliberately NOT the browser Fullscreen API
 *      (which a cross-origin base44 iframe may not be allowed to request
 *      into, depending on that host's own `allow` permissions it can't
 *      control). Instead a plain CSS state: the cabinet screen goes
 *      `fixed inset-0 z-[100]` and fills the viewport. Simpler, and works
 *      identically for both embed types for the same reason as above.
 *   3. A tab-strip switcher below the screen -- explicitly NOT the
 *      deferred react-three-fiber spatial campus-nav (flagged to Hero
 *      during planning as out of scope for v1) -- just a horizontally
 *      scrollable row of game tiles. Click one, the active game swaps,
 *      everything else holds still.
 *
 * Access (updated 2026-12-02, Hero: visitors "can access the arcade ...
 * without an account (so they can preview) but they cant participate ...
 * without at least a free subscription"). A visitor can open the page and
 * browse every game in the grid and the cabinet shows each game's first
 * screen as an untouchable preview, with the sign-up offer under it
 * (2026-12-03, Hero's buy-in direction). Any signed-in account,
 * Origins (free) included, can play. No tier_rank() check, since free is
 * enough. This is a page-level gate: the self-hosted games under
 * public/arcade/ and the base44 games are still reachable by direct URL.
 */
/**
 * Visitors see the game itself (2026-12-03, Hero: "let non-subscribers see
 * the first screen ... we're trying to get buy in"). The cabinet loads the
 * game as a still, untouchable preview, and this strip under it carries the
 * sign-up offer, so nothing covers the picture.
 */
function LockedStrip({ game }) {
  return (
    <div className="flex flex-col items-center gap-3 border-t border-[var(--color-gold)]/25 bg-[var(--color-onyx-2)] px-5 py-5 text-center md:flex-row md:justify-between md:text-left">
      <div>
        <p className="max-w-md font-serif text-sm leading-relaxed text-[var(--color-paper)]/80 md:text-base">{game.blurb}</p>
        <p className="mt-1 text-sm text-[var(--color-gold)]">Make a free account to play.</p>
      </div>
      <div className="flex shrink-0 gap-3">
        <Link to="/signup" className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]">
          Sign up free
        </Link>
        <Link to="/login" className="rounded-sm border border-[var(--color-titanium)]/30 px-4 py-2 text-sm text-[var(--color-titanium)] hover:border-[var(--color-gold)]/50">
          Log in
        </Link>
      </div>
    </div>
  )
}

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0) % 10000) / 10000
}

/** Stars joined by thin lines, the same every time for one game. */
function Constellation({ seed, aspect, n = 7 }) {
  const r = hash(seed)
  const H = 100 / aspect
  const pts = Array.from({ length: n }, (_, i) => [8 + (84 * (i + r() * 0.7)) / n, 10 + r() * (H - 20)])
  return (
    <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
      <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#e8c36a" strokeOpacity=".35" strokeWidth=".5" />
      {pts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r={i % 3 === 0 ? 1.5 : 0.9} fill="#f6dc93" />
      ))}
    </svg>
  )
}

function Cabinet({ game, aisle, active, onSelect }) {
  const c = CABINETS[aisle.cab]
  const box = (r) => ({ left: `${r[0] * 100}%`, top: `${r[1] * 100}%`, width: `${r[2] * 100}%`, height: `${r[3] * 100}%` })
  const mqAspect = (c.marquee[2] * c.w) / (c.marquee[3] * c.h)
  const scAspect = (c.screen[2] * c.w) / (c.screen[3] * c.h)
  const len = game.title.length
  return (
    <button
      type="button"
      onClick={() => onSelect(game.slug)}
      aria-label={`${game.title}${active ? ' (selected)' : ''}`}
      aria-current={active}
      className="group relative mx-auto block w-[calc(50%-6px)] max-w-[230px] shrink-0 md:w-[calc(25%-18px)] transition-transform duration-300 hover:-translate-y-1 focus-visible:-translate-y-1"
    >
      <div aria-hidden="true" className="absolute -bottom-2 left-[8%] right-[8%] h-4 rounded-[50%] bg-black/70 blur-md" />
      <div className={`relative transition-[filter] duration-300 ${active ? 'drop-shadow-[0_0_22px_rgba(232,195,106,.55)]' : 'group-hover:drop-shadow-[0_0_14px_rgba(232,195,106,.35)]'}`}>
        <img src={`/media/arcade/cab-${aisle.cab}.webp`} alt="" width={c.w} height={c.h} loading="lazy" decoding="async" className="block h-auto w-full max-w-none select-none" draggable="false" />
        <div className="absolute overflow-hidden bg-[#06080c] [container-type:inline-size]" style={box(c.marquee)}>
          <Constellation seed={`m-${game.slug}`} aspect={mqAspect} />
          <div
            className="relative flex h-full items-center justify-center px-[3cqw] text-center font-serif leading-[1.05] text-[var(--color-gold-bright)]"
            style={{ fontSize: `${Math.min(13, 230 / len)}cqw` }}
          >
            {game.title}
          </div>
        </div>
        <div className={`absolute overflow-hidden bg-[#05070b] ${active ? 'shadow-[inset_0_0_30px_rgba(232,195,106,.45)]' : 'shadow-[inset_0_0_24px_rgba(0,0,0,.9)]'}`} style={box(c.screen)}>
          <Constellation seed={`s-${game.slug}`} aspect={scAspect} n={11} />
          <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_55%,rgba(232,195,106,.18),transparent_70%)] opacity-70 transition-opacity group-hover:opacity-100" />
        </div>
      </div>
    </button>
  )
}

function Aisle({ aisle, games, activeSlug, onSelect }) {
  return (
    <section aria-label={`${aisle.name} aisle`} className="relative mt-12 md:mt-16">
      <div className="relative mx-auto w-[260px] md:w-[340px]">
        <img src="/media/arcade/sign.webp" alt="" width={900} height={457} loading="lazy" decoding="async" className="block h-[120px] w-full max-w-none object-cover object-bottom md:h-[155px]" />
        <h2 className="absolute bottom-[4%] left-[6%] right-[6%] top-[71%] flex items-center justify-center font-impact text-sm uppercase tracking-wider text-[var(--color-gold-bright)] md:text-xl">
          {aisle.name}
        </h2>
      </div>
      <img src={`/media/arcade/band-${aisle.band}.webp`} alt="" loading="lazy" decoding="async" className="mt-3 block h-6 w-full max-w-none object-cover opacity-90 md:h-9" />
      <div className="relative mx-auto mt-6 flex max-w-5xl flex-wrap items-end justify-center gap-x-3 gap-y-10 px-1 md:gap-x-6">
        {games.map((g) => (
          <Cabinet key={g.slug} game={g} aisle={aisle} active={g.slug === activeSlug} onSelect={onSelect} />
        ))}
      </div>
      <div
        aria-hidden="true"
        className="mx-auto mt-3 h-10 w-full max-w-5xl bg-[linear-gradient(to_bottom,rgba(232,195,106,.12),transparent)] [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
      />
    </section>
  )
}

export default function ArcadePage() {
  const { user, loading: authLoading } = useAuth()
  const canPlay = !authLoading && !!user
  const [activeSlug, setActiveSlug] = useState(GAMES[0].slug)
  const [maximized, setMaximized] = useState(false)
  const [loading, setLoading] = useState(true)
  // 2026-12-12 (Hero: "scroll not working in arcade on desktop"): a game
  // swallows the mouse wheel, so scrolling stopped whenever the pointer was
  // over the cabinet. On a mouse, a clear layer now covers the game until
  // the scholar clicks to play, and comes back when the pointer leaves.
  const [engaged, setEngaged] = useState(false)
  const finePointer = typeof window !== 'undefined' && window.matchMedia?.('(pointer: fine)').matches
  const screenRef = useRef(null)
  const [q, setQ] = useState('')
  const [aisleFilter, setAisleFilter] = useState('all')

  const activeGame = GAMES.find((g) => g.slug === activeSlug) ?? GAMES[0]

  // Fresh loading spinner every time the active game changes, including a
  // switch back to one already visited this session -- a cross-origin
  // iframe gives no load-progress signal of its own, so "loading" here
  // just means "give the new iframe a beat before assuming it's up."
  useEffect(() => {
    setLoading(true)
    setEngaged(false)
  }, [activeSlug])

  // Esc exits the maximized cabinet screen, same as any other full-bleed
  // overlay on the site (BlackFadeContext's transitions, the auth overlay).
  useEffect(() => {
    if (!maximized) return
    function onKeyDown(e) {
      if (e.key === 'Escape') setMaximized(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [maximized])

  function selectGame(slug) {
    if (slug === activeSlug) return
    setActiveSlug(slug)
    setMaximized(false)
    // On a phone the grid sits below the cabinet: bring the game into view.
    const top = screenRef.current?.getBoundingClientRect().top ?? 0
    if (top < 0) screenRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="relative min-h-screen w-full px-4 pb-20 pt-6 md:px-10 md:pt-8">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-center text-center">
        <h1 className="font-impact text-3xl uppercase tracking-wide text-[var(--color-paper)] md:text-5xl">Arcade</h1>
      </div>

      {/* 2026-12-15 (Hero): on desktop the game grid sits above the play
          area; on a phone it stays below, so the game is the first thing
          on the screen. `order` swaps them without touching DOM order. */}
      <div className="flex flex-col">
        {/* Cabinet screen. `maximized` promotes this same element to a
         fixed full-viewport overlay rather than mounting a second iframe
         -- the game never remounts/reloads when toggling. */}
        <div
          ref={screenRef}
          onMouseLeave={() => setEngaged(false)}
          className={
            maximized
              ? 'fixed inset-0 z-[100] flex flex-col bg-[var(--color-onyx)]'
              : 'relative order-1 mx-auto mt-10 flex w-full max-w-4xl flex-col overflow-hidden rounded-sm border border-[var(--color-gold)]/35 shadow-[0_0_70px_rgba(0,0,0,0.55)]'
          }
        >
          <div className="flex items-center justify-between border-b border-[var(--color-gold)]/25 bg-[var(--color-onyx-2)] px-4 py-2.5">
            <span className="truncate font-serif text-sm text-[var(--color-paper)]/85 md:text-base">{activeGame.title}</span>
            {canPlay && (
              <button
                type="button"
                onClick={() => setMaximized((m) => !m)}
                aria-label={maximized ? 'Exit fullscreen' : 'Enlarge game'}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[var(--color-paper)]/60 transition-colors hover:bg-[var(--color-gold)]/10 hover:text-[var(--color-gold-bright)]"
              >
                {maximized ? (
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                    <path d="M8 3H3v5M12 17h5v-5M3 3l6 6M17 17l-6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                    <path d="M3 7V3h4M17 13v4h-4M3 3l6 6M17 17l-6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            )}
          </div>

          <div className={maximized ? 'relative flex-1' : 'relative w-full pb-[62.5%] md:pb-[56.25%]'}>
            {authLoading ? (
              <div className="absolute inset-0 flex items-center justify-center bg-[var(--color-onyx)]">
                <span className="font-serif text-xs uppercase tracking-widest text-[var(--color-paper)]/40">Loading&hellip;</span>
              </div>
            ) : (
              <>
                {loading && (
                  <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--color-onyx)]">
                    <span className="font-serif text-xs uppercase tracking-widest text-[var(--color-paper)]/40">Loading&hellip;</span>
                  </div>
                )}
                {canPlay ? (
                  <>
                    <iframe
                      key={activeGame.slug}
                      src={activeGame.url}
                      title={activeGame.title}
                      onLoad={() => setLoading(false)}
                      className="absolute inset-0 h-full w-full border-0"
                      allow="fullscreen"
                    />
                    {finePointer && !engaged && !maximized && (
                      <button
                        type="button"
                        onClick={() => {
                          setEngaged(true)
                          screenRef.current?.querySelector('iframe')?.focus()
                        }}
                        className="group absolute inset-0 z-[5] flex items-end justify-center pb-6"
                        aria-label={`Play ${activeGame.title}`}
                      >
                        <span className="rounded-full bg-black/70 px-4 py-2 text-sm text-[var(--color-paper)] opacity-80 transition-opacity group-hover:opacity-100">Click to play</span>
                      </button>
                    )}
                  </>
                ) : (
                  <>
                    {/* Preview only: no clicks, no keyboard focus, no sound
                      permission. The clear layer on top keeps every tap on
                      the SoveU page. */}
                    <iframe
                      key={`preview-${activeGame.slug}`}
                      src={activeGame.url}
                      title={`${activeGame.title} (preview)`}
                      onLoad={() => setLoading(false)}
                      className="pointer-events-none absolute inset-0 h-full w-full border-0"
                      tabIndex={-1}
                      aria-hidden="true"
                      inert
                    />
                    <div aria-hidden="true" className="absolute inset-0" />
                  </>
                )}
              </>
            )}
          </div>
          {!authLoading && !canPlay && <LockedStrip game={activeGame} />}
        </div>

        {/* Aisles of cabinets (2026-12-21). Pick one and it plays in the screen above. */}
        {!maximized && (
          <div className="order-3 mx-auto mt-10 w-full max-w-5xl">
            <div className="flex flex-col items-center gap-3">
              <input
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search"
                aria-label="Search games"
                className="w-full max-w-sm rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx-2)] px-3 py-2 text-sm text-[var(--color-paper)] placeholder:text-[var(--color-paper)]/40 focus:border-[var(--color-gold)] focus:outline-none"
              />
              <div className="flex flex-wrap justify-center gap-2">
                {[{ id: 'all', name: 'All' }, ...AISLES].map((a) => (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => setAisleFilter(a.id)}
                    aria-pressed={aisleFilter === a.id}
                    className={`rounded-full border px-3 py-1 text-xs ${aisleFilter === a.id ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-gold-bright)]' : 'border-[var(--color-gold)]/25 text-[var(--color-paper)]/70 hover:border-[var(--color-gold)]/50'}`}
                  >
                    {a.name}
                  </button>
                ))}
              </div>
            </div>
            {AISLES.filter((a) => aisleFilter === 'all' || aisleFilter === a.id).map((aisle) => {
              const needle = q.trim().toLowerCase()
              const games = aisle.games.map((slug) => GAMES.find((g) => g.slug === slug)).filter((g) => g && (!needle || `${g.title} ${g.blurb}`.toLowerCase().includes(needle)))
              return games.length ? <Aisle key={aisle.id} aisle={aisle} games={games} activeSlug={activeSlug} onSelect={selectGame} /> : null
            })}
          </div>
        )}
      </div>
    </div>
  )
}
