const BASE = '/media/museum/sky/'

/* Opening of the Sky room. Says what the room is and lists the path, so
 * nobody drops into a station without knowing why they are here. */

const ROUTE = [
  { id: 'banneker', when: '1792', name: 'Banneker’s almanac', line: 'A free Black farmer in Maryland works out a year of the sky and sends it to Thomas Jefferson as proof.' },
  { id: 'dendera', when: 'Egypt', name: 'Dendera', line: 'A carved ceiling and a round symbol scholars still argue about. You move the Moon into Earth’s shadow.' },
  { id: 'timbuktu', when: '1733', name: 'Timbuktu', line: 'A star manual copied by hand and kept in a family library. You turn the heavens.' },
  { id: 'ghana', when: 'Today', name: 'Ghana', line: 'A dish that carried phone calls now listens to the sky. You point it.' },
  { id: 'sirius', when: 'Myth', name: 'Sirius', line: 'A star at the heart of Dogon tradition, and a famous claim about it. You follow two cycles.' },
  { id: 'people', when: 'Now', name: 'People today', line: 'Four scientists keeping the record now, and the count of Black women in US astrophysics.' },
]

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })

export default function SkyIntro() {
  return (
    <section className="relative isolate overflow-hidden bg-[#03040a] px-5 py-16 text-[#f1e6cf] md:px-10 md:py-24" aria-labelledby="sky-intro-title">
      <img src={`${BASE}sky-night.webp`} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ opacity: 0.6 }} />
      <img src={`${BASE}stardust.webp`} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ mixBlendMode: 'screen', opacity: 0.6 }} />
      <div className="absolute inset-0 -z-10" style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(3,4,10,0.15), rgba(3,4,10,0.9) 75%)' }} />

      <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[1fr_1.1fr] md:gap-16">
        <div className="md:sticky md:top-24 md:self-start">
          <h1 id="sky-intro-title" className="font-serif text-5xl leading-[1.02] md:text-7xl" style={{ textShadow: '0 0 40px rgba(240,170,70,0.25)' }}>
            The Melanated Cosmos
          </h1>
          <p className="mt-5 max-w-md font-serif text-xl leading-snug text-[#f6ecd6] md:text-2xl">
            People have always read the sky. This room asks who read it, who kept the record, and who gets believed.
          </p>
          <p className="mt-5 max-w-md text-sm leading-relaxed text-[#f1e6cf]/75 md:text-base">
            Six stops. At each one you look at a real object or place and do one small gesture to better understand it. Where scholars disagree, you will see the range of what they say.
          </p>
          <button
            type="button"
            onClick={() => go('banneker')}
            className="mt-7 rounded-full border border-[#f0b24c] bg-[#f0b24c] px-6 py-3 text-sm font-semibold text-[#120d04] transition hover:brightness-110"
          >
            Begin at 1792
          </button>
        </div>

        <div>
          <p className="text-sm text-[#f1e6cf]/70">Your path through the room</p>
          <ol className="relative mt-4 space-y-1">
            <span aria-hidden="true" className="absolute bottom-6 left-[19px] top-6 w-px" style={{ background: 'linear-gradient(to bottom, rgba(240,178,76,0.7), rgba(240,178,76,0.1))' }} />
            {ROUTE.map((r, i) => (
              <li key={r.id} className="relative">
                <button
                  type="button"
                  onClick={() => go(r.id)}
                  disabled={r.soon}
                  className="group flex w-full items-start gap-4 rounded-xl px-1 py-3 text-left transition enabled:hover:bg-white/5 disabled:cursor-default"
                >
                  <span
                    className="relative z-10 mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-full border border-[#f0b24c]/70 bg-[#0b0a10] font-serif text-lg text-[#f0b24c]"
                    style={{ boxShadow: r.soon ? 'none' : '0 0 18px rgba(240,178,76,0.35)', opacity: r.soon ? 0.55 : 1 }}
                  >
                    {i + 1}
                  </span>
                  <span style={{ opacity: r.soon ? 0.6 : 1 }}>
                    <span className="block font-serif text-xl leading-tight md:text-2xl">
                      {r.name} <span className="text-sm text-[#e7b95a]">{r.when}</span>
                    </span>
                    <span className="mt-1 block text-sm leading-relaxed text-[#f1e6cf]/85 md:text-base">{r.line}</span>
                    {r.soon && <span className="mt-1 block text-xs text-[#f1e6cf]/50">Test build: this stop is not built yet.</span>}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
