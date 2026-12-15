import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { GAMES } from '../../lib/arcadeGames'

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
    <div className="relative min-h-screen w-full px-4 pb-20 pt-28 md:px-10 md:pt-36">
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
              : 'relative order-2 mx-auto mt-10 flex w-full max-w-4xl flex-col overflow-hidden rounded-sm border border-[var(--color-gold)]/35 shadow-[0_0_70px_rgba(0,0,0,0.55)]'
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

        {/* Tab-strip switcher. Hidden while maximized so the enlarged game
         gets the full viewport rather than fighting the strip for space;
         Esc or the shrink icon above is the way back to it. */}
        {!maximized && (
          <div className="order-3 mx-auto mt-6 w-full max-w-4xl md:order-1 md:mb-2 md:mt-10">
            {/* All ten games at once (2026-12-03, Hero: no more scrolling a
              small strip): a grid, two across on a phone, five on a laptop. */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
              {GAMES.map((game) => {
                const active = game.slug === activeSlug
                return (
                  <button
                    key={game.slug}
                    type="button"
                    onClick={() => selectGame(game.slug)}
                    aria-current={active}
                    className={`flex min-w-0 flex-col items-start rounded-sm border px-3 py-2.5 text-left transition-colors ${
                      active ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/10' : 'border-[var(--color-gold)]/20 bg-[var(--color-onyx-2)] hover:border-[var(--color-gold)]/45'
                    }`}
                  >
                    <span className={`font-serif text-sm leading-tight ${active ? 'text-[var(--color-gold-bright)]' : 'text-[var(--color-paper)]/85'}`}>{game.title}</span>
                    <span className="mt-1 line-clamp-2 text-xs leading-snug text-[var(--color-paper)]/50">{game.blurb}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
