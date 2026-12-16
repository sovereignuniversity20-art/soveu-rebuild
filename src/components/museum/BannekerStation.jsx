import { useState } from 'react'

const BASE = '/media/museum/'

/* Station 1. Banneker's 1792 almanac. Real page scans (Library of Congress,
 * public domain). Tap the glowing box on each page to see what it holds.
 * Hotspot boxes are percentages of the page image: [left, top, width, height]. */

const PAGES = [
  {
    key: 'title',
    tab: 'Title page',
    src: `${BASE}banneker/page-1.webp`,
    alt: 'The title page of Benjamin Banneker’s almanac and ephemeris for 1792, printed in Baltimore.',
    box: [11, 31.5, 66, 8.5],
    prompt: 'Tap the glowing word.',
    title: 'An ephemeris',
    text: 'An ephemeris is a table of where the Sun, Moon and planets will be, day by day. Banneker worked his out himself, from borrowed books and instruments.',
  },
  {
    key: 'eclipse',
    tab: 'The eclipses',
    src: `${BASE}banneker/page-4.webp`,
    alt: 'A page of the 1792 almanac headed Eclipses for the Year 1792, giving the times of a solar eclipse on the 22nd of March.',
    box: [10, 50.5, 85, 28.5],
    prompt: 'Tap the glowing box to find what he calculated.',
    title: 'Two eclipses of the Sun',
    text: 'The almanac says there will be two eclipses in 1792, both of the Sun. The first, on 22 March, would be visible in the afternoon. It gives the start, the middle and the end, how much of the Sun would be covered, and where the eclipse would be central: at sea, between Cocos Island and the Galapagos. A prediction anyone could check against the sky.',
  },
  {
    key: 'january',
    tab: 'One month',
    src: `${BASE}banneker/page-7.webp`,
    alt: 'The January page of the 1792 almanac: a table of Moon phases, planets’ places, and sunrise and sunset for each day.',
    box: [2, 3.5, 94, 20],
    prompt: 'Tap the glowing table.',
    title: 'Every day of the year',
    text: 'Each month gets a page like this: the phases of the Moon, the places of the planets, and when the Sun rises and sets, for every day.',
  },
]

export default function BannekerStation() {
  const [i, setI] = useState(1)
  const [open, setOpen] = useState({})
  const pg = PAGES[i]
  const isOpen = !!open[pg.key]
  const [l, t, w, h] = pg.box

  return (
    <section id="banneker" className="relative isolate overflow-hidden bg-[#03040a] px-4 py-16 text-[#f1e6cf] md:px-10 md:py-24" aria-labelledby="ban-title">
      <style>{`
        @keyframes banGlow { 0%,100% { box-shadow: 0 0 0 2px rgba(240,178,76,.9), 0 0 18px 4px rgba(240,178,76,.45) } 50% { box-shadow: 0 0 0 2px rgba(255,214,130,1), 0 0 34px 10px rgba(240,178,76,.75) } }
        .ban-hot { animation: banGlow 1.8s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .ban-hot { animation: none } }
      `}</style>
      <img src="/media/museum/sky/sky-night.webp" alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ opacity: 0.4 }} />
      <div className="absolute inset-0 -z-10" style={{ background: 'linear-gradient(to bottom, #03040a, rgba(3,4,10,0.55) 25%, rgba(3,4,10,0.75) 80%, #03040a)' }} />

      <div className="mx-auto max-w-6xl">
        <h2 id="ban-title" className="max-w-3xl font-serif text-3xl leading-tight md:text-5xl">
          1792: a year of the sky, worked out by Benjamin Banneker
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#f1e6cf]/85 md:text-base">
          Banneker was a free Black farmer and self-taught astronomer in Maryland. In 1791 he sent Thomas Jefferson a handwritten copy of this almanac with a letter challenging his views on Black
          people and slavery. The printed almanac went on sale that December.
        </p>

        <figure className="mt-8 flex max-w-sm flex-col overflow-hidden rounded-2xl border border-[#d9a441]/30 bg-[#0b0a10]/85">
          <img
            src="/media/museum/sky/banneker-portrait.webp"
            alt="Imagined portrait of Benjamin Banneker, a Black man in a dark coat and white collar, looking to one side."
            draggable={false}
            className="block w-full select-none"
          />
          <figcaption className="px-4 py-3 text-xs leading-relaxed text-[#f1e6cf]/70">Image of Benjamin Banneker. (Image is imaginary. No known portraits of Benjamin Banneker exist.)</figcaption>
        </figure>

        <div className="mt-8 grid items-start gap-6 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-12">
          <div>
            <div className="mb-3 flex gap-2" role="tablist" aria-label="Pages of the almanac">
              {PAGES.map((p, n) => (
                <button
                  key={p.key}
                  role="tab"
                  aria-selected={n === i}
                  type="button"
                  onClick={() => setI(n)}
                  className={`rounded-full border px-3 py-1.5 text-xs transition md:text-sm ${n === i ? 'border-[#f0b24c] bg-[#f0b24c] text-[#120d04]' : 'border-[#f1e6cf]/35 hover:border-[#f0b24c]'}`}
                >
                  {p.tab}
                </button>
              ))}
            </div>
            <div className="relative mx-auto w-full overflow-hidden rounded-md shadow-[0_20px_60px_rgba(0,0,0,0.65)]" style={{ maxWidth: 'min(100%, 62vh)' }}>
              <img src={pg.src} alt={pg.alt} className="block w-full select-none" draggable="false" />
              <button
                type="button"
                aria-label={`${pg.title}. ${isOpen ? 'Showing.' : 'Tap to read.'}`}
                onClick={() => setOpen((o) => ({ ...o, [pg.key]: !o[pg.key] }))}
                className={`absolute rounded-sm ${isOpen ? '' : 'ban-hot'}`}
                style={{
                  left: `${l}%`,
                  top: `${t}%`,
                  width: `${w}%`,
                  height: `${h}%`,
                  background: isOpen ? 'rgba(255,230,170,0.0)' : 'rgba(240,178,76,0.12)',
                  boxShadow: isOpen ? '0 0 0 2px #f0b24c, 0 0 0 100vmax rgba(3,4,10,0.55)' : undefined,
                  clipPath: isOpen ? 'none' : undefined,
                }}
              />
            </div>
          </div>

          <div className="md:pt-12">
            <div className="min-h-[12rem] rounded-2xl border border-[#d9a441]/35 bg-[#0b0a10]/80 p-5 md:p-7" aria-live="polite">
              {isOpen ? (
                <>
                  <h3 className="font-serif text-2xl md:text-3xl">{pg.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed md:text-base">{pg.text}</p>
                </>
              ) : (
                <>
                  <h3 className="font-serif text-2xl md:text-3xl text-[#f0c060]">{pg.prompt}</h3>
                  <p className="mt-3 text-sm text-[#f1e6cf]/70">These are scans of the real pages.</p>
                </>
              )}
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <a
                  href="https://founders.archives.gov/documents/Jefferson/01-22-02-0049"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[#e7b95a] underline-offset-4 hover:text-[#e7b95a]"
                >
                  Read Banneker’s 1791 letter to Jefferson
                </a>
              </li>
              <li>
                <a href="https://www.loc.gov/item/98650590/" target="_blank" rel="noopener noreferrer" className="underline decoration-[#e7b95a] underline-offset-4 hover:text-[#e7b95a]">
                  See the whole almanac at the Library of Congress
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs text-[#f1e6cf]/55">Page scans: Library of Congress, Rare Book and Special Collections Division. Published 1791 and 1792, public domain.</p>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-14 max-w-2xl text-center">
        <p className="font-serif text-lg italic leading-snug md:text-2xl">
          Banneker worked out one year of the sky. More than 1,800 years before him, a temple in Kemet had already carved the sky into stone.
        </p>
        <a href="#dendera" className="mt-4 inline-block rounded-full border border-[#f0b24c]/60 px-5 py-2 text-sm text-[#f0b24c] transition hover:bg-[#f0b24c]/10">
          Go to Dendera
        </a>
      </div>
    </section>
  )
}
