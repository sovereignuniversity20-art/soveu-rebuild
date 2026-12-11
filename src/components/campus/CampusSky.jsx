import { usePrefersReducedMotion } from '../classroom/MediaBlocks'

/**
 * The sky over SoveU Campus (2026-12-05, Hero: "lets make sure we have some
 * twinkling planets and stars on the starfield background"). It sits on top
 * of the site's quiet starfield, on the campus page only: brighter stars
 * that twinkle on their own rhythms, a few with a four-point glint, and four
 * small planets that glow and drift very slowly. Each planet can be a NASA
 * photo (public domain): Saturn (Cassini, PIA05429), Mars (Viking 1,
 * PIA04304), Neptune (Voyager 2, PIA01492) and the Moon (LRO), cropped to
 * the planet by SoveU (Saturn's black space turned transparent). The drawn planets remain as a fallback for any planet without one. Decorative; nothing here
 * can be clicked. With reduced motion everything holds still.
 */
function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}

const STARS = (() => {
  const rand = seeded(1904)
  const colors = ['#f3ead8', '#f3ead8', '#f3ead8', '#e8c879', '#9fa8ff']
  return Array.from({ length: 46 }, (_, i) => ({
    id: i,
    x: rand() * 100,
    y: rand() * 100,
    size: 1.6 + rand() * 2.4,
    color: colors[Math.floor(rand() * colors.length)],
    glint: rand() < 0.2,
    duration: 2.6 + rand() * 4.2,
    delay: rand() * 6,
  }))
})()

// How far each layer rises as the campus page scrolls one screen (vh):
// far stars barely move, near stars and planets more (2026-12-11 parallax).
const STAR_DEPTH = { far: -4, near: -10 }
const PLANET_DEPTH = { ringed: -9, rust: -16, indigo: -22, moon: -13 }

const PLANETS = [
  // a ringed gold planet, upper left
  {
    id: 'ringed',
    left: '7%',
    top: '16%',
    size: 64,
    light: '#f1d28a',
    mid: '#b8862f',
    dark: '#3a2a10',
    ring: true,
    drift: 26,
    photo: '/media/campus/planets/saturn.webp',
    photoWidth: 'clamp(110px, 12vw, 190px)',
  },
  // a small rust planet, upper right
  { id: 'rust', left: '88%', top: '11%', size: 26, light: '#e08a5a', mid: '#9a3f22', dark: '#2a0f08', drift: 31, photo: '/media/campus/planets/mars.webp', photoWidth: 'clamp(30px, 3.4vw, 50px)' },
  // an indigo planet with a lit crescent, lower right
  {
    id: 'indigo',
    left: '86%',
    top: '64%',
    size: 44,
    light: '#9fa8ff',
    mid: '#3c3f9a',
    dark: '#0d0e2a',
    drift: 37,
    hideOnPhone: true,
    photo: '/media/campus/planets/neptune.webp',
    photoWidth: 'clamp(44px, 4.6vw, 70px)',
  },
  // a pale moon, lower left
  {
    id: 'moon',
    left: '12%',
    top: '74%',
    size: 18,
    light: '#f3ead8',
    mid: '#a59c8c',
    dark: '#2a2620',
    drift: 23,
    hideOnPhone: true,
    photo: '/media/campus/planets/moon.webp',
    photoWidth: 'clamp(26px, 2.6vw, 38px)',
  },
]

/**
 * A NASA photo of the real planet (`photo`), cut out so only the planet
 * shows against the sky.
 */
function PhotoPlanet({ p, still }) {
  return (
    <img
      src={p.photo}
      alt=""
      className={`absolute ${p.hideOnPhone ? 'hidden sm:block' : ''}`}
      style={{
        left: p.left,
        top: p.top,
        width: p.photoWidth || p.size,
        height: 'auto',
        transform: 'translate(-50%, -50%)',
        animation: still ? undefined : `campus-drift ${p.drift}s ease-in-out infinite alternate`,
      }}
    />
  )
}

function Planet({ p, still }) {
  if (p.photo) return <PhotoPlanet p={p} still={still} />
  const id = `planet-${p.id}`
  return (
    <div
      className={`absolute ${p.hideOnPhone ? 'hidden sm:block' : ''}`}
      style={{
        left: p.left,
        top: p.top,
        width: p.size * (p.ring ? 2 : 1),
        height: p.size,
        transform: 'translate(-50%, -50%)',
        animation: still ? undefined : `campus-drift ${p.drift}s ease-in-out infinite alternate`,
      }}
    >
      <svg viewBox={p.ring ? '-100 -50 200 100' : '-50 -50 100 100'} className="h-full w-full overflow-visible" aria-hidden="true">
        <defs>
          <radialGradient id={id} cx="35%" cy="32%" r="75%">
            <stop offset="0" stopColor={p.light} />
            <stop offset="0.5" stopColor={p.mid} />
            <stop offset="1" stopColor={p.dark} />
          </radialGradient>
          <radialGradient id={`${id}-halo`}>
            <stop offset="0.55" stopColor={p.light} stopOpacity="0.28" />
            <stop offset="1" stopColor={p.light} stopOpacity="0" />
          </radialGradient>
        </defs>
        <circle r="78" fill={`url(#${id}-halo)`} style={{ animation: still ? undefined : `campus-glow ${p.drift / 3}s ease-in-out infinite` }} />
        {p.ring && <path d="M-92,0 A92,22 0 0 1 92,0" fill="none" stroke="#e8c879" strokeOpacity="0.5" strokeWidth="5" transform="rotate(-12)" />}
        <circle r="46" fill={`url(#${id})`} />
        {p.ring && <path d="M92,0 A92,22 0 0 1 -92,0" fill="none" stroke="#e8c879" strokeOpacity="0.85" strokeWidth="5" transform="rotate(-12)" />}
      </svg>
    </div>
  )
}

export default function CampusSky() {
  const still = usePrefersReducedMotion()
  const star = (s) => (
    <span
      key={s.id}
      className="absolute"
      style={{
        left: `${s.x}%`,
        top: `${s.y}%`,
        width: s.glint ? s.size * 4 : s.size,
        height: s.glint ? s.size * 4 : s.size,
        transform: 'translate(-50%, -50%)',
        opacity: still ? 0.7 : undefined,
        animation: still ? undefined : `campus-twinkle ${s.duration}s ease-in-out ${s.delay}s infinite`,
      }}
    >
      {s.glint ? (
        <svg viewBox="-10 -10 20 20" className="h-full w-full">
          <path d="M0,-10 L1.4,-1.4 L10,0 L1.4,1.4 L0,10 L-1.4,1.4 L-10,0 L-1.4,-1.4 Z" fill={s.color} />
        </svg>
      ) : (
        <span className="block h-full w-full rounded-full" style={{ background: s.color, boxShadow: `0 0 ${s.size * 2}px ${s.color}` }} />
      )}
    </span>
  )
  // Each depth is its own layer, so scrolling the campus page moves them at
  // different speeds (see useScrollParallax in Hub.jsx). Layers are taller
  // than the screen so rising never shows an empty edge.
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      {['far', 'near'].map((depth, k) => (
        <div key={depth} className="absolute inset-x-0 top-0 h-[115%]" data-parallax="campus" data-py={STAR_DEPTH[depth]}>
          {STARS.filter((s) => s.id % 2 === k).map(star)}
        </div>
      ))}
      {PLANETS.map((p) => (
        <div key={p.id} className="absolute inset-x-0 top-0 h-full" data-parallax="campus" data-py={PLANET_DEPTH[p.id]}>
          <Planet p={p} still={still} />
        </div>
      ))}
    </div>
  )
}
