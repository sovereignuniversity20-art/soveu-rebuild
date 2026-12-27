import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { GAMES } from '../../lib/arcadeGames'
import ArcadeHall from './ArcadeHall'
import ArcadeShowroom from './ArcadeShowroom'

/**
 * The Arcade page (rebuilt 2026-12-21). The hall of cabinets is ArcadeHall;
 * every cabinet screen loops by itself, so there is no single preview panel.
 * Tapping a machine opens the game full screen here.
 *
 * Access (Hero, 2026-12-02/03): anyone can walk the hall and open a game, but
 * a visitor sees only an untouchable preview of its first screen with the
 * sign-up offer under it; any signed-in account, Origins (free) included, can
 * play. This is a page-level gate; see arcadeGames.js for where each game is
 * hosted (self-hosted under public/arcade/ or iframed from base44).
 */
function LockedStrip({ game }) {
  return (
    <div className="flex flex-col items-center gap-3 border-t border-[var(--color-gold)]/25 bg-[var(--color-onyx-2)] px-5 py-4 text-center md:flex-row md:justify-between md:text-left">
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

function Player({ game, canPlay, authLoading, onClose }) {
  const [loading, setLoading] = useState(true)
  const [intro, setIntro] = useState(!!game.intro)
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[100] flex flex-col bg-[var(--color-onyx)]" role="dialog" aria-label={game.title}>
      <div className="flex items-center justify-between border-b border-[var(--color-gold)]/25 bg-[var(--color-onyx-2)] px-3 py-2">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[40px] items-center rounded-full border border-[var(--color-gold)]/40 px-4 text-sm text-[var(--color-paper)] hover:border-[var(--color-gold)]"
        >
          ‹ Arcade
        </button>
        <span className="truncate pl-3 font-serif text-sm text-[var(--color-paper)]/85 md:text-base">{game.title}</span>
      </div>
      <div className="relative flex-1">
        {intro && !authLoading && (
          <div className="absolute inset-0 z-20 flex items-center justify-center overflow-y-auto bg-[var(--color-onyx)] p-6">
            <div className="max-w-md text-center">
              <p className="font-serif text-2xl font-semibold text-[var(--color-paper)]">What is a stele?</p>
              {game.intro.map((t) => (
                <p key={t} className="mt-3 font-serif text-base leading-relaxed text-[var(--color-paper)]/85">
                  {t}
                </p>
              ))}
              <button type="button" onClick={() => setIntro(false)} className="mt-6 min-h-[44px] rounded-full bg-[var(--color-gold)] px-8 text-sm font-semibold text-[var(--color-ink-on-gold)]">
                {canPlay ? 'Start the game' : 'Continue'}
              </button>
            </div>
          </div>
        )}
        {(authLoading || loading) && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-[var(--color-onyx)]">
            <span className="font-serif text-xs uppercase tracking-widest text-[var(--color-paper)]/40">Loading&hellip;</span>
          </div>
        )}
        {!authLoading &&
          (canPlay ? (
            <iframe key={game.slug} src={game.url} title={game.title} onLoad={() => setLoading(false)} className="absolute inset-0 h-full w-full border-0" allow="fullscreen" />
          ) : (
            <>
              <iframe
                key={`p-${game.slug}`}
                src={game.url}
                title={`${game.title} (preview)`}
                onLoad={() => setLoading(false)}
                className="pointer-events-none absolute inset-0 h-full w-full border-0"
                tabIndex={-1}
                aria-hidden="true"
                inert
              />
              <div aria-hidden="true" className="absolute inset-0" />
            </>
          ))}
      </div>
      {!authLoading && !canPlay && <LockedStrip game={game} />}
    </div>
  )
}

export default function ArcadePage() {
  const { user, loading: authLoading } = useAuth()
  const [slug, setSlug] = useState(null)
  const [wide, setWide] = useState(() => window.innerWidth >= 900)
  useEffect(() => {
    const onR = () => setWide(window.innerWidth >= 900)
    window.addEventListener('resize', onR)
    return () => window.removeEventListener('resize', onR)
  }, [])
  const game = GAMES.find((g) => g.slug === slug)
  return (
    <>
      {wide ? <ArcadeShowroom onPlay={setSlug} /> : <ArcadeHall onPlay={setSlug} />}
      {game && <Player game={game} canPlay={!authLoading && !!user} authLoading={authLoading} onClose={() => setSlug(null)} />}
    </>
  )
}
