import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

/**
 * Eclipse Watch (2026-12-31): a Sky Room page for the annular solar eclipse of
 * Saturday, February 6, 2027. All ages. DRAFT copy, waiting on Hero's approval.
 * Facts from NASA eclipse pages (Espenak) and Space.com; times are UTC and are
 * marked VERIFY in the project doc until checked again closer to launch.
 * No audio, no names, no data collected. The Moon slider is the only interaction.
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
function EclipseDiagram() {
  const [pos, setPos] = useState(-60)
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
    <div className="rounded-2xl border border-[#d9a441]/35 bg-black/40 p-4 md:p-6">
      <svg viewBox="-200 -120 400 240" role="img" aria-label={label} className="mx-auto block w-full max-w-xl">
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
      <p className="mt-3 min-h-[3rem] text-center text-[15px] leading-snug text-[#f1e6cf]" aria-live="polite">
        {label}
      </p>
      <label className="mt-2 block text-center text-sm text-[#f1e6cf]/80">
        Slide the Moon across the Sun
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
      <p className="mt-3 text-center text-[12px] text-[#f1e6cf]/60">A picture to play with, not to scale.</p>
    </div>
  )
}

const WHERE = ['Chile', 'Argentina', 'Uruguay', 'Brazil (coast)', 'Côte d’Ivoire', 'Ghana', 'Togo', 'Benin', 'Nigeria']

const LESSONS = [
  {
    t: 'Shadows and size',
    quick: 'Make a pinhole viewer and see how a small object can hide a big one.',
    deep: 'Compare how big the Sun and Moon look. The Sun is much bigger but much farther away.',
  },
  {
    t: 'Why a ring?',
    quick: 'The Moon can be a little farther away, so it looks a little smaller.',
    deep: 'The Moon’s path is an oval. This eclipse comes a few days after the Moon’s farthest point from Earth.',
  },
  {
    t: 'People who watched',
    quick: 'People have kept sky records for thousands of years.',
    deep: 'Visit the Sky Room stops on Dendera in Ancient Kemet (modern-day Egypt) and the star manuals of Timbuktu.',
  },
  { t: 'Can we predict it?', quick: 'Yes. Eclipses come in repeating patterns.', deep: 'Scientists use patterns like the saros cycle, about 18 years, to predict eclipses.' },
]

const QUESTIONS = [
  'Why does the Moon cover the Sun so exactly, but not always completely?',
  'How could people long ago notice a pattern in eclipses?',
  'What would you want to measure if you were standing in Ghana that day?',
]

export default function EclipseWatch() {
  const left = useCountdown()
  return (
    <main className="min-h-[100svh] bg-[#05060c] px-5 pb-16 pt-8 text-[#f1e6cf] md:px-14">
      <div className="mx-auto max-w-3xl">
        <Link to="/museum/cosmos" className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 px-5 text-sm">
          Back to the Sky Room
        </Link>

        <h1 className="mt-6 font-serif text-[clamp(2.2rem,7vw,4.2rem)] font-semibold leading-[1.02]">Eclipse Watch</h1>
        <p className="mt-3 text-lg text-[#f0b24c]">Saturday, February 6, 2027</p>
        <p className="mt-4 text-[17px] leading-relaxed">
          A “ring of fire” eclipse crosses South America and ends over West Africa. It passes over Ghana, Togo, Benin, Nigeria and Côte d’Ivoire. People in the United States will not see it, so we
          will watch together online.
        </p>
        {left && (
          <p className="mt-4 text-[15px] text-[#f1e6cf]/85" aria-live="polite">
            About {left.days} days and {left.hours} hours to go. The biggest moment is around 10:00 am Central.
          </p>
        )}

        <section className="mt-8 rounded-2xl border-2 border-[#f0b24c] bg-[#1a1208] p-5" aria-labelledby="safe">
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
            <EclipseDiagram />
          </div>
        </section>

        <section className="mt-10" aria-labelledby="where">
          <h2 id="where" className="font-serif text-3xl font-semibold">
            Where can people see it?
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed">The ring can be seen from these places, if the sky is clear:</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {WHERE.map((w) => (
              <li key={w} className="rounded-full border border-[#c9a24b]/50 px-3 py-1 text-[15px]">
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
            Eclipse and the Sky: a short class
          </h2>
          <p className="mt-3 text-[17px] leading-relaxed">Four short lessons for all ages. Start with the quick look, then go deeper if you like.</p>
          <ol className="mt-4 space-y-3">
            {LESSONS.map((l, i) => (
              <li key={l.t} className="rounded-2xl border border-[#d9a441]/30 bg-black/40 p-4">
                <h3 className="font-serif text-xl font-semibold">
                  Lesson {i + 1}: {l.t}
                </h3>
                <p className="mt-2 text-[16px]">
                  <strong className="font-semibold">Quick look.</strong> {l.quick}
                </p>
                <p className="mt-1 text-[16px] text-[#f1e6cf]/85">
                  <strong className="font-semibold">Go deeper.</strong> {l.deep}
                </p>
              </li>
            ))}
          </ol>
          <p className="mt-4 text-[16px]">
            Keep exploring in the{' '}
            <Link to="/museum/cosmos" className="underline underline-offset-4">
              Sky Room
            </Link>
            , then try the{' '}
            <Link to="/classroom" className="underline underline-offset-4">
              physics class
            </Link>
            .
          </p>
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
