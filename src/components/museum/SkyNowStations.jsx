import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { createPlayer } from './signalSound'
import SiriusStation from './SiriusStation'

/* LOCAL TEST, Sky room "now" stations (Hero, 2026-12-15). Not linked or live.
 * 1. Impact line (words appear as you scroll)
 * 2. Ghana station: point the 32 m Kuntunse dish and listen
 * 3. Four people cards and the count range card
 * Scene and card art: Midjourney renders by Hero. No photos of people. */

const BASE = '/media/museum/sky/'
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

export function Bridge({ children }) {
  return (
    <div className="bg-[#03040a] px-4 py-12 text-center text-[#f1e6cf] md:py-16">
      <p className="mx-auto max-w-2xl font-serif text-lg italic leading-snug md:text-2xl">{children}</p>
      <p className="mt-4 text-sm text-[#f0b24c]/80">Proceed below</p>
    </div>
  )
}

const LINE = 'People have always read the sky and kept the record, and this continues today; but who keeps it now?'

/* ---------- 1. impact line ---------- */
function ImpactLine() {
  const ref = useRef(null)
  const [q, setQ] = useState(0)
  useEffect(() => {
    const on = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      setQ(clamp(-r.top / (el.offsetHeight - window.innerHeight)))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])
  const words = LINE.split(' ')
  return (
    <div ref={ref} style={{ height: '260vh', background: '#03040a' }}>
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden px-6">
        <img src={`${BASE}sky-night.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: 0.35 + 0.25 * q }} />
        <img
          src={`${BASE}stardust.webp`}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ mixBlendMode: 'screen', opacity: 0.5, transform: `translateY(${q * -30}px) scale(1.08)` }}
        />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, rgba(3,4,10,0.2), rgba(3,4,10,0.85))' }} />
        <p className="relative max-w-3xl text-center font-serif text-3xl leading-snug text-[#f6ecd6] md:text-5xl md:leading-snug" aria-label={LINE}>
          {words.map((w, i) => {
            const a = (i / words.length) * 0.75
            const o = smooth(a, a + 0.1, q)
            const last = i >= words.length - 5
            return (
              <span
                key={i}
                aria-hidden="true"
                style={{ opacity: 0.08 + 0.92 * o, color: last && o > 0.5 ? '#f0c060' : undefined, textShadow: last ? `0 0 ${24 * o}px rgba(240,170,70,${0.6 * o})` : 'none', transition: 'color .4s' }}
              >
                {w}{' '}
              </span>
            )
          })}
        </p>
      </div>
    </div>
  )
}

/* ---------- 2. Ghana dish ---------- */
const PIVOT = { x: 585, y: 190 }
const TARGETS = [
  { id: 'maser', x: 150, y: 120, name: 'Methanol masers', line: 'Natural radio beacons in gas clouds where stars are forming. The dish has picked up their 6.7 GHz signal.' },
  { id: 'pulsar', x: 400, y: 60, name: 'Vela pulsar', line: 'A spinning star that ticks like a clock. The dish times its pulses.' },
  { id: 'link', x: 900, y: 70, name: 'Other telescopes', line: 'Linked with telescopes on other continents, the dish helps make one giant telescope. This is called VLBI.' },
]

function GhanaStationOld() {
  const [sel, setSel] = useState(null)
  const [listen, setListen] = useState(false)
  const playerRef = useRef(null)
  if (!playerRef.current && typeof window !== 'undefined') playerRef.current = createPlayer()
  const snd = playerRef.current
  const reduce = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, [])
  const target = TARGETS.find((t) => t.id === sel)
  // switching targets while the sound is on restarts it with the new signal
  useEffect(() => {
    if (!listen) return
    if (sel) snd.start(sel)
    else {
      snd.stop()
      setListen(false)
    }
  }, [sel])
  useEffect(() => () => snd?.stop(), [])
  const toggleListen = () => {
    if (listen) {
      snd.stop()
      setListen(false)
    } else if (sel) {
      const ok = snd.start(sel)
      setListen(ok !== false)
    }
  }

  return (
    <section id="ghana" className="relative overflow-hidden bg-[#03040a] px-4 py-16 text-[#f1e6cf] md:px-10 md:py-24" aria-labelledby="gh-title">
      <style>{`
        @keyframes ghPing { 0% { r: 6; opacity: .9 } 100% { r: 44; opacity: 0 } }
        @keyframes ghDash { to { stroke-dashoffset: -40 } }
        .gh-ping { animation: ghPing 2.2s ease-out infinite }
        .gh-beam { animation: ghDash 1.4s linear infinite }
        @keyframes ghEq { 0%, 100% { height: 4px } 50% { height: 18px } }
        .gh-eq { height: 4px; animation: ghEq .7s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .gh-ping, .gh-beam { animation: none } }
      `}</style>
      <img src={`${BASE}sky-night.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: 0.5 }} />
      <img src={`${BASE}stardust.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ mixBlendMode: 'screen', opacity: 0.55 }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, #03040a, rgba(3,4,10,0.2) 18%, rgba(3,4,10,0.2) 80%, #03040a)' }} />

      <div className="relative mx-auto max-w-6xl">
        <h2 id="gh-title" className="max-w-2xl font-serif text-3xl leading-tight md:text-5xl">
          A dish that carried phone calls now listens to the sky.
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#f1e6cf]/85 md:text-base">
          At Kuntunse, Ghana, a 32 metre telecommunications dish was converted into a radio telescope and launched on 24 August 2017. It sits about 6 degrees north of the equator, so it can see the
          whole plane of the Milky Way and almost the whole sky.
        </p>
        <div className="mt-3 max-w-2xl space-y-3 text-sm leading-relaxed text-[#f1e6cf]/85 md:text-base">
          <p>
            Why it matters: Africa had few radio telescopes, and building new ones is costly. Fibre-optic cables made many big satellite dishes obsolete, so the African VLBI Network is turning them
            into telescopes. VLBI links far-apart dishes so they work as one giant instrument. Kuntunse was the first partner in the network, after South Africa, to finish the conversion, and it is
            meant to join the Square Kilometre Array. It also trains Ghanaian engineers and scientists to run their own instruments.
          </p>
          <p>
            It carries forward a tradition. Banneker taught himself astronomy and worked out a year of the sky for his own community, at a time when many people said he could not. The Dendera zodiac
            shows Kemet reading the sky on its own land. Kuntunse continues that line: Africans building the instruments, training the scholars and keeping the record.
          </p>
        </div>

        <div className="mt-6 overflow-hidden rounded-2xl border border-[#d9a441]/30 bg-[#05060f]/70">
          <div className="relative mx-auto" style={{ aspectRatio: '1000 / 562', maxHeight: '70vh' }}>
            <img src={`${BASE}ghana-scene.webp`} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" />
            <svg
              viewBox="0 0 1000 562"
              className="absolute inset-0 h-full w-full"
              role="img"
              aria-label={target ? `The Kuntunse dish pointed at ${target.name}.` : 'The Kuntunse dish under the night sky, with three places in the sky to listen to.'}
            >
              <defs>
                <filter id="gh-glow" x="-100%" y="-100%" width="300%" height="300%">
                  <feGaussianBlur stdDeviation="5" />
                </filter>
              </defs>
              {target && (
                <g>
                  <line x1={PIVOT.x} y1={PIVOT.y} x2={target.x} y2={target.y} stroke="#f0b24c" strokeOpacity="0.85" strokeWidth="2" strokeDasharray="10 10" className="gh-beam" />
                  <circle cx={target.x} cy={target.y} r="6" fill="none" stroke="#f0b24c" strokeWidth="2" className="gh-ping" />
                  <circle cx={target.x} cy={target.y} r="6" fill="none" stroke="#f0b24c" strokeWidth="2" className="gh-ping" style={{ animationDelay: '1.1s' }} />
                </g>
              )}
              {TARGETS.map((t) => {
                const on = t.id === sel
                return (
                  <g key={t.id} style={{ cursor: 'pointer' }} onClick={() => setSel(sel === t.id ? null : t.id)}>
                    <circle cx={t.x} cy={t.y} r={on ? 26 : 16} fill="#f0b24c" fillOpacity={on ? 0.55 : 0.3} filter="url(#gh-glow)" />
                    <circle cx={t.x} cy={t.y} r={on ? 7 : 5} fill={on ? '#fff3d0' : '#f6dca0'} />
                    <text
                      x={t.x}
                      y={t.y - 26}
                      textAnchor="middle"
                      fill="#f1e6cf"
                      fillOpacity={on ? 1 : 0.8}
                      fontSize="20"
                      fontFamily="serif"
                      style={{ paintOrder: 'stroke', stroke: 'rgba(3,4,10,0.7)', strokeWidth: 4 }}
                    >
                      {t.name}
                    </text>
                  </g>
                )
              })}
            </svg>
          </div>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="font-serif text-xl">Point the dish. Choose something to listen to.</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Points in the sky">
              {TARGETS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={sel === t.id}
                  onClick={() => setSel(sel === t.id ? null : t.id)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${sel === t.id ? 'border-[#f0b24c] bg-[#f0b24c] text-[#120d04]' : 'border-[#f1e6cf]/40 text-[#f1e6cf] hover:border-[#f0b24c]'}`}
                >
                  {t.name}
                </button>
              ))}
            </div>
            <div className="mt-4 min-h-[5.5rem] text-sm leading-relaxed md:text-base" aria-live="polite">
              {target ? target.line : 'Nothing yet. The dish is pointing straight up.'}
            </div>
            <button type="button" disabled={!target} aria-pressed={listen} onClick={toggleListen} className="mt-2 rounded border border-[#f1e6cf]/40 px-4 py-2 text-sm disabled:opacity-40">
              {listen ? 'Stop the sound' : 'Play a sound for this signal'}
            </button>
            {listen && (
              <span className="ml-3 inline-flex h-5 items-end gap-[3px] align-middle" aria-hidden="true">
                {[0, 1, 2, 3, 4].map((i) => (
                  <i key={i} className="gh-eq inline-block w-[3px] rounded-sm bg-[#f0b24c]" style={{ animationDelay: `${i * 0.13}s` }} />
                ))}
              </span>
            )}
            <p className="mt-2 text-xs text-[#f1e6cf]/55">
              {listen
                ? 'Sound is on. If you hear nothing, turn up your volume and check that your phone is not on silent.'
                : 'Sound is off until you press the button. It is a sound made for SoveU to suggest each signal, not a recording.'}
            </p>
          </div>
          <div className="rounded-xl border border-[#d9a441]/25 bg-[#0b0a10]/70 p-4 text-sm leading-relaxed">
            <p>
              A 2026 paper on the observatory reports its first science: methanol masers, pulse timing of the Vela pulsar, and links with telescopes on other continents. It calls the observatory the
              first working telescope node in West Africa to contribute to the African VLBI Network.
            </p>
            <p className="mt-3 text-xs text-[#f1e6cf]/55">
              Scene art: AI-assisted art by SoveU, made with Midjourney. An illustration, not a photo of the Kuntunse dish. Facts from the 2017 launch statements and the Ghana Radio Astronomy
              Observatory paper (arXiv 2601.10784, 2026).
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 3. people cards ---------- */
export const PEOPLE = [
  {
    name: 'Jedidah Isler',
    tag: 'Blazars',
    img: 'card-blazar.webp',
    alt: 'Illustration of a black hole firing a bright jet of light.',
    text: 'Jedidah Isler studies blazars, supermassive black holes that shoot jets of light and particles. In 2014 Isler became the first African American woman to earn a PhD in astrophysics from Yale. Isler teaches at Dartmouth and founded VanguardSTEM, a web series featuring women of color in STEM.',
    href: 'https://www.aip.org/jedidah-isler',
    link: 'Profile at the American Institute of Physics',
  },
  {
    name: 'Chanda Prescod-Weinstein',
    tag: 'Dark matter',
    img: 'card-darkmatter.webp',
    alt: 'Illustration of the cosmic web of dark matter, glowing threads in blue and gold.',
    text: 'Chanda Prescod-Weinstein is a theoretical physicist at the University of New Hampshire who studies dark matter and the early universe. The book The Disordered Cosmos won the 2021 Los Angeles Times Book Prize in Science and Technology. Prescod-Weinstein also started the Cite Black Women+ in Physics and Astronomy Bibliography so the work of Black women gets read and cited.',
    href: 'http://profcpw.com',
    link: 'Website',
  },
  {
    name: 'Aomawa Shields',
    tag: 'Planets and their climates',
    img: 'card-planet.webp',
    alt: 'Illustration of a planet with one half in light and one half in dark.',
    text: 'Aomawa Shields is an astronomer and astrobiologist at the University of California, Irvine. Shields builds computer models of the climates of Earth-sized planets around small, cool stars to ask which could hold liquid water. The memoir Life on Other Planets and a TED talk on finding life elsewhere (more than 1.7 million views) carry that work to a wide audience.',
    href: 'https://faculty.sites.uci.edu/shields',
    link: 'Research site',
  },
  {
    name: 'Beth Brown',
    tag: '1969 to 2008. X-ray galaxies',
    img: 'card-galaxy.webp',
    alt: 'Illustration of an elliptical galaxy glowing in X-ray colors.',
    text: 'Beth Brown was a NASA astrophysicist at Goddard who studied X-rays from elliptical galaxies and the black holes inside them. In 1998 Brown became the first African American woman to earn an astronomy PhD at the University of Michigan. An American Astronomical Society award for student presenters carries that name.',
    href: 'https://science.gsfc.nasa.gov/attic/wia2009/Dr_Beth_Brown_tribute.html',
    link: 'A tribute from NASA Goddard',
  },
]

export function CountCard() {
  return (
    <div className="mt-6 rounded-2xl border border-[#d9a441]/35 bg-[#0b0a10]/80 p-5 md:p-8">
      <h3 className="font-serif text-2xl md:text-3xl">Black Women in US Astrophysics</h3>
      <p className="mt-4 font-serif text-lg md:text-xl">There is some debate on the current number of Black women in US astrophysics.</p>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#f1e6cf]/90">
        <li>One university document counts 23 Black women in the U.S. who hold astronomy PhDs.</li>
        <li>A Scientific American headline says 26 Black women have become astrophysicists in the U.S.</li>
        <li>For a wider frame, Physics Today reports 90 physics PhDs earned by African American women from 1972 to 2017.</li>
      </ul>
      <p className="mt-3 text-xs text-[#f1e6cf]/60">
        The counts are not dated in the sources we found, and the number keeps growing. A list kept by African American Women in Physics is the running record.
      </p>
      <p className="mt-3 text-sm">
        <a href="https://physicstoday.aip.org/online/31335" target="_blank" rel="noopener noreferrer" className="underline decoration-[#e7b95a] underline-offset-4 hover:text-[#e7b95a]">
          Physics Today on the list and the counts
        </a>
      </p>
    </div>
  )
}

function People() {
  return (
    <section id="people" className="relative overflow-hidden bg-[#03040a] px-4 py-16 text-[#f1e6cf] md:px-10 md:py-24" aria-labelledby="people-title">
      <img src={`${BASE}stardust.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ mixBlendMode: 'screen', opacity: 0.35 }} />
      <div className="relative mx-auto max-w-6xl">
        <h2 id="people-title" className="max-w-3xl font-serif text-3xl leading-tight md:text-5xl">
          Keeping the record today
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-[#f1e6cf]/80 md:text-base">Each picture shows what the scientist studies. Open the link to hear directly from the scientist.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {PEOPLE.map(({ name, tag, img, alt, text, href, link }) => (
            <article key={name} className="overflow-hidden rounded-2xl border border-[#d9a441]/30 bg-[#0b0a10]/85">
              <img src={`${BASE}${img}`} alt={alt} loading="lazy" draggable={false} className="block aspect-[16/10] w-full object-cover" style={{ objectPosition: '50% 42%' }} />
              <div className="p-5">
                <h3 className="font-serif text-2xl">{name}</h3>
                <p className="mt-0.5 text-sm text-[#e7b95a]">{tag}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#f1e6cf]/90">{text}</p>
                <p className="mt-3 text-sm">
                  <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-[#e7b95a] underline-offset-4 hover:text-[#e7b95a]">
                    {link}
                  </a>
                </p>
              </div>
            </article>
          ))}
        </div>
        <CountCard />
        <p className="mx-auto mt-14 max-w-2xl text-center font-serif text-2xl leading-snug md:text-3xl" style={{ textShadow: '0 0 28px rgba(240,170,70,0.35)' }}>
          <Link to="/classroom/ancient-astrologers-almanac" className="underline decoration-[#e7b95a]/60 underline-offset-8 hover:decoration-[#e7b95a]">
            Carry on tradition by keeping your own record of the sky.
          </Link>
        </p>
        <p className="mt-10 text-center text-[11px] text-[#f1e6cf]/45">
          Card art: AI-assisted art by SoveU, made with Midjourney. Illustrations of what each scientist studies. No photos of living people are used.
        </p>
      </div>
    </section>
  )
}

export default function SkyNowStations() {
  return (
    <>
      <ImpactLine />
      <GhanaStation />
      <Bridge>
        Some of the oldest sky knowledge is carried in story and ceremony, not in instruments. Next is a star in the traditions of the Dogon of Mali, and a famous claim about it that scholars still
        argue over.
      </Bridge>
      <SiriusStation />
      <Bridge>Whether the record is kept in stone, on paper, in ceremony or on a dish, someone has to keep it. Here are some of the people keeping it now.</Bridge>
      <People />
    </>
  )
}
