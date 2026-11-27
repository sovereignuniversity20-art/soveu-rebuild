import { Link } from 'react-router-dom'

/**
 * The post-login hub, built 2026-11-27 per Hero's direct spec: shown after
 * a real sign-in (via AuthTransitionOverlay's redirect), four tiles out to
 * Library / Arcade / Bookstore / Classroom. Hero is designing the visual
 * treatment herself -- this is the routing/data shell only, deliberately
 * plain so it doesn't fight whatever she builds on top of it.
 *
 * Tiles are data-driven (not one hardcoded block per destination) so each
 * lights up independently as Library/Arcade/Bookstore actually ship,
 * without a rewrite here. Classroom is real as of this round (routes to
 * the ported Classroom Doors); the other three are "coming soon" per
 * Hero's confirmed answer on Bookstore specifically (not a link-out, not
 * omitted -- a real tile from day one, just inert until built).
 */
const TILES = [
  {
    key: 'classroom',
    label: 'Classroom',
    description: 'Step through the doors into a class.',
    to: '/classroom',
    comingSoon: false,
  },
  {
    key: 'library',
    label: 'Library',
    description: 'Coming soon.',
    to: null,
    comingSoon: true,
  },
  {
    key: 'arcade',
    label: 'Arcade',
    description: 'Coming soon.',
    to: null,
    comingSoon: true,
  },
  {
    key: 'bookstore',
    label: 'Bookstore',
    description: 'Coming soon.',
    to: null,
    comingSoon: true,
  },
]

export default function Hub() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-20">
      <h1 className="text-center text-3xl text-[var(--color-paper)] md:text-4xl" style={{ fontFamily: 'var(--font-impact)' }}>
        Where to next?
      </h1>
      <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {TILES.map((tile) =>
          tile.comingSoon ? (
            <div
              key={tile.key}
              className="flex flex-col items-start justify-center rounded-sm border border-[var(--color-titanium)]/15 bg-[var(--color-onyx-2)]/30 px-6 py-10 opacity-60"
            >
              <span className="text-lg text-[var(--color-paper)]">{tile.label}</span>
              <span className="mt-2 text-xs uppercase tracking-wide text-[var(--color-titanium)]/60">
                {tile.description}
              </span>
            </div>
          ) : (
            <Link
              key={tile.key}
              to={tile.to}
              className="flex flex-col items-start justify-center rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx-2)]/60 px-6 py-10 transition-colors hover:border-[var(--color-gold)]/60"
            >
              <span className="text-lg text-[var(--color-paper)]">{tile.label}</span>
              <span className="mt-2 text-xs text-[var(--color-titanium)]">{tile.description}</span>
            </Link>
          )
        )}
      </div>
    </div>
  )
}
