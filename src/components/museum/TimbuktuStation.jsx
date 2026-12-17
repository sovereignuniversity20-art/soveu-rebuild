import { useMemo, useState } from 'react'

/* Sky room, station 3: Timbuktu. The manuscript scans are NOT hosted (the Mamma Haidara library asks
 * for permission before reproduction), so the page links out and uses an original star wheel. */

const BASE = '/media/museum/sky/'

function rng(seed) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function StarWheel() {
  const [hours, setHours] = useState(0)
  const stars = useMemo(() => {
    const r = rng(1733)
    return Array.from({ length: 110 }, () => {
      const ang = r() * Math.PI * 2
      const rad = 12 + Math.sqrt(r()) * 168
      return { x: 200 + rad * Math.cos(ang), y: 200 + rad * Math.sin(ang), s: r() < 0.12 ? 2.6 : r() < 0.4 ? 1.6 : 1 }
    })
  }, [])
  const mark = { r: 105, a0: -0.9 }
  const deg = hours * 15
  const mx = (a) => 200 + mark.r * Math.cos(a)
  const my = (a) => 200 + mark.r * Math.sin(a)
  const a1 = mark.a0 - (deg * Math.PI) / 180
  const large = deg > 180 ? 1 : 0
  const full = hours >= 23.9

  return (
    <div className="rounded-2xl border border-[#d9a441]/30 bg-[#0b0a10]/80 p-4 md:p-6">
      <h3 className="font-serif text-xl text-[#f0c060] md:text-2xl">Turn the heavens</h3>
      <p className="mt-1 text-sm text-[#f1e6cf]/75">Drag the slider to let the night go by. Follow the one gold star.</p>
      <div className="mx-auto mt-3 max-w-sm">
        <svg
          viewBox="0 0 400 400"
          className="w-full select-none"
          role="img"
          aria-label={`A wheel of stars turned ${Math.round(deg)} degrees around the pole after ${hours} hours. One gold star has traced part of a circle.`}
        >
          <defs>
            <radialGradient id="tkBg" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#14182f" />
              <stop offset="100%" stopColor="#05060f" />
            </radialGradient>
          </defs>
          <circle cx="200" cy="200" r="192" fill="url(#tkBg)" stroke="#d9a441" strokeOpacity="0.5" />
          <g style={{ transform: `rotate(${-deg}deg)`, transformOrigin: '200px 200px' }}>
            {stars.map((s, i) => (
              <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#f4ead2" opacity={s.s > 2 ? 0.95 : 0.7} />
            ))}
            <circle cx={mx(mark.a0)} cy={my(mark.a0)} r="5" fill="#f0b24c" />
          </g>
          <circle cx="200" cy="200" r={mark.r} fill="none" stroke="#f0b24c" strokeOpacity="0.2" strokeDasharray="3 5" />
          {deg > 1 && <path d={`M ${mx(mark.a0)} ${my(mark.a0)} A ${mark.r} ${mark.r} 0 ${large} 0 ${mx(a1)} ${my(a1)}`} fill="none" stroke="#f0b24c" strokeWidth="2" strokeOpacity="0.8" />}
          <circle cx="200" cy="200" r="3" fill="#fff" />
          <text x="208" y="196" fill="#f1e6cf" fontSize="11" opacity="0.8">
            pole
          </text>
        </svg>
      </div>
      <label htmlFor="tk-h" className="mt-3 block text-sm text-[#f1e6cf]/85">
        Hours after dusk: <span className="font-semibold text-[#f0c060]">{hours}</span> ({Math.round(deg)} degrees)
      </label>
      <input
        id="tk-h"
        type="range"
        min="0"
        max="24"
        step="0.5"
        value={hours}
        onChange={(e) => setHours(Number(e.target.value))}
        className="mt-1 w-full accent-[#f0b24c]"
        aria-valuetext={`${hours} hours, ${Math.round(deg)} degrees`}
      />
      <p className="mt-3 min-h-[3.5rem] text-sm leading-relaxed text-[#f1e6cf]/90">
        {full
          ? 'One full turn. The heavens come back to where they began, and that daily circle is what the 1733 text sets out to teach.'
          : 'The whole sky seems to turn around one point, about 15 degrees an hour. Watch the stars circle the pole.'}
      </p>
      <p className="mt-2 text-[11px] text-[#f1e6cf]/50">Star wheel: SoveU illustration with invented star positions. It is not the diagram in the manuscript.</p>
    </div>
  )
}

export default function TimbuktuStation() {
  return (
    <section id="timbuktu" className="relative isolate overflow-hidden bg-[#03040a] px-4 py-16 text-[#f1e6cf] md:px-10 md:py-24" aria-labelledby="tk-title">
      <div className="mx-auto max-w-6xl">
        <h2 id="tk-title" className="max-w-3xl font-serif text-3xl leading-tight md:text-5xl">
          A star manual copied by hand in Timbuktu, 1733
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#f1e6cf]/85 md:text-base">
          Timbuktu, on the bend of the Niger River in Mali, was a city of scholar families, and many kept libraries in their homes. One of them, the Mamma Haidara library, holds a copy of{' '}
          <em>The Important Stars Among the Multitude of the Heavens</em>, copied in 1733. It was written to train scholars in astronomy, including how to use the movement of the stars to work out
          when the seasons begin. Its diagram shows the rotation of the heavens.
        </p>

        <figure className="mt-8 overflow-hidden rounded-2xl border border-[#d9a441]/30">
          <img
            src={`${BASE}timbuktu-scene.webp`}
            alt="Illustration of a Timbuktu scholar in indigo robes reading an open manuscript beside a mud-brick wall at night, with shelves of books and a mosque minaret under the stars."
            draggable={false}
            className="block aspect-[16/8] w-full select-none object-cover"
            style={{ objectPosition: '50% 60%' }}
          />
          <figcaption className="bg-[#0b0a10]/85 px-4 py-2 text-[11px] text-[#f1e6cf]/60">Illustration, not a photograph. AI-assisted art by SoveU, made with Midjourney.</figcaption>
        </figure>

        <div className="mt-8 grid items-start gap-6 md:grid-cols-2 md:gap-10">
          <StarWheel />
          <div className="space-y-4 text-sm leading-relaxed text-[#f1e6cf]/90 md:text-base">
            <p>
              The text follows the Earth-centered model, in which the Sun, Moon, planets and stars revolve around the Earth. That model came down from Ptolemy and was used in many places for
              centuries. In Timbuktu, astronomy was studied alongside mathematics, law and grammar, and the same text also covers casting horoscopes.
            </p>
            <div className="rounded-xl border border-[#d9a441]/35 bg-[#0b0a10]/80 p-4">
              <h3 className="font-serif text-lg text-[#e7b95a]">How many manuscripts? Sources do not agree.</h3>
              <p className="mt-2 text-sm">
                Estimates of the Timbuktu manuscripts run from over 300,000 to half a million, because most were never catalogued. In 2012 and 2013, as fighting reached the city, families and
                librarians moved collections to Bamako. Reports of how many were moved range from about 25,000 to about 285,000.
              </p>
            </div>
            <p>The families who kept these books are the keepers of the record. Without them there would be no manuscript to read.</p>
            <p className="text-sm">
              <a className="underline decoration-[#e7b95a]/60 underline-offset-4" href="https://archive.org/details/kashf-al-ghummah_202212" target="_blank" rel="noopener noreferrer">
                See the 1733 manuscript at the Internet Archive (from the Library of Congress)
              </a>
              <br />
              <a className="underline decoration-[#e7b95a]/60 underline-offset-4" href="https://www.loc.gov/exhibits/mali/mali-checklist.html" target="_blank" rel="noopener noreferrer">
                Library of Congress exhibition on the Timbuktu manuscripts
              </a>
            </p>
            <p className="text-xs text-[#f1e6cf]/55">
              We link to the scans instead of copying them, because the Mamma Haidara library asks that anyone reproducing its manuscripts seek permission first.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
