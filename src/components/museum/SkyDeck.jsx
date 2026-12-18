import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import DenderaStage from './DenderaStage'
import AlmanacBook from './AlmanacBook'
import { PAGES as ALMANAC_PAGES } from './BannekerStation'
import { StarWheel } from './TimbuktuStation'
import { Cycles, BEADS, POSITIONS } from './SiriusStation'
import { PEOPLE, CountCard } from './SkyNowStations'
import { createPlayer } from './signalSound'

/* The Melanated Cosmos as a horizontal slideshow.
 * One deck holds the whole story. A frame on the gallery wall opens it at that stop.
 * Swipe or drag from left to right, press the right arrow key, or use the buttons
 * at the bottom to go forward. Slides change with a soft fade through black. */

const BASE = '/media/museum/sky/'
const PEOPLE_BASE = '/media/museum/people/'

const T = {
  ban: 'Banneker worked out one year of the sky. More than 1,800 years before him, a temple in Kemet had already carved the sky into stone.',
  den: 'Dendera’s sky was carved in stone. In Timbuktu, scholars kept theirs on paper, copied by hand and handed down in family libraries.',
  now: 'People have always read the sky and kept the record, and this continues today; but who keeps it now?',
  sir: 'Some of the oldest sky knowledge is carried in story and ceremony, not in instruments. Next is a star in the traditions of the Dogon of Mali, and a famous claim about it that scholars still argue over.',
  peo: 'Whether the record is kept in stone, on paper, in ceremony or on a dish, someone has to keep it. Here are some of the people keeping it now.',
}

/* An image that only shows once the file exists, so a slot can wait for art. */
function Supplied({ src, alt, className = '', caption, style }) {
  const [ok, setOk] = useState(true)
  if (!ok) return null
  return (
    <figure className={className} style={style}>
      <img src={src} alt={alt} draggable={false} onError={() => setOk(false)} className="block h-full w-full select-none object-cover" />
      {caption && <figcaption className="mt-1.5 text-[11px] leading-snug text-[#f1e6cf]/60">{caption}</figcaption>}
    </figure>
  )
}

function Obj({ src, alt, cap, className = '', fit = 'object-cover' }) {
  return (
    <figure className={`group relative overflow-hidden rounded-2xl border border-[#d9a441]/35 ${className}`}>
      <img src={src} alt={alt} draggable={false} loading="lazy" className={`block h-full w-full select-none ${fit}`} />
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-2.5 pb-2 pt-6 text-[10.5px] leading-snug text-[#f1e6cf]/90">{cap}</figcaption>
    </figure>
  )
}

function Stars({ o = 0.5 }) {
  return (
    <>
      <img src={`${BASE}sky-night.webp`} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ opacity: o }} />
      <img src={`${BASE}stardust.webp`} alt="" className="absolute inset-0 -z-10 h-full w-full object-cover" style={{ mixBlendMode: 'screen', opacity: o * 0.9 }} />
      <div className="absolute inset-0 -z-10" style={{ background: 'radial-gradient(ellipse at 30% 20%, rgba(3,4,10,0.1), rgba(3,4,10,0.88) 80%)' }} />
    </>
  )
}

/* Every slide scrolls inside itself only if the screen is too short for it. */
function Page({ children, className = '' }) {
  return (
    <div className={`relative isolate h-full overflow-y-auto overflow-x-hidden px-5 pb-10 pt-12 text-[#f1e6cf] md:px-14 md:pb-12 md:pt-14 ${className}`} style={{ touchAction: 'pan-y' }}>
      {children}
    </div>
  )
}

const H = ({ children, className = '' }) => <h2 className={`font-serif font-semibold leading-[1.02] tracking-tight ${className}`}>{children}</h2>
const Gold = ({ children }) => <span className="text-[#f0b24c]">{children}</span>
const DROP = 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-[4.6rem] first-letter:leading-[0.8] first-letter:text-[#f0b24c]'

/* ---------------- transition ---------------- */
/* One big sentence between stops. The arrows (keys, swipe or buttons) move on. */
function Transition({ text }) {
  const words = text.split(' ')
  const cut = Math.max(0, words.length - 6)
  return (
    <div className="relative isolate flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 text-center text-[#f6ecd6]">
      <Stars o={0.55} />
      <p className="max-w-5xl font-serif text-[clamp(1.9rem,5.4vw,5rem)] font-bold leading-[1.08]" style={{ textShadow: '0 0 50px rgba(240,170,70,0.25)' }}>
        {words.slice(0, cut).join(' ')} <Gold>{words.slice(cut).join(' ')}</Gold>
      </p>
    </div>
  )
}

/* ---------------- intro ---------------- */
const ROUTE = [
  { id: 'banneker', when: '1792', name: 'Banneker’s almanac', line: 'A free Black farmer in Maryland works out a year of the sky and sends it to Thomas Jefferson as proof.' },
  { id: 'dendera', when: 'Egypt', name: 'Dendera', line: 'A carved ceiling and a round symbol scholars still argue about. You move the Moon into Earth’s shadow.' },
  { id: 'timbuktu', when: '1733', name: 'Timbuktu', line: 'A star manual copied by hand and kept in a family library. You turn the heavens.' },
  { id: 'ghana', when: 'Today', name: 'Ghana', line: 'A dish that carried phone calls now listens to the sky. You point it.' },
  { id: 'sirius', when: 'Myth', name: 'Sirius', line: 'A star at the heart of Dogon tradition, and a famous claim about it. You follow two cycles.' },
  { id: 'people', when: 'Now', name: 'People today', line: 'Four scientists keeping the record now, and the count of Black women in US astrophysics.' },
]
function Intro({ onNext, jump, mode }) {
  return (
    <Page>
      <Stars o={0.6} />
      <div className="mx-auto flex min-h-full max-w-7xl flex-col justify-center gap-8">
        <div className="grid items-end gap-6 md:grid-cols-[1.25fr_1fr] md:gap-14">
          <H className="text-[clamp(2.8rem,8.4vw,8rem)]">
            The Melanated <br className="hidden md:block" />
            <Gold>Cosmos</Gold>
          </H>
          <div>
            <p className="font-serif text-xl leading-snug text-[#f6ecd6] md:text-3xl">People have always read the sky. This room asks who read it, who kept the record, and who gets believed.</p>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#f1e6cf]/80 md:text-base">
              Six stops. At each one you look at a real object or place and do one small gesture to better understand it. Where scholars disagree, you will see the range of what they say.
            </p>
          </div>
        </div>
        <ol className="grid gap-3 md:grid-cols-6">
          {ROUTE.map((r, n) => (
            <li key={r.id} className={n % 2 ? 'md:translate-y-5' : ''}>
              <button
                type="button"
                disabled={mode !== 'story'}
                onClick={() => jump(r.id)}
                className="h-full w-full rounded-xl border border-[#f0b24c]/35 bg-[#0b0a10]/70 p-3 text-left transition enabled:hover:border-[#f0b24c] enabled:hover:bg-[#14110a]"
              >
                <span className="font-serif text-3xl text-[#f0b24c]">{n + 1}</span>
                <span className="mt-1 block font-serif text-lg leading-tight">{r.name}</span>
                <span className="text-xs text-[#e7b95a]">{r.when}</span>
                <span className="mt-2 block text-[13px] leading-snug text-[#f1e6cf]/80">{r.line}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="md:pt-4">
          <button
            type="button"
            onClick={onNext}
            className="inline-flex min-h-[52px] items-center rounded-full bg-[#f0b24c] px-9 text-base font-semibold text-[#120d04] transition hover:brightness-110"
          >
            Begin here
          </button>
        </div>
      </div>
    </Page>
  )
}

/* ---------------- Banneker ---------------- */
function BanOpen() {
  return (
    <Page>
      <Stars o={0.4} />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -left-2 top-4 select-none font-[family-name:var(--font-impact)] text-[34vw] leading-none text-transparent md:text-[26vw]"
        style={{ WebkitTextStroke: '2px rgba(240,178,76,0.22)' }}
      >
        1792
      </span>
      <div className="relative mx-auto grid max-w-7xl gap-8 md:grid-cols-[1.4fr_1fr] md:gap-14 md:pt-10">
        <div>
          <H className="text-[clamp(2.2rem,5.6vw,5.4rem)]">
            Benjamin Banneker <Gold>solved the 1792 sky</Gold>
          </H>
          <p className={`mt-7 max-w-xl font-serif text-lg leading-relaxed md:text-xl ${DROP}`}>
            Banneker was a free Black farmer and self-taught astronomer in Maryland. In 1791 he sent Thomas Jefferson a handwritten copy of this almanac with a letter challenging his views on Black
            people and slavery.
          </p>
          <p className="mt-5 max-w-xl text-sm leading-relaxed text-[#f1e6cf]/80 md:text-base">The printed almanac went on sale that December.</p>
          <blockquote className="mt-8 max-w-md border-l-4 border-[#f0b24c] pl-5 font-serif text-2xl italic leading-snug md:text-3xl">
            A year of the sky, worked out by hand, and sent as proof.
          </blockquote>
        </div>
        <figure className="mx-auto w-full max-w-xs md:mt-10 md:max-w-sm md:-rotate-1">
          <div className="overflow-hidden rounded-[2rem_2rem_0.5rem_2rem] border border-[#d9a441]/40 shadow-[0_30px_70px_rgba(0,0,0,0.7)]">
            <img
              src={`${BASE}banneker-portrait.webp`}
              alt="Imagined portrait of Benjamin Banneker, a Black man in a dark coat and white collar, looking to one side."
              draggable={false}
              className="block w-full select-none"
            />
          </div>
          <figcaption className="mt-2 text-xs leading-relaxed text-[#f1e6cf]/70">Image of Benjamin Banneker. (Image is imaginary. No known portraits of Benjamin Banneker exist.)</figcaption>
        </figure>
      </div>
    </Page>
  )
}

/* A real document with glowing spots to tap. Left third: the pages. Middle third: the page.
 * Right third: what it says. Used for Banneker's almanac and the Timbuktu manuscripts. */
function DocSlide({ pages, kicker, links, credit, bookKey, bookLabel }) {
  const [i, setI] = useState(0)
  const [reader, setReader] = useState(false)
  const [open, setOpen] = useState({})
  const pg = pages[i]
  const isOpen = !!open[pg.key]
  const [l, t, w, h] = pg.box
  return (
    <Page className="!px-4 !pb-[76px] !pt-[70px] md:!px-8 md:!py-6">
      <Stars o={0.35} />
      <style>{`.doc-wrap { --docH: 32svh } @media (min-width: 768px) { .doc-wrap { --docH: calc(100svh - 64px - 6rem) } } @keyframes banGlow2 { 0%,100% { box-shadow: 0 0 0 2px rgba(240,178,76,.9), 0 0 18px 4px rgba(240,178,76,.45) } 50% { box-shadow: 0 0 0 2px rgba(255,214,130,1), 0 0 34px 10px rgba(240,178,76,.75) } } .ban-hot2 { animation: banGlow2 1.8s ease-in-out infinite } @media (prefers-reduced-motion: reduce) { .ban-hot2 { animation: none } }`}</style>
      <div className="doc-wrap mx-auto flex h-full max-w-[1700px] flex-col gap-3 md:grid md:grid-cols-3 md:items-center md:gap-8">
        <div className="grid grid-cols-2 items-stretch gap-2 md:flex md:flex-col md:justify-center md:gap-4 md:px-6" role="tablist" aria-label="Pages to look at" data-noswipe>
          {pages.map((p, n) => (
            <button
              key={p.key}
              data-noswipe
              role="tab"
              aria-selected={n === i}
              type="button"
              onClick={() => setI(n)}
              className={`rounded-xl border px-3 py-2 text-center font-serif text-[13px] leading-tight transition md:rounded-2xl md:text-left md:px-5 md:py-5 md:text-2xl ${n === i ? 'border-[#f0b24c] bg-[#f0b24c] text-[#120d04]' : 'border-[#f1e6cf]/40 bg-[#0b0a10]/60 hover:border-[#f0b24c]'}`}
            >
              {p.tab}
            </button>
          ))}
        </div>
        <div className="flex min-h-0 flex-1 items-center justify-center md:h-full md:flex-none">
          <div className="relative inline-block overflow-hidden rounded-md shadow-[0_30px_80px_rgba(0,0,0,0.75)]">
            <img src={pg.src} alt={pg.alt} className="block select-none" draggable="false" style={{ maxHeight: 'var(--docH)', maxWidth: '100%', width: 'auto', height: 'auto' }} />
            <button
              type="button"
              data-noswipe
              aria-label={`${pg.title}. ${isOpen ? 'Showing.' : 'Tap to read.'}`}
              onClick={() => setOpen((o) => ({ ...o, [pg.key]: !o[pg.key] }))}
              className={`absolute rounded-sm ${isOpen ? '' : 'ban-hot2'}`}
              style={{
                left: `${l}%`,
                top: `${t}%`,
                width: `${w}%`,
                height: `${h}%`,
                background: isOpen ? 'transparent' : 'rgba(240,178,76,0.12)',
                boxShadow: isOpen ? '0 0 0 2px #f0b24c, 0 0 0 100vmax rgba(3,4,10,0.55)' : undefined,
              }}
            />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto md:max-h-full md:flex-none md:px-4">
          <p className="hidden text-sm uppercase tracking-[0.18em] text-[#e7b95a] md:block">{kicker}</p>
          <div aria-live="polite" className="mt-2 md:mt-3 md:min-h-[9rem]">
            {isOpen ? (
              <>
                <H className="text-2xl md:text-[2.6rem]">{pg.title}</H>
                <p className="mt-2 font-serif text-[15px] leading-snug md:mt-3 md:text-lg md:leading-relaxed">{pg.text}</p>
              </>
            ) : (
              <H className="text-2xl text-[#f0c060] md:text-[2.6rem]">{pg.prompt}</H>
            )}
          </div>
          {bookKey && (
            <button
              type="button"
              data-noswipe
              onClick={() => setReader(true)}
              className="mt-3 inline-flex min-h-[44px] items-center rounded-full bg-[#f0b24c] px-6 text-sm font-semibold text-[#120d04] hover:brightness-110"
            >
              {bookLabel}
            </button>
          )}
          <ul className="mt-3 space-y-2 text-sm md:mt-5">
            {links.map((x) => (
              <li key={x.href}>
                <a href={x.href} target="_blank" rel="noopener noreferrer" className="underline decoration-[#e7b95a] underline-offset-4 hover:text-[#e7b95a]">
                  {x.text}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs leading-snug text-[#f1e6cf]/60">{pg.credit || credit}</p>
        </div>
      </div>
      {reader && (
        <div className="fixed inset-0 z-[200]" data-noswipe>
          <AlmanacBook which={bookKey} closeLabel="Back to the collection" embedded onClose={() => setReader(false)} />
        </div>
      )}
    </Page>
  )
}

function BanBook() {
  return (
    <DocSlide
      pages={ALMANAC_PAGES}
      bookKey="almanac"
      bookLabel="Turn all 48 pages"
      kicker="The real pages"
      links={[
        { href: 'https://founders.archives.gov/documents/Jefferson/01-22-02-0049', text: 'Read Banneker’s 1791 letter to Jefferson' },
        { href: 'https://www.loc.gov/item/98650590/', text: 'See the whole almanac at the Library of Congress' },
      ]}
      credit="Page scans: Library of Congress, Rare Book and Special Collections Division. Published 1791 and 1792, public domain."
    />
  )
}

const TD = '/media/museum/timbuktu/docs/'
const TK_DOCS = [
  {
    key: 'calc',
    tab: 'Calculating with numbers',
    src: TD + 'calc-numbers.webp',
    alt: 'A page of a Timbuktu manuscript in brown ink, with two lines of the heading picked out in red ink.',
    box: [14, 17.5, 76, 11.5],
    prompt: 'Tap the glowing red lines.',
    title: 'Red ink marks the heading',
    text: 'Scribes often used red ink to pick out titles and key terms. This work, On the Calculation of Numbers in the Science of Astronomy, explains mathematical calculations and how they are used in astronomy and astrology. Its date is unknown, and the last part is missing.',
    credit: 'Mamma Haidara Commemorative Library, Timbuktu. World Digital Library, Library of Congress. Public domain.',
  },
  {
    key: 'portend',
    tab: 'Stars and what they portend',
    src: TD + 'stars-portend.webp',
    alt: 'A stained and worn manuscript page with a few lines of Arabic title at the top and faint writing below.',
    box: [14, 9.5, 72, 17],
    prompt: 'Tap the glowing title.',
    title: 'The stars, year by year',
    text: 'The World Digital Library titles this work Knowledge of the Movement of the Stars and What It Portends in Every Year. It describes the text as a Platonic discourse that draws on the Greco-Roman legacy of astronomy and on discoveries by Muslim scholars, and explains how to tell which star is rising and what that foretells for the world.',
    credit: 'Mamma Haidara Commemorative Library, Timbuktu. World Digital Library, Library of Congress. Public domain.',
  },
  {
    key: 'circles',
    tab: 'Circles and diagrams',
    src: TD + 'circles.webp',
    alt: 'Two facing pages of a Timbuktu manuscript with circular diagrams, rings divided into labelled sections in black and red ink, and lines of Arabic text.',
    box: [64, 6, 33, 54],
    prompt: 'Tap the glowing circle.',
    title: 'Rings inside rings',
    text: 'A circle divided into rings and labelled sections, drawn in black and red ink. In Timbuktu, astronomy was studied alongside mathematics, law and grammar. We have not yet identified which text this page belongs to.',
    credit: 'Photograph: EurAstro, Mission to Mali, 2007. Public domain as listed on Wikimedia Commons.',
  },
  {
    key: 'tables',
    tab: 'Tables of numbers',
    src: TD + 'tables.webp',
    alt: 'Two facing pages of a Timbuktu manuscript ruled in red ink into grids, filled with Arabic letters used as numerals.',
    box: [4, 6, 46, 88],
    prompt: 'Tap the glowing page.',
    title: 'A grid ruled in red',
    text: 'Pages ruled into rows and columns and filled with numbers, the way astronomical tables are laid out. A footnote in the Wikipedia article on the Timbuktu manuscripts, citing Rasmussen (2014), describes a manuscript of this kind at the Ahmed Baba Institute: tables of the positions of celestial bodies by the Egyptian astronomer Ibn Yunus, written in the 10th century. We have not confirmed that this photograph shows that manuscript.',
    credit: 'Photograph: EurAstro, Mission to Mali, 2007. Public domain as listed on Wikimedia Commons.',
  },
]
function TkDocs() {
  return (
    <DocSlide
      pages={TK_DOCS}
      bookKey="timbuktu"
      bookLabel="Turn every page"
      kicker="Real manuscripts from Timbuktu"
      links={[{ href: 'https://www.loc.gov/exhibits/mali/mali-checklist.html', text: 'Library of Congress exhibition on the Timbuktu manuscripts' }]}
      credit=""
    />
  )
}

/* ---------------- Timbuktu ---------------- */
function TkOpen() {
  return (
    <Page>
      <Stars o={0.4} />
      <div className="mx-auto max-w-7xl">
        <div className="grid items-start gap-8 md:grid-cols-[1.15fr_1fr] md:gap-12">
          <figure className="overflow-hidden rounded-2xl border border-[#d9a441]/35 shadow-[0_30px_70px_rgba(0,0,0,0.65)] md:row-span-2">
            <img
              src={`${BASE}timbuktu-scene.webp`}
              alt="Illustration of a Timbuktu scholar in indigo robes reading an open manuscript beside a mud-brick wall at night, with shelves of books and a mosque minaret under the stars."
              draggable={false}
              className="block aspect-[4/3] w-full select-none object-cover md:aspect-[5/4]"
            />
            <figcaption className="bg-[#0b0a10]/90 px-4 py-2 text-[11px] text-[#f1e6cf]/65">Illustration, not a photograph. AI-assisted art by SoveU, made with Midjourney.</figcaption>
          </figure>
          <div>
            <p className="font-serif text-xl text-[#e7b95a] md:text-2xl">Timbuktu, Mali · 1733</p>
            <H className="mt-2 text-[clamp(2rem,4.6vw,4.4rem)]">A star manual copied by hand</H>
            <p className={`mt-6 font-serif text-lg leading-relaxed ${DROP}`}>
              Timbuktu, on the bend of the Niger River in Mali, was a city of scholar families, and many kept libraries in their homes. One of them, the Mamma Haidara library, holds a copy of{' '}
              <em>The Important Stars Among the Multitude of the Heavens</em>, copied in 1733.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#f1e6cf]/85 md:text-base">
              It was written to train scholars in astronomy, including how to use the movement of the stars to work out when the seasons begin. Its diagram shows the rotation of the heavens.
            </p>
          </div>
          <div className="rounded-2xl border border-[#f0b24c]/45 bg-[#0b0a10]/85 p-5">
            <p className="font-serif text-xl">See the real manuscript</p>
            <p className="mt-2 text-sm leading-relaxed text-[#f1e6cf]/80">The picture is art. The book is real, and you can turn its pages online. The next slide shows real pages from Timbuktu.</p>
            <a
              className="mt-3 inline-flex min-h-[44px] items-center rounded-full bg-[#f0b24c] px-5 text-sm font-semibold text-[#120d04]"
              href="https://archive.org/details/kashf-al-ghummah_202212"
              target="_blank"
              rel="noopener noreferrer"
            >
              Open the 1733 manuscript at the Internet Archive
            </a>
            <p className="mt-3 text-xs text-[#f1e6cf]/55">
              We link to the scans instead of copying them, because the Mamma Haidara library asks that anyone reproducing its manuscripts seek permission first.
            </p>
          </div>
        </div>
      </div>
    </Page>
  )
}
function TkWheel() {
  return (
    <Page>
      <Stars o={0.35} />
      <div className="mx-auto grid max-w-7xl items-start gap-8 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-14 md:pt-4" data-noswipe-area>
        <StarWheel />
        <div className="space-y-5">
          <H className="text-[clamp(1.8rem,3.6vw,3.2rem)]">The sky as a wheel</H>
          <p className="font-serif text-lg leading-relaxed md:text-xl">
            The text follows the Earth-centered model, in which the Sun, Moon, planets and stars revolve around the Earth. That model came down from Ptolemy and was used in many places for centuries.
          </p>
          <p className="text-sm leading-relaxed text-[#f1e6cf]/85 md:text-base">
            In Timbuktu, astronomy was studied alongside mathematics, law and grammar, and the same text also covers casting horoscopes.
          </p>
          <div className="rounded-xl border border-[#d9a441]/40 bg-[#0b0a10]/85 p-5">
            <h3 className="font-serif text-xl text-[#e7b95a]">How many manuscripts? Sources do not agree.</h3>
            <p className="mt-2 text-sm leading-relaxed">
              Estimates of the Timbuktu manuscripts run from over 300,000 to half a million, because most were never catalogued. In 2012 and 2013, as fighting reached the city, families and librarians
              moved collections to Bamako. Reports of how many were moved range from about 25,000 to about 285,000.
            </p>
          </div>
          <p className="font-serif text-lg italic">The families who kept these books are the keepers of the record. Without them there would be no manuscript to read.</p>
          <p className="text-sm">
            <a className="underline decoration-[#e7b95a]/60 underline-offset-4" href="https://www.loc.gov/exhibits/mali/mali-checklist.html" target="_blank" rel="noopener noreferrer">
              Library of Congress exhibition on the Timbuktu manuscripts
            </a>
          </p>
        </div>
      </div>
    </Page>
  )
}

/* ---------------- Ghana ---------------- */
const IMG_W = 1800
const IMG_H = 1008
const PIVOT = { x: 1160, y: 470 }
const CENTER = { x: 1055, y: 345 }
const REST = -32 // degrees from straight up, the way the dish points in the picture
const DISH = { x: 808, y: 162, w: 507, h: 375 }
const GH_TARGETS = [
  { id: 'maser', name: 'Methanol masers', turn: -24, r: 470, line: 'Natural radio beacons in gas clouds where stars are forming. The dish has picked up their 6.7 GHz signal.' },
  { id: 'pulsar', name: 'Vela pulsar', turn: 8, r: 300, line: 'A spinning star that ticks like a clock. The dish times its pulses.' },
  { id: 'link', name: 'Other telescopes', turn: 34, r: 290, line: 'Linked with telescopes on other continents, the dish helps make one giant telescope. This is called VLBI.' },
]
const rot = (p, c, deg) => {
  const a = (deg * Math.PI) / 180
  const dx = p.x - c.x
  const dy = p.y - c.y
  return { x: c.x + dx * Math.cos(a) - dy * Math.sin(a), y: c.y + dx * Math.sin(a) + dy * Math.cos(a) }
}
const tpos = (t) => {
  const c = rot(CENTER, PIVOT, t.turn)
  const a = ((REST + t.turn) * Math.PI) / 180
  return { c, x: c.x + t.r * Math.sin(a), y: c.y - t.r * Math.cos(a) }
}

function GhOpen() {
  /* On a phone the wide scene is fitted to the screen width so the whole sky and every target show. */
  const [narrow, setNarrow] = useState(() => typeof window !== 'undefined' && !!window.matchMedia?.('(max-width: 767px)').matches)
  useEffect(() => {
    const mq = window.matchMedia?.('(max-width: 767px)')
    if (!mq) return
    const f = () => setNarrow(mq.matches)
    mq.addEventListener?.('change', f)
    return () => mq.removeEventListener?.('change', f)
  }, [])
  const k = narrow ? 2.1 : 1
  const [sel, setSel] = useState(null)
  const [listen, setListen] = useState(false)
  const playerRef = useRef(null)
  if (!playerRef.current && typeof window !== 'undefined') playerRef.current = createPlayer()
  const snd = playerRef.current
  const target = GH_TARGETS.find((t) => t.id === sel)
  const turn = target ? target.turn : 0
  const tp = target ? tpos(target) : null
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
    } else if (sel) setListen(snd.start(sel) !== false)
  }
  return (
    <div className="relative isolate h-full w-full overflow-hidden bg-[#03040a] text-[#f1e6cf]">
      <style>{`
        @keyframes ghPing2 { 0% { r: 8; opacity: .9 } 100% { r: 60; opacity: 0 } }
        @keyframes ghDash2 { to { stroke-dashoffset: -60 } }
        .gh-ping2 { animation: ghPing2 2.2s ease-out infinite }
        .gh-beam2 { animation: ghDash2 1.4s linear infinite }
        @keyframes ghEq2 { 0%, 100% { height: 4px } 50% { height: 18px } }
        .gh-eq2 { height: 4px; animation: ghEq2 .7s ease-in-out infinite }
        @media (prefers-reduced-motion: reduce) { .gh-ping2, .gh-beam2 { animation: none } .gh-dish { transition: none !important } }
      `}</style>
      {/* the scene fills the slide and keeps its shape */}
      <div className={`absolute inset-0 flex justify-center ${narrow ? 'items-start pt-14' : 'items-center'}`}>
        <div
          className="relative"
          style={
            narrow
              ? { aspectRatio: `${IMG_W} / ${IMG_H}`, width: '100%' }
              : { aspectRatio: `${IMG_W} / ${IMG_H}`, width: 'max(100%, calc(100vh * 1.78))', minHeight: '100%', transform: 'translateY(12%)' }
          }
        >
          <img
            src={`${BASE}ghana-plate.webp`}
            alt=""
            draggable={false}
            className="absolute inset-0 h-full w-full select-none"
            style={{ WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 10%)', maskImage: 'linear-gradient(to bottom, transparent 0, #000 10%)' }}
          />
          <img
            src={`${BASE}ghana-dish.webp`}
            alt="The Kuntunse radio dish under the night sky."
            draggable={false}
            className="gh-dish absolute select-none"
            style={{
              left: `${(DISH.x / IMG_W) * 100}%`,
              top: `${(DISH.y / IMG_H) * 100}%`,
              width: `${(DISH.w / IMG_W) * 100}%`,
              height: `${(DISH.h / IMG_H) * 100}%`,
              transformOrigin: `${((PIVOT.x - DISH.x) / DISH.w) * 100}% ${((PIVOT.y - DISH.y) / DISH.h) * 100}%`,
              transform: `rotate(${turn}deg)`,
              transition: 'transform 1.8s cubic-bezier(.45,.05,.25,1)',
            }}
          />
          <svg
            viewBox={`0 0 ${IMG_W} ${IMG_H}`}
            className="absolute inset-0 h-full w-full"
            style={{ overflow: 'visible' }}
            role="img"
            aria-label={target ? `The Kuntunse dish pointed at ${target.name}.` : 'The Kuntunse dish under the night sky, with three places in the sky to listen to.'}
          >
            <defs>
              <filter id="gh-glow2" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="9" />
              </filter>
            </defs>
            {GH_TARGETS.map((t) => {
              const p = tpos(t)
              const on = t.id === sel
              return (
                <g key={t.id} data-noswipe style={{ cursor: 'pointer' }} onClick={() => setSel(sel === t.id ? null : t.id)}>
                  <circle cx={p.x} cy={p.y} r={48 * k} fill="transparent" />
                  <circle cx={p.x} cy={p.y} r={(on ? 40 : 26) * k} fill="#f0b24c" fillOpacity={on ? 0.55 : 0.3} filter="url(#gh-glow2)" />
                  <circle cx={p.x} cy={p.y} r={(on ? 11 : 8) * k} fill={on ? '#fff3d0' : '#f6dca0'} />
                  <text
                    x={p.x}
                    y={p.y - 40 * k}
                    textAnchor="middle"
                    fill="#f1e6cf"
                    fillOpacity={on ? 1 : 0.85}
                    fontSize={34 * k}
                    fontFamily="serif"
                    style={{ paintOrder: 'stroke', stroke: 'rgba(3,4,10,0.85)', strokeWidth: 7 * k }}
                  >
                    {t.name}
                  </text>
                </g>
              )
            })}
            {target && tp && (
              <g>
                <line x1={tp.c.x} y1={tp.c.y} x2={tp.x} y2={tp.y} stroke="#f0b24c" strokeOpacity="0.9" strokeWidth="3" strokeDasharray="16 14" className="gh-beam2" />
                <circle cx={tp.x} cy={tp.y} r="8" fill="none" stroke="#f0b24c" strokeWidth="3" className="gh-ping2" />
                <circle cx={tp.x} cy={tp.y} r="8" fill="none" stroke="#f0b24c" strokeWidth="3" className="gh-ping2" style={{ animationDelay: '1.1s' }} />
              </g>
            )}
          </svg>
        </div>
      </div>
      {/* text sits on a dark panel so it can be read over the stars */}
      <div
        className="absolute inset-x-3 bottom-3 z-10 max-h-[52%] overflow-y-auto rounded-2xl border border-[#d9a441]/35 bg-[#03040a]/85 p-5 shadow-[0_20px_60px_rgba(0,0,0,0.6)] backdrop-blur-sm md:inset-x-auto md:bottom-6 md:left-10 md:max-h-[86%] md:w-[26rem]"
        style={{ touchAction: 'pan-y' }}
      >
        <p className="text-sm text-[#e7b95a]">Kuntunse, Ghana</p>
        <H className="mt-1 text-[clamp(1.6rem,2.6vw,2.4rem)]">A dish that carried phone calls now listens to the sky.</H>
        <p className="mt-3 text-sm leading-relaxed text-[#f1e6cf]/90">
          At Kuntunse, Ghana, a 32 metre telecommunications dish was converted into a radio telescope and launched on 24 August 2017. It sits about 6 degrees north of the equator, so it can see the
          whole plane of the Milky Way and almost the whole sky.
        </p>
        <p className="mt-4 font-serif text-lg">Point the dish. Choose something to listen to.</p>
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Points in the sky">
          {GH_TARGETS.map((t) => (
            <button
              key={t.id}
              data-noswipe
              type="button"
              aria-pressed={sel === t.id}
              onClick={() => setSel(sel === t.id ? null : t.id)}
              className={`rounded-full border px-3.5 py-2 text-sm transition ${sel === t.id ? 'border-[#f0b24c] bg-[#f0b24c] text-[#120d04]' : 'border-[#f1e6cf]/40 hover:border-[#f0b24c]'}`}
            >
              {t.name}
            </button>
          ))}
        </div>
        <p className="mt-3 min-h-[3.2rem] text-sm leading-relaxed" aria-live="polite">
          {target ? target.line : 'Nothing yet. The dish is resting.'}
        </p>
        <button type="button" data-noswipe disabled={!target} aria-pressed={listen} onClick={toggleListen} className="mt-1 rounded border border-[#f1e6cf]/40 px-4 py-2 text-sm disabled:opacity-40">
          {listen ? 'Stop the sound' : 'Play a sound for this signal'}
        </button>
        {listen && (
          <span className="ml-3 inline-flex h-5 items-end gap-[3px] align-middle" aria-hidden="true">
            {[0, 1, 2, 3, 4].map((n) => (
              <i key={n} className="gh-eq2 inline-block w-[3px] rounded-sm bg-[#f0b24c]" style={{ animationDelay: `${n * 0.13}s` }} />
            ))}
          </span>
        )}
        <p className="mt-2 text-[11px] text-[#f1e6cf]/60">
          {listen
            ? 'Sound is on. If you hear nothing, turn up your volume and check that your phone is not on silent.'
            : 'Sound is off until you press the button. It is a sound made for SoveU to suggest each signal, not a recording.'}
        </p>
      </div>
      <p className="absolute right-3 top-[284px] z-10 max-w-[70%] rounded bg-[#03040a]/70 md:bottom-2 md:top-auto md:max-w-[60%] px-2 py-1 text-right text-[10px] text-[#f1e6cf]/60">
        Scene art: AI-assisted art by SoveU, made with Midjourney. An illustration, not a photo of the Kuntunse dish.
      </p>
    </div>
  )
}
function GhWhy() {
  return (
    <Page>
      <Stars o={0.45} />
      <div className="mx-auto grid max-w-7xl gap-10 md:grid-cols-[1fr_1.2fr] md:gap-16 md:pt-6">
        <div>
          <p className="text-sm text-[#e7b95a]">Why it matters</p>
          <H className="mt-2 text-[clamp(2.2rem,5vw,4.8rem)]">
            Africans building the instruments, <Gold>keeping the record</Gold>
          </H>
          <blockquote className="mt-8 border-l-4 border-[#f0b24c] pl-5 font-serif text-xl italic leading-snug md:text-2xl">
            Kuntunse was the first partner in the African VLBI Network, after South Africa, to finish the conversion.
          </blockquote>
        </div>
        <div className="space-y-5 text-sm leading-relaxed text-[#f1e6cf]/90 md:columns-1 md:text-base">
          <p className={`font-serif text-lg md:text-xl ${DROP}`}>
            Africa had few radio telescopes, and building new ones is costly. Fibre-optic cables made many big satellite dishes obsolete, so the African VLBI Network is turning them into telescopes.
            VLBI links far-apart dishes so they work as one giant instrument.
          </p>
          <p>It is meant to join the Square Kilometre Array. It also trains Ghanaian engineers and scientists to run their own instruments.</p>
          <div className="rounded-xl border border-[#d9a441]/35 bg-[#0b0a10]/85 p-5">
            <p>
              A 2026 paper on the observatory reports its first science: methanol masers, pulse timing of the Vela pulsar, and links with telescopes on other continents. It calls the observatory the
              first working telescope node in West Africa to contribute to the African VLBI Network.
            </p>
          </div>
          <p>
            It carries forward a tradition. Banneker taught himself astronomy and worked out a year of the sky for his own community, at a time when many people said he could not. The Dendera zodiac
            shows Kemet reading the sky on its own land. Kuntunse continues that line: Africans building the instruments, training the scholars and keeping the record.
          </p>
          <p className="text-xs text-[#f1e6cf]/55">Facts from the 2017 launch statements and the Ghana Radio Astronomy Observatory paper (arXiv 2601.10784, 2026).</p>
        </div>
      </div>
    </Page>
  )
}

/* ---------------- Sirius ---------------- */
const OB = '/media/museum/objects/'
const OBJS = [
  {
    src: OB + 'nommo-raised.webp',
    h: 60,
    alt: 'A small carved Nommo figure with both arms raised.',
    cap: 'Nommo Figure with Raised Arms, 11th to 15th century (possibly), Mopti Region, Mali. The Metropolitan Museum of Art.',
  },
  {
    src: OB + 'satimbe.webp',
    h: 86,
    alt: 'A tall carved wooden mask with a standing female figure above it, her arms raised.',
    cap: 'Face Mask with Female Figure (satimbe), early to mid-1900s, Mali. The Cleveland Museum of Art.',
  },
  {
    src: OB + 'imina-na.webp',
    h: 100,
    alt: 'A very tall carved wooden mask painted in bands of red, black and white.',
    cap: 'Imina Na (Great Mask), 18th to 19th century, Bandiagara Escarpment, Mali. The Metropolitan Museum of Art.',
  },
  {
    src: OB + 'nommo-female.webp',
    h: 74,
    alt: 'A tall, slim carved figure seen from the side with one arm raised.',
    cap: 'Standing Female Figure of a Nommo, 15th to 17th century, Southern Cliff, Mali. Brooklyn Museum.',
  },
]
function SrStory() {
  const [b, setB] = useState(0)
  const bead = BEADS[b]
  return (
    <Page>
      <Stars o={0.45} />
      <img
        src={`${BASE}sirius-hubble.webp`}
        alt="Hubble Space Telescope image of Sirius A, a blazing blue-white star, with the tiny dot of Sirius B at lower left."
        draggable={false}
        className="pointer-events-none absolute -right-20 -top-10 -z-10 h-[34rem] w-[34rem] select-none object-cover opacity-70 md:right-4 md:h-[46rem] md:w-[46rem]"
        style={{ mixBlendMode: 'screen', WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 38%, transparent 72%)', maskImage: 'radial-gradient(circle at 50% 50%, #000 38%, transparent 72%)' }}
      />
      <div className="mx-auto grid max-w-[1700px] gap-8 md:h-full md:grid-cols-[1fr_1.15fr] md:gap-12">
        <div className="flex flex-col justify-center">
          <p className="text-sm text-[#e7b95a]">Dogon tradition · Mali</p>
          <H className="mt-2 text-[clamp(2.2rem,4.6vw,4.6rem)]">
            Sirius, the star of the <Gold>Sigui</Gold>
          </H>
          <p className={`mt-6 max-w-xl font-serif text-lg leading-relaxed md:text-xl ${DROP}`}>
            Some of the oldest sky knowledge is carried in story and ceremony. The Dogon live along the Bandiagara cliffs in central Mali, and their traditions are full of creation, twins, water
            spirits and the stars. Touch each part of the story.
          </p>
          <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Parts of the Dogon story">
            {BEADS.map((x, n) => (
              <button
                key={x.key}
                data-noswipe
                type="button"
                role="tab"
                aria-selected={n === b}
                onClick={() => setB(n)}
                className={`rounded-full border px-4 py-2 text-sm transition ${n === b ? 'border-[#f0b24c] bg-[#f0b24c] font-semibold text-[#120d04]' : 'border-[#f1e6cf]/40 hover:border-[#f0b24c]'}`}
              >
                {x.name}
              </button>
            ))}
          </div>
          <div role="tabpanel" className="mt-4 min-h-[8rem] max-w-xl rounded-xl border border-[#d9a441]/40 bg-[#0b0a10]/88 p-5">
            <p className="font-serif text-lg leading-snug md:text-xl">{bead.text}</p>
          </div>
        </div>
        {/* real objects from the tradition, with museum credits, standing on a shelf */}
        <div className="flex min-h-0 flex-col justify-end md:h-full">
          <div className="grid grid-cols-4 items-end gap-3 border-b-2 border-[#c9a24b]/60 pb-1">
            {OBJS.map((o) => (
              <figure key={o.src} className="flex flex-col items-center">
                <img
                  src={o.src}
                  alt={o.alt}
                  draggable={false}
                  className="block w-auto max-w-full select-none object-contain"
                  style={{ height: `calc(${o.h} * (100svh - 64px - 17rem) / 100)`, filter: 'drop-shadow(0 14px 18px rgba(0,0,0,0.6))' }}
                />
              </figure>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-4 gap-3">
            {OBJS.map((o) => (
              <p key={o.src} className="text-[10.5px] leading-snug text-[#f1e6cf]/75">
                {o.cap}
              </p>
            ))}
          </div>
        </div>
      </div>
      <p className="relative z-10 ml-auto mt-4 max-w-full rounded bg-[#03040a]/70 px-2 py-1 text-right text-[10px] leading-snug text-[#f1e6cf]/70 md:absolute md:bottom-2 md:right-3 md:mt-0 md:max-w-[46%]">
        Sirius A and its companion, Sirius B. Hubble Space Telescope. Credit: NASA, ESA, H. Bond (STScI) and M. Barstow (University of Leicester). Cropped.
      </p>
    </Page>
  )
}
function SrDebate() {
  return (
    <Page>
      <Stars o={0.4} />
      <div className="mx-auto grid max-w-7xl items-start gap-8 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-14">
        <Cycles />
        <div>
          <H className="text-[clamp(1.9rem,3.8vw,3.4rem)]">A famous claim, and who gets believed</H>
          <p className="mt-4 max-w-xl font-serif text-lg leading-relaxed text-[#f1e6cf]/90 md:text-xl">
            Sirius has a faint companion, Sirius B, a white dwarf that cannot be seen with the naked eye. Here is the range of what people say about the Dogon and that star.
          </p>
          <ol className="mt-5 space-y-3 text-sm leading-relaxed md:columns-2 md:gap-8 md:text-[15px]">
            {POSITIONS.map((x, n) => (
              <li key={x.slice(0, 24)} className="break-inside-avoid rounded-xl border border-[#d9a441]/30 bg-[#0b0a10]/85 p-4">
                <span className="font-serif text-2xl text-[#f0b24c]">{n + 1}</span>
                <span className="mt-1 block">{x}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 font-serif text-lg italic">A myth can carry meaning that a measurement cannot. What do you think this one is doing for the people who keep it?</p>
          <p className="mt-4 text-[11px] text-[#f1e6cf]/50">Star art: AI-assisted art by SoveU, made with Midjourney. Illustration of Sirius and its companion, not a telescope image.</p>
        </div>
      </div>
    </Page>
  )
}

/* ---------------- people ---------------- */
const SLUG = { 'Jedidah Isler': 'jedidah-isler', 'Chanda Prescod-Weinstein': 'chanda-prescod-weinstein', 'Aomawa Shields': 'aomawa-shields-c', 'Beth Brown': 'beth-brown' }
function Portrait({ p }) {
  const [ok, setOk] = useState(true)
  return ok ? (
    <img
      src={`${PEOPLE_BASE}${SLUG[p.name]}.webp`}
      alt={`Portrait of ${p.name}.`}
      onError={() => setOk(false)}
      draggable={false}
      className="block h-full w-full select-none object-cover"
      style={{ objectPosition: p.name === 'Aomawa Shields' ? '0% 50%' : '50% 20%' }}
    />
  ) : (
    <img src={`${BASE}${p.img}`} alt={p.alt} draggable={false} className="block h-full w-full select-none object-cover" />
  )
}
const ART_NAMES = { 'Jedidah Isler': 'A blazar jet', 'Chanda Prescod-Weinstein': 'The cosmic web', 'Aomawa Shields': 'An eyeball planet', 'Beth Brown': 'An X-ray galaxy' }
/* The line that ties each scientist to her picture (copy awaiting Hero's approval, 2026-12-17). */
const ART_LINES = {
  'Jedidah Isler': 'The art beside her pictures a blazar: a black hole at the heart of a galaxy, firing a jet of light and particles almost straight toward us.',
  'Chanda Prescod-Weinstein': 'The art beside her pictures the cosmic web: the glowing threads of dark matter that galaxies are thought to gather along.',
  'Aomawa Shields':
    'The art beside her pictures an eyeball planet: a world that keeps one side facing its star, so half is in light and half in dark. Planets around small, cool stars can be like this.',
  'Beth Brown': 'The art beside her pictures an elliptical galaxy glowing in X-ray colors, the kind of galaxy she studied.',
}
/* Two scientists a page: her photo, the art for her work, and her story side by side. */
function PeoPage({ names, part }) {
  const list = PEOPLE.filter((p) => names.includes(p.name))
  return (
    <Page className="md:!py-6">
      <Stars o={0.35} />
      <div className="mx-auto flex h-full max-w-[1500px] flex-col">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <H className="text-[clamp(2rem,4.2vw,4rem)]">
            Keeping the record <Gold>today</Gold>
          </H>
          <p className="max-w-xs text-sm text-[#f1e6cf]/80">{part} of 2. Open a link to hear directly from the scientist.</p>
        </div>
        <div className="mt-4 grid min-h-0 flex-1 gap-4 md:grid-rows-2">
          {list.map((p) => (
            <article key={p.name} className="grid min-h-0 overflow-hidden rounded-2xl border border-[#d9a441]/35 bg-[#0b0a10]/88 md:grid-cols-[minmax(0,22%)_minmax(0,26%)_1fr]">
              <div className="grid grid-cols-2 md:contents">
                <div className="aspect-[4/5] min-h-0 md:aspect-auto">
                  <Portrait p={p} />
                </div>
                <figure className="relative aspect-[4/5] min-h-0 md:aspect-auto">
                  <img src={`${BASE}${p.img}`} alt={p.alt} draggable={false} className="block h-full w-full select-none object-cover" />
                  <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent p-2.5 pt-8 text-xs text-[#f1e6cf]">{ART_NAMES[p.name]}, art by SoveU</figcaption>
                </figure>
              </div>
              <div className="min-h-0 overflow-y-auto p-4 md:p-5" data-noswipe style={{ touchAction: 'pan-y' }}>
                <p className="text-xs text-[#e7b95a]">{p.tag}</p>
                <h3 className="font-serif text-2xl leading-tight md:text-3xl">{p.name}</h3>
                <p className="mt-2 text-[14px] leading-snug text-[#f1e6cf]/90 md:text-[15px]">{p.text}</p>
                <p className="mt-2 font-serif text-[15px] italic leading-snug text-[#f0c870] md:text-base">{ART_LINES[p.name]}</p>
                <a href={p.href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-[13px] underline decoration-[#e7b95a] underline-offset-4">
                  {p.link}
                </a>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-2 text-[11px] text-[#f1e6cf]/50">
          {part === 1
            ? 'Photos: Jedidah Isler, NASA/Joel Kowsky. Chanda Prescod-Weinstein, Library of Congress. All public domain.'
            : 'Photos: Aomawa Shields, NASA. Beth Brown, NASA/Jay S. Friedlander. All public domain.'}{' '}
          Art by SoveU, made with Midjourney. Illustrations, not telescope images.
        </p>
      </div>
    </Page>
  )
}
const PeoOne = () => <PeoPage part={1} names={['Jedidah Isler', 'Chanda Prescod-Weinstein']} />
const PeoTwo = () => <PeoPage part={2} names={['Aomawa Shields', 'Beth Brown']} />
function PeoCount({ onDone }) {
  return (
    <Page>
      <Stars o={0.4} />
      <div className="mx-auto flex min-h-full max-w-4xl flex-col justify-center">
        <CountCard />
        <p className="mx-auto mt-12 max-w-3xl text-center font-serif text-3xl font-semibold leading-snug md:text-5xl" style={{ textShadow: '0 0 28px rgba(240,170,70,0.35)' }}>
          <Link to="/classroom/ancient-astrologers-almanac" className="underline decoration-[#e7b95a]/60 underline-offset-8 hover:decoration-[#e7b95a]">
            Carry on tradition by keeping your own record of the sky
          </Link>
        </p>
        <button
          type="button"
          onClick={onDone}
          className="mx-auto mt-8 inline-flex min-h-[48px] items-center rounded-full border border-[#f0b24c] px-7 text-sm font-semibold text-[#f0b24c] hover:bg-[#f0b24c] hover:text-[#120d04]"
        >
          Back to the gallery
        </button>
      </div>
    </Page>
  )
}

/* ---------------- the deck ---------------- */
const STATION_ORDER = ['intro', 'banneker', 'dendera', 'timbuktu', 'ghana', 'sirius', 'people']
const NAMES = {
  intro: 'Begin here',
  banneker: 'Banneker, 1792',
  dendera: 'Dendera',
  timbuktu: 'Timbuktu, 1733',
  ghana: 'Ghana',
  sirius: 'Sirius',
  people: 'People today',
  gate: 'Free Origins account',
}

function Gate({ onDone }) {
  return (
    <Page>
      <Stars o={0.5} />
      <div className="mx-auto flex min-h-full max-w-3xl flex-col items-center justify-center text-center">
        <H className="text-[clamp(2.2rem,6vw,4.6rem)]">
          The rest of the story opens with a <Gold>free Origins account</Gold>
        </H>
        <p className="mt-6 max-w-xl font-serif text-lg leading-relaxed text-[#f6ecd6] md:text-2xl">Six stops, real objects, and the people keeping the record today. Origins costs nothing.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-3" data-noswipe>
          <Link to="/signup" className="inline-flex min-h-[44px] items-center rounded-full bg-[#e9bd6a] px-6 text-sm font-semibold text-[#1a1208]">
            Create a free account
          </Link>
          <Link to="/login" className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-6 text-sm">
            Sign in
          </Link>
          <button type="button" onClick={onDone} className="inline-flex min-h-[44px] items-center px-4 text-sm underline underline-offset-4">
            Back to the gallery
          </button>
        </div>
      </div>
    </Page>
  )
}

function build(mode) {
  const S = {
    intro: [{ key: 'intro', C: Intro }],
    banneker: [
      { key: 'ban-open', C: BanOpen },
      { key: 'ban-book', C: BanBook },
      { key: 't-banneker', kind: 'transition', text: T.ban },
    ],
    dendera: [
      { key: 'den', C: DenderaStage },
      { key: 't-dendera', kind: 'transition', text: T.den },
    ],
    timbuktu: [
      { key: 'tk-open', C: TkOpen },
      { key: 'tk-docs', C: TkDocs },
      { key: 'tk-wheel', C: TkWheel },
    ],
    ghana: [
      { key: 'gh-open', C: GhOpen, bare: true },
      { key: 'gh-why', C: GhWhy },
    ],
    sirius: [
      { key: 'sr-story', C: SrStory },
      { key: 'sr-debate', C: SrDebate },
    ],
    people: [
      { key: 'peo-1', C: PeoOne },
      { key: 'peo-2', C: PeoTwo },
      { key: 'peo-count', C: PeoCount },
    ],
  }
  // Banneker's and Dendera's transitions sit after their stops (2026-12-17); the others lead into theirs.
  const TR = { ghana: T.now, sirius: T.sir, people: T.peo }
  if (mode === 'preview') {
    return [
      { key: 'intro', C: Intro, kind: 'slide', station: 'intro' },
      { key: 'ban-open', C: BanOpen, kind: 'slide', station: 'banneker' },
      { key: 'gate', C: Gate, kind: 'slide', station: 'gate' },
    ]
  }
  const out = []
  STATION_ORDER.forEach((id) => {
    if (TR[id]) out.push({ key: `t-${id}`, kind: 'transition', text: TR[id], station: id })
    S[id].forEach((x) => out.push({ kind: 'slide', ...x, station: id }))
  })
  return out
}

/* One slideshow. It always holds the whole story, and the arrows (keys, swipe or the buttons)
 * move through it. A frame in the gallery opens it at that stop; "Back to the gallery" is always there.
 * Slides change with a soft fade through black. */
export default function SkyDeck({ mode = 'story', station = 'intro', onClose, standalone = false }) {
  const slides = useMemo(() => build(mode), [mode])
  const startAt = useMemo(
    () =>
      Math.max(
        0,
        slides.findIndex((x) => x.kind === 'slide' && (x.key === station || x.station === station))
      ),
    [slides, station]
  )
  const [i, setI] = useState(startAt)
  const [shown, setShown] = useState(startAt)
  const [dim, setDim] = useState(false)
  const root = useRef(null)
  const cur = slides[i]
  const last = i === slides.length - 1
  const goto = useCallback((n) => setI(Math.min(slides.length - 1, Math.max(0, n))), [slides.length])
  const next = useCallback(() => goto(i + 1), [goto, i])
  const prev = useCallback(() => goto(i - 1), [goto, i])
  const jump = (id) => {
    let n = slides.findIndex((x) => x.station === id && x.kind === 'slide')
    if (n < 0 && mode === 'preview') n = slides.length - 1
    if (n >= 0) goto(n)
  }
  const close = () => onClose?.()

  /* fade to black, swap the slide, fade back in */
  useEffect(() => {
    if (i === shown) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      setShown(i)
      return
    }
    setDim(true)
    const t = window.setTimeout(() => {
      setShown(i)
      setDim(false)
    }, 380)
    return () => window.clearTimeout(t)
  }, [i, shown])

  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    root.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [])

  /* Swipe or drag from left to right to go forward. */
  const gesture = useRef(null)
  const onDown = (e) => {
    if (e.target.closest?.('[data-noswipe],input,button,a,textarea,select,[role=presentation],[role=slider]')) return
    gesture.current = { x: e.clientX, y: e.clientY, done: false }
  }
  const onMove = (e) => {
    const g = gesture.current
    if (!g || g.done) return
    const dx = e.clientX - g.x
    const dy = e.clientY - g.y
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      g.done = true
      if (dx > 0) next()
      else prev()
    }
  }
  const onUp = () => {
    gesture.current = null
  }
  const onKey = (e) => {
    if (e.target.closest?.('input,textarea,select')) return
    if (e.key === 'ArrowRight') {
      e.preventDefault()
      next()
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault()
      prev()
    } else if (e.key === 'Escape') close()
  }

  const keyRef = useRef(onKey)
  keyRef.current = onKey
  useEffect(() => {
    const h = (e) => keyRef.current(e)
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const pct = ((i + 1) / slides.length) * 100
  const sh = slides[shown]
  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="The Melanated Cosmos"
      className="fixed inset-0 z-[80] bg-[#03040a] outline-none"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div className="absolute inset-x-0 top-0 bottom-[64px] overflow-hidden bg-[#03040a]">
        <div className="h-full w-full" style={{ opacity: dim ? 0 : 1, transition: 'opacity .38s ease' }}>
          {sh.kind === 'transition' ? <Transition key={sh.key} text={sh.text} /> : <sh.C key={sh.key} onNext={next} onDone={close} jump={jump} mode={mode} />}
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-0 z-10 flex h-[64px] items-center gap-3 border-t border-[#f0b24c]/25 bg-[#07080f]/95 px-3 text-[#f1e6cf] md:px-6">
        <button type="button" onClick={close} className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-[#c9a24b]/55 px-4 text-sm hover:bg-white/5">
          {standalone ? 'Back' : 'Back to the gallery'}
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-center text-xs text-[#e7b95a] md:text-sm">{`${NAMES[cur.station]} · ${i + 1} of ${slides.length}`}</p>
          <div className="mx-auto mt-1.5 h-1 w-full max-w-md overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-[#f0b24c] transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <button
          type="button"
          onClick={prev}
          disabled={i === 0}
          aria-label="Previous slide"
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#c9a24b]/55 text-lg disabled:opacity-30"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={next}
          disabled={last}
          aria-label="Next slide"
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#c9a24b]/55 text-lg disabled:opacity-30"
        >
          ›
        </button>
      </div>
    </div>
  )
}
