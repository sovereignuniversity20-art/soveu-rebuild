import { useMemo, useState } from 'react'

/* Sky room, station 5: Sirius and the Dogon. Told as living tradition first, then the debate.
 * No Dogon masks or photos are used. The orbit uses the measured ~50 year period. */

const BASE = '/media/museum/sky/'

const BEADS = [
  {
    key: 'amma',
    name: 'Amma',
    text: 'In Dogon tradition Amma is the creator of the world. From Amma came the Nommo, the first living beings, often called water spirits.',
  },
  {
    key: 'nommo',
    name: 'The Nommo',
    text: 'The name is said to mean “to make one drink.” In the stories a Nommo comes down to Earth in an ark wrapped in fire and thunder, and eight Nommo offspring become the ancestors of the Dogon.',
  },
  {
    key: 'sigui',
    name: 'The Sigui',
    text: 'Every 60 years the Dogon of central Mali hold the Sigui, a ceremony that renews the world. Carved masks travel from village to village for years, and young men learn a secret language. The last Sigui began in 1967.',
  },
  {
    key: 'star',
    name: 'The star',
    text: 'The anthropologists Marcel Griaule and Germaine Dieterlen, who recorded Dogon traditions from the 1930s to the 1950s, reported that the Dogon tie the Sigui to Sirius, the brightest star in the sky. They called it sigi tolo, the star of the Sigui.',
  },
]

const POSITIONS = [
  'Griaule and Dieterlen reported in 1950 that the Dogon name a companion to Sirius, po tolo, the Digitaria star, and tie the Sigui to it.',
  'In 1976 Robert Temple took this further and argued the Nommo were visitors from the Sirius system. Most scientists and scholars see no evidence for that reading.',
  'In 1991 the anthropologist Walter van Beek reported that he found no evidence the Dogon knew Sirius was a double star. His informants spoke of the star differently from Griaule’s account.',
  'Griaule’s daughter Geneviève Calame-Griaule replied that van Beek had not gone through the proper steps to be taught such knowledge.',
  'Astronomers point out that Sirius’s companion was predicted by Bessel in 1844 and first seen by Alvan Clark in 1862, long before Griaule’s fieldwork, so skeptics suggest the idea could have reached informants from outside.',
]

function kepler(M, e) {
  let E = M
  for (let i = 0; i < 12; i++) E = E - (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E))
  return E
}

function Cycles() {
  const [yr, setYr] = useState(0)
  const e = 0.59
  const a = 130
  const b = a * Math.sqrt(1 - e * e)
  const M = ((2 * Math.PI * yr) / 50) % (2 * Math.PI)
  const E = kepler(M, e)
  const bx = a * (Math.cos(E) - e)
  const by = b * Math.sin(E)
  const sg = ((yr % 60) / 60) * Math.PI * 2 - Math.PI / 2
  const ticks = useMemo(() => Array.from({ length: 60 }, (_, i) => i), [])
  const orbits = Math.floor(yr / 50)
  const siguis = Math.floor(yr / 60)
  return (
    <div className="rounded-2xl border border-[#d9a441]/30 bg-[#0b0a10]/80 p-4 md:p-6">
      <h3 className="font-serif text-xl text-[#f0c060] md:text-2xl">Two cycles</h3>
      <p className="mt-1 text-sm text-[#f1e6cf]/75">Move through 120 years. The outer ring is the 60 year Sigui. The small star is Sirius B on its orbit of about 50 years.</p>
      <div className="mx-auto mt-3 max-w-sm">
        <svg viewBox="0 0 440 440" className="w-full select-none" role="img" aria-label={`Year ${yr}. Sirius B has completed ${orbits} orbits. ${siguis} Sigui cycles have passed.`}>
          <circle cx="220" cy="220" r="205" fill="#05060f" stroke="#d9a441" strokeOpacity="0.45" />
          {ticks.map((i) => {
            const t = (i / 60) * Math.PI * 2 - Math.PI / 2
            const r1 = i % 10 === 0 ? 184 : 191
            return (
              <line
                key={i}
                x1={220 + r1 * Math.cos(t)}
                y1={220 + r1 * Math.sin(t)}
                x2={220 + 198 * Math.cos(t)}
                y2={220 + 198 * Math.sin(t)}
                stroke="#e7b95a"
                strokeOpacity={i % 10 === 0 ? 0.9 : 0.4}
              />
            )
          })}
          <circle cx={220 + 191 * Math.cos(sg)} cy={220 + 191 * Math.sin(sg)} r="7" fill="#e7b95a" />
          <g transform="rotate(-28 220 220)">
            <ellipse cx={220 - a * e} cy="220" rx={a} ry={b} fill="none" stroke="#9fc4ff" strokeOpacity="0.35" strokeDasharray="3 5" />
            <circle cx={220 + bx} cy={220 + by} r="5" fill="#cfe3ff" style={{ filter: 'drop-shadow(0 0 6px #9fc4ff)' }} />
          </g>
          <circle cx="220" cy="220" r="14" fill="#eaf3ff" style={{ filter: 'drop-shadow(0 0 14px #8fb8ff)' }} />
        </svg>
      </div>
      <label htmlFor="sg-y" className="mt-3 block text-sm text-[#f1e6cf]/85">
        Years after a Sigui: <span className="font-semibold text-[#f0c060]">{yr}</span>
      </label>
      <input id="sg-y" type="range" min="0" max="120" step="1" value={yr} onChange={(e2) => setYr(Number(e2.target.value))} className="mt-1 w-full accent-[#f0b24c]" />
      <p className="mt-2 text-sm text-[#f1e6cf]/90">
        Sirius B orbits completed: {orbits}. Sigui cycles completed: {siguis}.
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[#f1e6cf]/80">The two cycles do not match. Orbit size and shape here are simplified.</p>
    </div>
  )
}

export default function SiriusStation() {
  const [b, setB] = useState(0)
  const bead = BEADS[b]
  return (
    <section id="sirius" className="relative isolate overflow-hidden bg-[#02030a] px-4 py-16 text-[#f1e6cf] md:px-10 md:py-24" aria-labelledby="sr-title">
      <style>{`
        @keyframes srPulse { 0%,100% { opacity: .75; transform: scale(1) } 50% { opacity: 1; transform: scale(1.04) } }
        .sr-glow { animation: srPulse 6s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .sr-glow { animation: none } }
      `}</style>
      <img src={`${BASE}sky-night.webp`} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ opacity: 0.45 }} />
      <img
        src={`${BASE}sirius.webp`}
        alt=""
        draggable={false}
        className="sr-glow pointer-events-none absolute -right-24 -top-10 -z-10 h-[34rem] w-[34rem] select-none md:right-0 md:top-0 md:h-[44rem] md:w-[44rem]"
        style={{ mixBlendMode: 'screen' }}
      />
      <div className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(to bottom, #03040a, rgba(3,4,10,0.35) 30%, rgba(3,4,10,0.8))' }} />

      <div className="mx-auto max-w-6xl">
        <h2 id="sr-title" className="max-w-3xl font-serif text-3xl leading-tight md:text-5xl" style={{ textShadow: '0 0 40px rgba(143,184,255,0.35)' }}>
          Sirius, the star of the Sigui
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#f1e6cf]/85 md:text-base">
          Some of the oldest sky knowledge is carried in story and ceremony. The Dogon live along the Bandiagara cliffs in central Mali, and their traditions are full of creation, twins, water spirits
          and the stars. Touch each part of the story.
        </p>

        <div className="mt-8 max-w-2xl">
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Parts of the Dogon story">
            {BEADS.map((x, i) => (
              <button
                key={x.key}
                type="button"
                role="tab"
                aria-selected={i === b}
                onClick={() => setB(i)}
                className={`rounded-full border px-4 py-2 text-sm transition ${i === b ? 'border-[#f0b24c] bg-[#f0b24c] font-semibold text-[#120d04]' : 'border-[#f1e6cf]/40 text-[#f1e6cf] hover:border-[#f0b24c]'}`}
              >
                {x.name}
              </button>
            ))}
          </div>
          <div role="tabpanel" className="mt-4 min-h-[8.5rem] rounded-xl border border-[#d9a441]/35 bg-[#0b0a10]/85 p-4 md:p-5">
            <p className="font-serif text-lg leading-snug md:text-xl">{bead.text}</p>
          </div>
        </div>

        <div className="mt-10 grid items-start gap-6 md:grid-cols-2 md:gap-10">
          <Cycles />
          <div className="rounded-2xl border border-[#d9a441]/35 bg-[#0b0a10]/85 p-4 md:p-6">
            <h3 className="font-serif text-xl text-[#e7b95a] md:text-2xl">A famous claim, and who gets believed</h3>
            <p className="mt-2 text-sm text-[#f1e6cf]/75">
              Sirius has a faint companion, Sirius B, a white dwarf that cannot be seen with the naked eye. Here is the range of what people say about the Dogon and that star.
            </p>
            <ol className="mt-3 space-y-3 text-sm leading-relaxed">
              {POSITIONS.map((x) => (
                <li key={x.slice(0, 24)}>{x}</li>
              ))}
            </ol>
            <p className="mt-4 text-sm italic text-[#f1e6cf]/90">A myth can carry meaning that a measurement cannot. What do you think this one is doing for the people who keep it?</p>
          </div>
        </div>
        <p className="mt-8 text-[11px] text-[#f1e6cf]/50">
          Star art: AI-assisted art by SoveU, made with Midjourney. Illustration of Sirius and its companion, not a telescope image. No Dogon masks or photographs are used.
        </p>
      </div>
    </section>
  )
}
