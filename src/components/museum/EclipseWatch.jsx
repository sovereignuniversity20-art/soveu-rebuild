import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import ParallaxCover from '../classroom/ParallaxCover'

/**
 * Eclipse Watch (2026-12-31): a Sky Room page for the annular solar eclipse of
 * Saturday, February 6, 2027. All ages. DRAFT copy, waiting on Hero's approval.
 * Facts from NASA eclipse pages (Espenak) and Space.com; times are UTC and are
 * marked VERIFY in the project doc until checked again closer to launch.
 * No audio, no names, no data collected. The Moon slider is the only interaction.
 * 2026-12-31: parallax sky behind the page, moon and ring images, and "pull to eclipse": the
 * slider darkens the whole page and brings out the stars. Image credit lines are DRAFT copy.
 */

// Greatest eclipse about 16:00 UTC on 2027-02-06 (10:00 am Central).
const GREATEST = Date.UTC(2027, 1, 6, 16, 0, 0)

function useCountdown() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 60000)
    return () => clearInterval(t)
  }, [])
  const ms = GREATEST - now
  if (ms <= 0) return null
  const days = Math.floor(ms / 86400000)
  const hours = Math.floor((ms % 86400000) / 3600000)
  return { days, hours }
}

/* The Moon is a little smaller than the Sun in the sky this time, so a ring of Sun is left. */
function EclipseDiagram({ pos, setPos }) {
  const sun = 90
  const moon = Math.round(sun * 0.93)
  const offset = Math.abs(pos)
  const ring = offset < 4
  const label = ring
    ? 'The Moon is in front of the middle of the Sun. A bright ring of Sun is left around it.'
    : offset < 30
      ? 'The Moon is covering most of the Sun.'
      : offset < 60
        ? 'The Moon is starting to cover the Sun.'
        : 'The Moon is just beside the Sun.'
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#d9a441]/35 bg-black/40 p-4 md:p-6">
      {/* the real-looking ring glows up behind the picture as the Moon reaches the middle */}
      <div className="relative">
        <img
          src="/media/museum/sky/shadow.webp"
          alt=""
          aria-hidden="true"
          draggable="false"
          className="pointer-events-none absolute left-1/2 top-1/2 w-[120%] max-w-none -translate-x-1/2 -translate-y-1/2 mix-blend-screen transition-opacity duration-300"
          style={{ opacity: Math.max(0, 1 - offset / 40) * 0.85 }}
        />
        <svg viewBox="-200 -120 400 240" role="img" aria-label={label} className="relative mx-auto block w-full max-w-xl">
          <defs>
            <radialGradient id="sunglow">
              <stop offset="55%" stopColor="#f6c660" />
              <stop offset="100%" stopColor="#f0a030" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle r={sun + 26} fill="url(#sunglow)" opacity={ring ? 0.9 : 0.5} />
          <circle r={sun} fill="#f6c660" />
          <circle cx={pos * 1.9} r={moon} fill="#05060c" stroke="#05060c" strokeWidth="1" />
        </svg>
      </div>
      <p className="mt-3 min-h-[3rem] text-center text-[15px] leading-snug text-[#f1e6cf]" aria-live="polite">
        {label}
      </p>
      <label className="mt-2 block text-center text-sm text-[#f1e6cf]/80">
        Pull the Moon across the Sun and watch the sky change
        <input
          type="range"
          min="-60"
          max="60"
          step="1"
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="mt-2 block w-full accent-[#f0b24c]"
          aria-label="Move the Moon across the Sun"
        />
      </label>
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={() => setPos(0)}
          className="min-h-[44px] rounded-full border border-[#c9a24b]/55 px-5 text-sm transition hover:border-[#f0b24c] hover:text-[#f0b24c] hover:shadow-[0_0_14px_rgba(240,178,76,0.5)]"
        >
          Jump to the ring
        </button>
      </div>
      <p className="mt-3 text-center text-[12px] text-[#f1e6cf]/60">A picture to play with, not to scale.</p>
    </div>
  )
}

const ECLIPSE_ART = {
  src: '/media/museum/sky/eclipse-scholar.webp',
  alt: 'An imagined scholar looks up toward the camera. Behind her head, a dark disc, the Moon, sits in front of the Sun, and a thin bright rim of sunlight glows around its edge against a field of stars.',
  caption: 'An imagined scholar under an eclipse. In our real ring eclipse, a bright ring of Sun will show all the way around the Moon.',
  credit: 'AI-assisted art by SoveU, made with Midjourney. Art, not a record.',
  hotspots: [
    { x: 0.2, y: 0.45, label: 'The Moon', title: 'The Moon steps in front', text: 'In an eclipse the Moon passes between Earth and the Sun and its shadow falls on a path across Earth.' },
    {
      x: 0.86,
      y: 0.62,
      label: "Sun's\nglow",
      title: 'Light around the edge',
      text: 'The bright rim is sunlight still reaching us around the Moon. In a ring eclipse it forms a full ring. Never look at it without proper solar eclipse glasses.',
    },
  ],
}

const WHERE = ['Chile', 'Argentina', 'Uruguay', 'Brazil (coast)', 'Côte d’Ivoire', 'Ghana', 'Togo', 'Benin', 'Nigeria']

const QUESTIONS = [
  'Why does the Moon cover the Sun so exactly, but not always completely?',
  'How could people long ago notice a pattern in eclipses?',
  'What would you want to measure if you were standing in Ghana that day?',
]

/* Sky behind the page: fixed layers that drift with scroll and pointer. Pulling the Moon darkens it and brings out the stars. */
function SkyBackdrop({ dark, rootRef }) {
  return (
    <div ref={rootRef} className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden="true" style={{ '--sy': 0, '--px': 0, '--py': 0 }}>
      <div
        className="absolute inset-[-6%] bg-cover bg-center"
        style={{
          backgroundImage: 'url(/media/museum/sky/sky-night.webp)',
          opacity: 0.25 + dark * 0.55,
          transform: 'translate3d(calc(var(--px) * -10px), calc(var(--sy) * -0.04px + var(--py) * -10px), 0)',
        }}
      />
      <div
        className="eclipse-drift absolute inset-[-8%] bg-cover bg-center mix-blend-screen"
        style={{
          backgroundImage: 'url(/media/museum/sky/stardust.webp)',
          opacity: 0.35 + dark * 0.65,
          transform: 'translate3d(calc(var(--px) * -26px), calc(var(--sy) * -0.1px + var(--py) * -26px), 0)',
        }}
      />
      <div className="absolute inset-0 transition-opacity duration-300" style={{ background: 'radial-gradient(ellipse at 50% 18%, rgba(240,178,76,0.22), transparent 60%)', opacity: 1 - dark }} />
      <div className="absolute inset-0 bg-black transition-opacity duration-300" style={{ opacity: 0.35 + dark * 0.4 }} />
    </div>
  )
}

export default function EclipseWatch() {
  const left = useCountdown()
  const [pos, setPos] = useState(-60)
  const root = useRef(null)
  // 0 when the Moon is beside the Sun, 1 when it is in front of the middle
  const offset = Math.abs(pos) * 1.9
  const dark = Math.max(0, Math.min(1, 1 - offset / 150))
  useEffect(() => {
    const el = root.current
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined
    let raf = 0
    const set = (k, v) => el.style.setProperty(k, v)
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(() => ((raf = 0), set('--sy', String(window.scrollY))))
    }
    const onMove = (e) => {
      set('--px', ((e.clientX / window.innerWidth - 0.5) * 2).toFixed(3))
      set('--py', ((e.clientY / window.innerHeight - 0.5) * 2).toFixed(3))
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pointermove', onMove)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pointermove', onMove)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])
  return (
    <main className="relative min-h-[100svh] overflow-x-clip bg-[#05060c] px-5 pb-16 pt-8 text-[#f1e6cf] md:px-14">
      <style>{`
        @keyframes eclipse-drift { from { background-position: 0% 50% } to { background-position: 100% 50% } }
        @keyframes eclipse-float { 0%,100% { transform: translateY(0) } 50% { transform: translateY(-10px) } }
        .eclipse-drift { animation: eclipse-drift 120s linear infinite alternate }
        .eclipse-float { animation: eclipse-float 9s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .eclipse-drift, .eclipse-float { animation: none } }
      `}</style>
      <SkyBackdrop dark={dark} rootRef={root} />
      <div className="relative mx-auto max-w-3xl">
        <Link
          to="/museum/cosmos"
          className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 px-5 text-sm transition hover:border-[#f0b24c] hover:text-[#f0b24c] hover:shadow-[0_0_14px_rgba(240,178,76,0.5)]"
        >
          Back to the Sky Room
        </Link>

        <div className="relative mt-6">
          {/* a drifting Moon and a ring of fire sit beside the title; they are pictures, not buttons */}
          <img
            src="/media/museum/sky/moon.webp"
            alt=""
            aria-hidden="true"
            draggable="false"
            className="eclipse-float pointer-events-none absolute -right-4 -top-3 w-[34%] max-w-[190px] rounded-full opacity-90 mix-blend-screen"
          />
          <h1 className="relative font-serif text-[clamp(2.2rem,7vw,4.2rem)] font-semibold leading-[1.02]">Eclipse Watch</h1>
        </div>
        <p className="mt-3 text-lg text-[#f0b24c]">Saturday, February 6, 2027</p>
        <p className="mt-4 text-[17px] leading-relaxed">
          A “ring of fire” eclipse crosses South America and ends over West Africa. It passes over Ghana, Togo, Benin, Nigeria and Côte d’Ivoire. People in the United States will not see it, so we
          will watch together online.
        </p>
        {left && (
          <div className="mt-5" aria-live="polite">
            <p className="flex items-baseline gap-2 font-serif text-[#f0b24c]">
              <span className="text-5xl font-semibold leading-none drop-shadow-[0_0_18px_rgba(240,178,76,0.6)]">{left.days}</span>
              <span className="text-lg">days</span>
              <span className="ml-2 text-5xl font-semibold leading-none drop-shadow-[0_0_18px_rgba(240,178,76,0.6)]">{left.hours}</span>
              <span className="text-lg">hours to go</span>
            </p>
            <p className="mt-2 text-[15px] text-[#f1e6cf]/85">The biggest moment is around 10:00 am Central.</p>
          </div>
        )}

        <section className="mt-8 rounded-2xl border-2 border-[#f0b24c] bg-[#1a1208]/95 p-5" aria-labelledby="safe">
          <h2 id="safe" className="font-serif text-2xl font-semibold text-[#f0b24c]">
            Stay safe first
          </h2>
          <ul className="mt-3 space-y-2 text-[16px] leading-snug">
            <li>Never look straight at the Sun. Not for a second.</li>
            <li>Sunglasses are not safe. Phone cameras and binoculars can be harmful too.</li>
            <li>In a ring eclipse there is no moment when it is safe to look without proper solar eclipse glasses.</li>
            <li>Use glasses marked ISO 12312-2, and check them for scratches or holes.</li>
            <li>The safest way to watch from home is a livestream or a pinhole viewer.</li>
          </ul>
        </section>

        <section className="mt-10" aria-labelledby="ring">
          <h2 id="ring" className="font-serif text-3xl font-semibold">
            Why a ring?
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed">
            This time the Moon is a little too far from Earth to cover the whole Sun. It covers about 93 out of every 100 parts of the Sun’s width, and a bright ring is left around it.
          </p>
          <div className="mt-4">
            <EclipseDiagram pos={pos} setPos={setPos} />
          </div>
          <div className="mt-8">
            <ParallaxCover block={ECLIPSE_ART} />
          </div>
        </section>

        <section className="mt-10" aria-labelledby="where">
          <h2 id="where" className="font-serif text-3xl font-semibold">
            Where can people see it?
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed">The ring can be seen from these places, if the sky is clear:</p>
          <figure className="mt-4">
            <img
              src="/media/museum/sky/ghana-scene.webp"
              alt="A large radio telescope dish beside a red dirt road under the Milky Way in Ghana, at night."
              loading="lazy"
              className="w-full rounded-2xl border border-[#d9a441]/35"
            />
            <figcaption className="mt-1 text-xs text-[#f1e6cf]/65">
              AI-assisted art by SoveU, made with Midjourney. An imagined night sky over a radio telescope in Ghana. Art, not a photograph.
            </figcaption>
          </figure>
          <ul className="mt-4 flex flex-wrap gap-2">
            {WHERE.map((w) => (
              <li
                key={w}
                className="rounded-full border border-[#c9a24b]/50 bg-black/40 px-3 py-1 text-[15px] transition hover:border-[#f0b24c] hover:text-[#f0b24c] hover:shadow-[0_0_14px_rgba(240,178,76,0.5)]"
              >
                {w}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[16px] leading-relaxed text-[#f1e6cf]/85">
            A smaller partial eclipse can be seen across much of South America and western Africa. In West Africa the Sun is low in the sky as the eclipse ends.
          </p>
        </section>

        <section className="mt-10" aria-labelledby="class">
          <h2 id="class" className="font-serif text-3xl font-semibold">
            Keep learning
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed">
            People have watched and recorded the sky for thousands of years. Our astronomy class, The Ancient Astronomer’s Almanac, follows them from Ancient Kemet (modern-day Egypt) to Timbuktu to
            today.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              to="/classroom/ancient-astrologers-almanac"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#f0b24c] px-5 text-sm font-semibold text-[#120d04] transition hover:brightness-110 hover:shadow-[0_0_18px_rgba(240,178,76,0.7)]"
            >
              Open the Almanac class
            </Link>
            <Link
              to="/museum/cosmos"
              className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 px-5 text-sm transition hover:border-[#f0b24c] hover:text-[#f0b24c] hover:shadow-[0_0_14px_rgba(240,178,76,0.5)]"
            >
              Visit the Sky Room
            </Link>
          </div>
        </section>

        <section className="mt-10" aria-labelledby="q">
          <h2 id="q" className="font-serif text-3xl font-semibold">
            Questions to think about
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-6 text-[17px]">
            {QUESTIONS.map((q) => (
              <li key={q}>{q}</li>
            ))}
          </ul>
        </section>

        <section className="mt-10" aria-labelledby="live">
          <h2 id="live" className="font-serif text-3xl font-semibold">
            Watch together
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed">A livestream link will be added here once SoveU has chosen a trusted source.</p>
        </section>

        <p className="mt-12 text-[13px] leading-relaxed text-[#f1e6cf]/60">Facts from NASA eclipse pages. Times can change as the date gets closer, so check again before the day.</p>
      </div>
    </main>
  )
}
