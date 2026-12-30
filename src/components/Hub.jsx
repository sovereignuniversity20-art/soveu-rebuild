import classroomVideo from '../assets/hub/classroom-hub.mp4'
import libraryVideo from '../assets/hub/library-hub.mp4'
import bookstoreVideo from '../assets/hub/bookstore-hub.mp4'
import arcadeVideo from '../assets/hub/arcade-hub.mp4'
import CampusMap from './campus/CampusMap'
import CampusSky from './campus/CampusSky'
import { usePrefersReducedMotion } from './classroom/MediaBlocks'
import { useScrollParallax } from '../lib/scrollParallax'

/**
 * SoveU Campus (renamed from the Hub 2026-12-05). Draft 2026-12-05: the
 * four destinations as a drawn campus map (campus/CampusMap.jsx) instead of
 * the constellation of round tiles described below.
 *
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
export const TILES = [
  {
    key: 'classroom',
    label: 'Classrooms',
    description: 'Step through the doors into a class.',
    to: '/classroom',
    comingSoon: false,
    video: classroomVideo,
  },
  {
    key: 'library',
    label: 'Library',
    description: 'Read, search and explore the collection.',
    to: '/library',
    comingSoon: false,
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
    key: 'museum',
    label: 'Museum',
    description: 'Walk through the exhibits.',
    to: '/museum',
    comingSoon: false,
    video: libraryVideo,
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

/**
 * Two palm fronds framing the top corners of the campus (2026-12-11
 * parallax, step 1; the same frond that brushes past at the Arrival gate).
 * They settle in once when the page opens, then are the nearest layer:
 * scrolling sweeps them up and out fastest. Decorative, never clickable.
 */
function Palms({ still }) {
  const fronds = [
    { side: 'left', style: { left: '-16vw', top: '-7vh' }, rot: 22, mirror: true, px: -14 },
    { side: 'right', style: { right: '-18vw', top: '-4vh' }, rot: -24, mirror: false, px: 14 },
  ]
  return (
    <div className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" aria-hidden="true">
      {fronds.map((f, i) => (
        <div key={f.side} className="absolute w-[clamp(240px,48vw,760px)]" style={f.style} data-parallax="campus" data-py={-48} data-px={f.px} data-rot={f.mirror ? -8 : 8}>
          <div style={{ transform: `rotate(${f.rot}deg)` }}>
            <div style={{ animation: still ? undefined : `palm-settle 1.8s cubic-bezier(.2,.7,.2,1) ${i * 0.15}s both` }}>
              <img
                src="/media/arrival/palm-frond-1200.webp"
                alt=""
                decoding="async"
                className="block h-auto w-full"
                style={{ transform: f.mirror ? 'scaleX(-1)' : undefined, filter: 'brightness(1.9) saturate(1.1) drop-shadow(0 0 10px rgba(232,200,121,0.18))' }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

import CommunityMapPromo from './community/CommunityMapPromo'

export default function Hub() {
  const still = usePrefersReducedMotion()
  // Every data-parallax="campus" layer (sky, clouds, palms) moves at its own
  // speed as the page scrolls; the campus itself scrolls normally.
  useScrollParallax('campus', !still)
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 md:px-6">
      <CampusSky />
      <Palms still={still} />
      <div className="relative text-center">
        {/* Visible heading removed 2026-12-05 at Hero's request; kept for
            screen readers so the page still has a title. */}
        <h1 className="sr-only">SoveU Campus</h1>
        <p className="text-sm text-[var(--color-titanium)]">Select a Destination</p>
      </div>
      <div className="relative mt-4 md:mt-2">
        <CampusMap tiles={TILES} />
      </div>
      <div className="relative z-10 mx-auto mt-8 max-w-md">
        <CommunityMapPromo />
      </div>
    </div>
  )
}
