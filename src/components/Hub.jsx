import { Link } from 'react-router-dom'
import classroomVideo from '../assets/hub/classroom-hub.mp4'
import libraryVideo from '../assets/hub/library-hub.mp4'
import bookstoreVideo from '../assets/hub/bookstore-hub.mp4'
import arcadeVideo from '../assets/hub/arcade-hub.mp4'

/**
 * The post-login hub, rebuilt 2026-11-28 ("constellation" round) per Hero's
 * direct spec: "I've attached mp4 files for the hub constellation bookstore,
 * library and classrooms... lets get the library prompt and then build the
 * constellation." Replaces the original plain 2x2 grid of bordered
 * rectangles (2026-11-27 build) with four tiles scattered like a
 * constellation over the site's existing global StarField (App.jsx), joined
 * by thin gold connecting lines -- the same cosmic visual language already
 * used in TierPreview/Philosophy rather than a new motif.
 *
 * Desktop (md:): tiles are absolute-positioned circles by percentage
 * coordinates (POSITIONS below), with an SVG overlay drawing lines between
 * them in sequence (classroom -> library -> bookstore -> arcade ->
 * classroom), so the connecting lines always land exactly on each tile's
 * center regardless of viewport size -- both are driven off the same
 * POSITIONS data rather than hand-placed separately.
 * Mobile (unprefixed): a plain vertical stack, same tiles, no absolute
 * positioning or connecting lines -- a scattered constellation only works
 * with room to scatter in; this is a new feature, not a reshape of an
 * existing mobile-sensitive layout, but a simple stack is still the right
 * call on a narrow screen rather than shrinking the whole diagram down.
 *
 * All four tiles now have real looping video assets: a corridor toward a lit
 * doorway for Classroom, the SOVE U pennant flag for Bookstore, worn oak
 * library shelves under a reading lamp for Library (Hero's own 2026-11-28
 * upload, replacing an earlier AI-generated placeholder clip that read as
 * "phony"), and the glowing neon portal clip -- originally mis-assigned to
 * Library -- moved to Arcade, since its lit-threshold/arcade-cabinet glow
 * reads as an arcade entrance rather than a library. "Coming soon" per
 * Hero's original spec still applies to Library and Bookstore. Arcade
 * went live 2026-11-29 (build order step 8) -- see ArcadePage.jsx.
 */
// Nudged 2026-11-28 alongside the tile-size bump below: bigger circles need
// a bit more top/bottom clearance at these percentages (against the
// container's own height, bumped the same round) to avoid clipping.
const POSITIONS = {
  classroom: { left: 20, top: 18 },
  library: { left: 74, top: 18 },
  bookstore: { left: 30, top: 66 },
  arcade: { left: 76, top: 68 },
}

// Order the connecting lines are drawn in -- a loose quadrilateral linking
// all four tiles once each, not every pair (a fully connected graph would
// read as clutter, not a constellation).
const LINKS = [
  ['classroom', 'library'],
  ['library', 'bookstore'],
  ['bookstore', 'arcade'],
  ['arcade', 'classroom'],
]

const TILES = [
  {
    key: 'classroom',
    label: 'Classroom',
    description: 'Step through the doors into a class.',
    to: '/classroom',
    comingSoon: false,
    video: classroomVideo,
  },
  {
    key: 'library',
    label: 'Library',
    description: 'Coming soon.',
    to: null,
    comingSoon: true,
    video: libraryVideo,
  },
  {
    key: 'bookstore',
    label: 'Bookstore',
    description: 'Coming soon.',
    to: null,
    comingSoon: true,
    video: bookstoreVideo,
  },
  {
    key: 'arcade',
    label: 'Arcade',
    description: 'Step up and play.',
    to: '/arcade',
    comingSoon: false,
    video: arcadeVideo,
  },
]

function TileMedia({ tile }) {
  return (
    <>
      {tile.video ? (
        <video
          src={tile.video}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
          tabIndex={-1}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
      ) : (
        <div className="absolute inset-0 bg-[var(--color-onyx-2)]" />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--color-onyx)]/85 via-[var(--color-onyx)]/15 to-transparent" />
    </>
  )
}

function TileLabel({ tile }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-center pb-4 text-center md:pb-5">
      <span className="font-[var(--font-impact)] text-lg uppercase tracking-wide text-[var(--color-paper)] md:text-xl">
        {tile.label}
      </span>
      {tile.comingSoon && (
        <span className="mt-1 text-[10px] uppercase tracking-[0.2em] text-[var(--color-gold)]/70">
          Coming soon
        </span>
      )}
    </div>
  )
}

export default function Hub() {
  return (
    <div className="mx-auto max-w-5xl px-6 pb-20 pt-10">
      <div className="mb-8 text-center md:mb-0">
        <h1 className="font-[var(--font-impact)] text-2xl uppercase tracking-wide text-[var(--color-paper)] md:text-3xl">
          Your Hub
        </h1>
        <p className="mt-2 text-sm text-[var(--color-titanium)]">Select a Destination</p>
      </div>

      {/* Mobile: plain stack, no positioning/lines (see file comment). */}
      <div className="mt-8 flex flex-col gap-5 md:hidden">
        {TILES.map((tile) =>
          tile.comingSoon ? (
            <div
              key={tile.key}
              className="relative aspect-[16/10] overflow-hidden rounded-sm border border-[var(--color-titanium)]/15 opacity-70"
            >
              <TileMedia tile={tile} />
              <TileLabel tile={tile} />
            </div>
          ) : (
            <Link
              key={tile.key}
              to={tile.to}
              className="relative aspect-[16/10] overflow-hidden rounded-sm border border-[var(--color-gold)]/35"
            >
              <TileMedia tile={tile} />
              <TileLabel tile={tile} />
            </Link>
          )
        )}
      </div>

      {/* Desktop: constellation layout -- SVG lines + absolute-positioned
          circular tiles, both driven off the same POSITIONS percentages. */}
      <div className="relative mt-4 hidden md:block md:h-[700px]">
        <svg
          className="pointer-events-none absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {LINKS.map(([a, b]) => (
            <line
              key={`${a}-${b}`}
              x1={POSITIONS[a].left}
              y1={POSITIONS[a].top}
              x2={POSITIONS[b].left}
              y2={POSITIONS[b].top}
              stroke="var(--color-gold)"
              strokeOpacity="0.3"
              strokeWidth="0.15"
              vectorEffect="non-scaling-stroke"
            />
          ))}
        </svg>

        {TILES.map((tile) => {
          const pos = POSITIONS[tile.key]
          const content = (
            <>
              <TileMedia tile={tile} />
              <TileLabel tile={tile} />
            </>
          )
          // h-44 w-44 (176px) -> h-[220px] w-[220px] 2026-11-28, Hero's
          // direct "lets make the hub icons 25% larger- they look great
          // otherwise" (176 * 1.25 = 220).
          const sharedClasses =
            'absolute h-[220px] w-[220px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full shadow-[0_0_40px_rgba(0,0,0,0.5)] transition-transform duration-300'
          const style = { left: `${pos.left}%`, top: `${pos.top}%` }

          return tile.comingSoon ? (
            <div
              key={tile.key}
              className={`${sharedClasses} border border-[var(--color-titanium)]/20 opacity-70`}
              style={style}
            >
              {content}
            </div>
          ) : (
            <Link
              key={tile.key}
              to={tile.to}
              className={`${sharedClasses} border border-[var(--color-gold)]/40 hover:scale-105 hover:border-[var(--color-gold)]/70`}
              style={style}
            >
              {content}
            </Link>
          )
        })}
      </div>
    </div>
  )
}
