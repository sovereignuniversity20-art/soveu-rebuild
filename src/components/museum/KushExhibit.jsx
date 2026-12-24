import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { ART, ERAS, ERASURES, GIFTS, IMAGES, LESSONS } from '../../lib/kushData'

/* Kush exhibit as a deck, built on the Cosmos rules: one idea per screen, giant type, cut-out objects with the words
 * shaped around them, a different layout each chapter, one small gesture per stop. DRAFT: all copy awaits Hero's approval. */

const GOLD = '#f0b24c'
const EMBER = '#e8892f'
const INK = '#120b07'
const SAND = '#f1e3c6'
const serif = 'font-serif font-semibold leading-[1.02] tracking-tight'
const impact = 'font-[family-name:var(--font-impact)]'
const era = (id) => ERAS.find((e) => e.id === id)

/* pointer parallax for cut-outs: desktop follows the mouse, everything else just rises in */
function useDrift(depth = 14) {
  const reduce = useReducedMotion()
  const x = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  const y = useSpring(useMotionValue(0), { stiffness: 60, damping: 18 })
  useEffect(() => {
    if (reduce) return
    const h = (e) => {
      x.set(-(e.clientX / window.innerWidth - 0.5) * depth * 2)
      y.set(-(e.clientY / window.innerHeight - 0.5) * depth)
    }
    window.addEventListener('pointermove', h)
    return () => window.removeEventListener('pointermove', h)
  }, [depth, reduce, x, y])
  return { x, y }
}

function Cut({ src, alt, className = '', depth = 14, from = 60, delay = 0.15, style }) {
  const reduce = useReducedMotion()
  const d = useDrift(depth)
  return (
    <motion.img
      src={src}
      alt={alt}
      draggable={false}
      initial={reduce ? false : { opacity: 0, y: from, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 1.1, delay, ease: [0.2, 0.7, 0.2, 1] }}
      className={`pointer-events-none select-none drop-shadow-[0_28px_40px_rgba(0,0,0,.55)] ${className}`}
      style={{ x: d.x, translateY: d.y, ...style }}
    />
  )
}

function Credit({ img, className = '' }) {
  return (
    <p className={`text-[11px] leading-snug text-[#f1e3c6]/60 ${className}`}>
      <a href={img.url} target="_blank" rel="noreferrer" className="underline decoration-[#f0b24c]/50 underline-offset-2">
        Photo: {img.credit}
      </a>
      {img.license ? (
        <>
          ,{' '}
          <a href={img.licenseUrl} target="_blank" rel="noreferrer" className="underline decoration-[#f0b24c]/50 underline-offset-2">
            {img.license}
          </a>
        </>
      ) : null}
    </p>
  )
}

const Ghost = ({ children, className = '' }) => (
  <span aria-hidden="true" className={`${impact} pointer-events-none absolute select-none leading-none ${className}`} style={{ WebkitTextStroke: '2px rgba(240,178,76,.28)', color: 'transparent' }}>
    {children}
  </span>
)

const H = ({ children, className = '' }) => <h2 className={`${serif} text-[clamp(2.4rem,7.2vw,6.4rem)] ${className}`}>{children}</h2>
const Gold = ({ children }) => <span style={{ color: GOLD }}>{children}</span>

/* serif lede with a gold drop cap */
function Lede({ text, className = '' }) {
  return (
    <p className={`font-serif text-[clamp(1.1rem,1.9vw,1.55rem)] leading-[1.5] text-[#f1e3c6] ${className}`}>
      <span className={`float-left mr-1.5 mt-1 text-[4.2rem] leading-[.8] ${serif}`} style={{ color: GOLD }}>
        {text[0]}
      </span>
      {text.slice(1)}
    </p>
  )
}

function Pull({ children, who }) {
  return (
    <blockquote className="border-l-4 pl-5 md:pl-7" style={{ borderColor: GOLD }}>
      <p className="font-serif text-[clamp(1.35rem,3vw,2.5rem)] italic leading-[1.2] text-[#f1e3c6]">{children}</p>
      {who ? <footer className="mt-3 text-xs text-[#f1e3c6]/60">{who}</footer> : null}
    </blockquote>
  )
}

/* The one gesture on every era: who told this part of the story? */
function Voice({ text }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="mt-6">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex min-h-[44px] items-center rounded-full border px-5 text-sm text-[#f1e3c6] hover:bg-white/5"
        style={{ borderColor: `${GOLD}88` }}
      >
        {open ? 'Hide' : 'Who told this story?'}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-3 max-w-xl overflow-hidden font-serif text-lg italic leading-snug"
            style={{ color: GOLD }}
          >
            {text}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

const Page = ({ children, className = '' }) => (
  <div className={`relative h-full w-full overflow-y-auto overflow-x-hidden ${className}`} style={{ background: INK }}>
    {children}
  </div>
)

/* ---------- slides ---------- */

function Open({ onNext }) {
  return (
    <Page>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(120% 80% at 70% 0%, #1d3f66 0%, #2b2a3c 38%, #4a2a17 72%, #120b07 100%)' }} />
      <Ghost className="-left-[4vw] top-[2vh] text-[34vw]">KUSH</Ghost>
      <Cut src="/media/kush/cut/meroe.webp" alt={IMAGES.meroe.alt} className="absolute bottom-0 right-[-8vw] w-[118vw] max-w-none md:right-[-2vw] md:w-[66vw]" from={90} depth={18} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#120b07]/85 via-[#120b07]/25 to-transparent md:from-[#120b07]/70" />
      <div className="relative z-10 flex h-full min-h-[560px] flex-col justify-start px-6 pt-[9vh] md:px-14 md:pt-[11vh]">
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }} className={`${serif} max-w-[13ch] text-[clamp(2.4rem,7vw,6.2rem)]`}>
          Kush ruled Egypt, raised more <Gold>pyramids</Gold> than Egypt, and wrote in its own script.
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 1 }} className="mt-6 max-w-md text-base text-[#f1e3c6]/85 md:text-lg">
          Nubia and Kush, along the Nile in what is now Sudan and southern Egypt. About four thousand years, six chapters.
        </motion.p>
        <button type="button" onClick={onNext} className="mt-7 inline-flex min-h-[48px] w-fit items-center rounded-full px-7 text-base font-semibold text-[#120b07]" style={{ background: GOLD }}>
          Begin the river
        </button>
        <Credit img={IMAGES.meroe} className="absolute bottom-3 left-6 md:left-14" />
      </div>
    </Page>
  )
}

/* route grid: tiles in alternating heights, tap to jump */
function Route({ jump }) {
  return (
    <Page>
      <div className="px-5 pb-8 pt-8 md:px-12 md:pt-12">
        <H className="max-w-[18ch]">
          Follow the <Gold>river</Gold> south, and forward in time.
        </H>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-6">
          {ERAS.map((e, i) => (
            <button key={e.id} type="button" onClick={() => jump(e.id)} className={`group text-left ${i % 2 ? 'translate-y-6 md:translate-y-12' : ''}`}>
              <span className={`${impact} block text-[clamp(2.4rem,6vw,4.6rem)] leading-none`} style={{ WebkitTextStroke: `1.5px ${GOLD}`, color: 'transparent' }}>
                {e.years.match(/\d{3,4}/)?.[0]}
              </span>
              <span className="mt-2 block font-serif text-lg font-semibold leading-tight text-[#f1e3c6] group-hover:text-[#f0b24c] md:text-xl">{e.title.split(':')[0]}</span>
              <span className="mt-1 block text-xs text-[#f1e3c6]/60">{e.years}</span>
            </button>
          ))}
        </div>
      </div>
    </Page>
  )
}

function Kerma() {
  const e = era('kerma')
  const mask = 'linear-gradient(to bottom, transparent 0, #000 22%, #000 70%, transparent 100%)'
  return (
    <Page>
      <Ghost className="right-[-2vw] top-[1vh] text-[30vw]">2450</Ghost>
      <motion.img
        src={IMAGES.kerma.src}
        alt={IMAGES.kerma.alt}
        initial={{ opacity: 0, scale: 1.08 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.8 }}
        className="pointer-events-none absolute inset-x-0 top-0 h-[58%] w-full object-cover md:h-[70%]"
        style={{ WebkitMaskImage: mask, maskImage: mask, objectPosition: '50% 40%' }}
      />
      <div className="relative z-10 flex min-h-full flex-col justify-end px-6 pb-10 pt-[46vh] md:px-14 md:pt-[52vh]">
        <p className="mb-2 text-sm text-[#f1e3c6]/70">{e.years}</p>
        <H className="max-w-[16ch]">
          A great kingdom in the <Gold>south</Gold>
        </H>
        <div className="mt-5 grid gap-6 md:grid-cols-[1.2fr_1fr]">
          <Lede text={e.power} />
          <div className="space-y-3 text-[15px] leading-relaxed text-[#f1e3c6]/85">
            {e.events.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <Voice text={e.record} />
          </div>
        </div>
        <Credit img={IMAGES.kerma} className="mt-4" />
      </div>
    </Page>
  )
}

function Empire() {
  const e = era('empire')
  return (
    <Page>
      <Ghost className="-left-[3vw] bottom-[-2vh] text-[36vw]">1550</Ghost>
      <div className="relative z-10 grid min-h-full gap-8 px-6 py-10 md:grid-cols-[1.4fr_1fr] md:items-center md:px-14">
        <div>
          <p className="mb-2 text-sm text-[#f1e3c6]/70">{e.years}</p>
          <H>
            Egypt pushed its border <Gold>south</Gold>.
          </H>
          <Lede className="mt-6 max-w-xl" text={e.power} />
        </div>
        <div className="space-y-7 md:translate-y-8">
          <Pull who="Egyptian royal texts, about Kush">{e.record.split('.')[0]}.</Pull>
          <div className="space-y-2 text-[15px] text-[#f1e3c6]/85">
            {e.events.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </div>
    </Page>
  )
}

/* Jebel Barkal cut-out: the words wrap its outline (CSS shape-outside, from the picture's own transparency) */
function Napata() {
  const e = era('napata')
  return (
    <Page>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#1b2d4a 0%,#3a2a2a 35%,#1a0f09 80%)' }} />
      <Ghost className="left-[-1vw] top-[44%] text-[24vw]">NAPATA</Ghost>
      <div className="relative z-10 min-h-full px-6 py-8 md:px-14 md:py-10">
        <p className="mb-2 text-sm text-[#f1e3c6]/70">{e.years}</p>
        <H>
          Jebel Barkal, the <Gold>sacred mountain</Gold>
        </H>
        <img
          src="/media/kush/cut/barkal.webp"
          alt={IMAGES.barkal.alt}
          draggable={false}
          className="pointer-events-none float-right -mr-6 mb-3 ml-3 h-auto w-[62%] max-w-[560px] select-none drop-shadow-[0_24px_40px_rgba(0,0,0,.6)] md:-mr-14 md:ml-8 md:w-[46%]"
          style={{ shapeOutside: 'url(/media/kush/cut/barkal.webp)', shapeImageThreshold: 0.3, shapeMargin: '18px' }}
        />
        <Lede className="mt-5" text={e.place} />
        <p className="mt-4 text-[15px] leading-relaxed text-[#f1e3c6]/85">{e.power}</p>
        <Voice text={e.record} />
        <Credit img={IMAGES.barkal} className="clear-both pt-4" />
      </div>
    </Page>
  )
}

function Dynasty() {
  const e = era('napata')
  const [k, setK] = useState('Taharqa')
  const OPTS = [
    ['Taharqa', 'Statue of Taharqa'],
    ['Kings', 'Statues of Napatan kings'],
  ]
  const mask = 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 40%, transparent 100%)'
  return (
    <Page>
      <Ghost className="right-[-1vw] top-0 text-[26vw]">25</Ghost>
      <div className="relative z-10 flex min-h-full flex-col px-6 py-8 md:px-14 md:py-10">
        <H className="max-w-[14ch]">
          The 25th <Gold>Dynasty</Gold>
        </H>
        <div className="mt-4 flex flex-wrap gap-2">
          {OPTS.map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setK(id)}
              className={`min-h-[44px] rounded-full border px-4 font-serif text-lg ${k === id ? 'text-[#120b07]' : 'text-[#f1e3c6]'}`}
              style={{ borderColor: GOLD, background: k === id ? GOLD : 'transparent' }}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="mt-3 max-w-md text-sm text-[#f1e3c6]/70">{IMAGES[k === 'Taharqa' ? 'taharqa' : 'kings'].cap}</p>
        <div className="mt-4 grid flex-1 items-end gap-6 md:grid-cols-[1fr_1.1fr]">
          <div className="space-y-3 pb-4 text-[15px] leading-relaxed text-[#f1e3c6]/85">
            {e.events.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.img
                key={k === 'Taharqa' ? 'tah' : 'kings'}
                src={k === 'Taharqa' ? IMAGES.taharqa.src : '/media/kush/cut/kings.webp'}
                alt={k === 'Taharqa' ? IMAGES.taharqa.alt : IMAGES.kings.alt}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5 }}
                draggable={false}
                className="mx-auto max-h-[44vh] w-auto max-w-full select-none object-contain md:max-h-[58vh]"
                style={k === 'Taharqa' ? { WebkitMaskImage: mask, maskImage: mask } : { filter: 'drop-shadow(0 24px 30px rgba(0,0,0,.6))' }}
              />
            </AnimatePresence>
            <Credit img={k === 'Taharqa' ? IMAGES.taharqa : IMAGES.kings} className="mt-1 text-center" />
          </div>
        </div>
      </div>
    </Page>
  )
}

function Meroe() {
  const e = era('meroe')
  return (
    <Page>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#0f2a4a 0%,#1d3f66 38%,#6a3a1c 78%,#120b07 100%)' }} />
      <Ghost className="left-[-2vw] top-[4vh] text-[30vw]">MEROË</Ghost>
      <Cut
        src="/media/kush/cut/meroe.webp"
        alt={IMAGES.meroe.alt}
        className="absolute bottom-[-6vh] left-1/2 w-[130vw] max-w-none -translate-x-1/2 md:left-auto md:right-[-4vw] md:w-[58vw] md:translate-x-0"
        depth={22}
        from={80}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-[#120b07]/70 md:bg-gradient-to-r md:from-[#120b07]/75 md:via-transparent md:to-transparent" />
      <div className="relative z-10 min-h-full px-6 py-8 md:max-w-[48%] md:px-14 md:py-10">
        <p className="mb-2 text-sm text-[#f1e3c6]/70">{e.years}</p>
        <H>
          A kingdom on its <Gold>own terms</Gold>
        </H>
        <Lede className="mt-5" text={e.power} />
        <ul className="mt-5 space-y-3 text-[15px] leading-relaxed text-[#f1e3c6]/90">
          {e.events.slice(2, 5).map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <Voice text={e.record} />
        <Credit img={IMAGES.meroe} className="pt-6" />
      </div>
    </Page>
  )
}

/* the range of what scholars say, where evidence is disputed */
const DEBATES = [
  {
    q: 'When did Piye take Egypt?',
    a: ['About 744 BCE, in the account used here.', 'Other sources put the conquest later in the 700s BCE.', 'The 25th Dynasty is given as 75 to 100 years, depending on the source.'],
  },
  {
    q: 'Did iron-working spread from Meroë to all of Africa?',
    a: [
      'An older idea said yes, and Meroë was nicknamed the Birmingham of Africa in 1911.',
      'Researchers have questioned it, and African iron-working has several centers.',
      'Radiocarbon dates do show iron production at Meroë for over 1,000 years.',
    ],
  },
  { q: 'Why did Kush end, about 350 CE?', a: ['Pressure from Aksum to the east.', 'Pressure from the Noba people and others.', 'Historians do not agree on the exact cause.'] },
]
function Debate() {
  const [i, setI] = useState(0)
  const d = DEBATES[i]
  return (
    <Page>
      <Ghost className="right-[-3vw] bottom-[-3vh] text-[40vw]">?</Ghost>
      <div className="relative z-10 flex min-h-full flex-col justify-center px-6 py-10 md:px-14">
        <p className="text-sm text-[#f1e3c6]/70">Where scholars disagree</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {DEBATES.map((x, n) => (
            <button
              key={x.q}
              type="button"
              onClick={() => setI(n)}
              className="min-h-[44px] rounded-full border px-4 text-sm"
              style={{ borderColor: GOLD, background: n === i ? GOLD : 'transparent', color: n === i ? INK : SAND }}
            >
              Question {n + 1}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={i} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
            <H className="mt-5 max-w-[18ch]">{d.q}</H>
            <div className="mt-6 grid gap-3 md:grid-cols-3">
              {d.a.map((t, n) => (
                <p
                  key={t}
                  className={`rounded-[28px_10px_28px_10px] border p-5 font-serif text-lg leading-snug ${n === 1 ? 'md:translate-y-5' : ''}`}
                  style={{ borderColor: `${GOLD}66`, background: 'rgba(240,178,76,.06)' }}
                >
                  {t}
                </p>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </Page>
  )
}

function After() {
  const e = era('after')
  return (
    <Page>
      <Ghost className="left-[-2vw] top-[3vh] text-[28vw]">350</Ghost>
      <div className="relative z-10 grid min-h-full gap-8 px-6 py-10 md:grid-cols-[1fr_1.3fr] md:items-end md:px-14">
        <div className="md:pb-10">
          <p className="mb-2 text-sm text-[#f1e3c6]/70">{e.years}</p>
          <H>
            Three <Gold>kingdoms</Gold> take its place.
          </H>
          <Lede className="mt-6" text={e.place} />
        </div>
        <div className="space-y-5 md:translate-y-[-1rem]">
          {['Nobatia', 'Makuria', 'Alodia'].map((n, i) => (
            <p key={n} className={`${serif} text-[clamp(2.2rem,6vw,4.4rem)]`} style={{ marginLeft: `${i * 7}%`, color: i === 1 ? GOLD : SAND }}>
              {n}
            </p>
          ))}
          <div className="space-y-2 text-[15px] leading-relaxed text-[#f1e3c6]/85">
            {e.events.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <Voice text={e.record} />
        </div>
      </div>
    </Page>
  )
}

function Modern() {
  const e = era('modern')
  return (
    <Page>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#120b07 0%,#0e2438 55%,#143a5c 100%)' }} />
      <Ghost className="right-[-2vw] top-[2vh] text-[28vw]">1960</Ghost>
      <div className="relative z-10 min-h-full px-6 py-9 md:px-14 md:py-12">
        <p className="mb-2 text-sm text-[#f1e3c6]/70">{e.years}</p>
        <H className="max-w-[16ch]">
          The monuments were saved. The villages went <Gold>under</Gold>.
        </H>
        <div className="mt-6 grid gap-8 md:grid-cols-[1.2fr_1fr]">
          <div className="space-y-4">
            <Lede text={e.place} />
            <Pull>{e.record.split('. ').slice(0, 2).join('. ')}.</Pull>
          </div>
          <div className="space-y-3 text-[15px] leading-relaxed text-[#f1e3c6]/85">
            {e.events.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
        </div>
      </div>
    </Page>
  )
}

/* objects, jewelry and tomb art: a swipe gallery; each picture shows once its file exists */
function ArtCard({ a }) {
  const [ok, setOk] = useState(false)
  return (
    <article className="w-[78vw] max-w-[360px] shrink-0 snap-center md:w-[320px]">
      <div className="relative flex h-[34vh] items-end justify-center md:h-[40vh]">
        <img
          src={`/media/kush/art/${a.file}`}
          alt={a.t}
          onLoad={() => setOk(true)}
          onError={() => setOk(false)}
          className={`max-h-full max-w-full object-contain drop-shadow-[0_20px_26px_rgba(0,0,0,.6)] ${ok ? '' : 'hidden'}`}
        />
        {!ok && (
          <span
            className={`${impact} absolute inset-0 flex items-center justify-center text-center text-4xl uppercase leading-none`}
            style={{ WebkitTextStroke: `1px ${GOLD}66`, color: 'transparent' }}
          >
            {a.kind}
          </span>
        )}
      </div>
      <h3 className="mt-3 font-serif text-xl font-semibold leading-tight">{a.t}</h3>
      <p className="text-sm text-[#f0b24c]">{a.when}</p>
      <p className="mt-1 text-xs text-[#f1e3c6]/70">{a.where}</p>
      <p className="mt-1 text-[11px] text-[#f1e3c6]/55">{a.license}</p>
      <a href={a.url} target="_blank" rel="noreferrer" className="mt-2 inline-flex min-h-[44px] items-center text-sm underline decoration-[#f0b24c]/60 underline-offset-4">
        See the real object
      </a>
    </article>
  )
}
function Art() {
  return (
    <Page>
      <div className="relative z-10 flex min-h-full flex-col justify-center py-8">
        <div className="px-6 md:px-14">
          <H className="max-w-[16ch]">
            What Kush <Gold>made</Gold>
          </H>
          <p className="mt-3 max-w-md text-sm text-[#f1e3c6]/75">Pottery, jewelry and tomb art. Swipe along. Each one links to the museum that holds it.</p>
        </div>
        <div data-noswipe className="mt-6 flex snap-x snap-mandatory gap-6 overflow-x-auto px-6 pb-4 md:px-14">
          {ART.map((a) => (
            <ArtCard key={a.id} a={a} />
          ))}
        </div>
      </div>
    </Page>
  )
}

/* gifts: sized words, tap to hear each one */
function Gifts() {
  const [g, setG] = useState(GIFTS[0])
  const sizes = ['text-[clamp(2.6rem,9vw,7rem)]', 'text-[clamp(2rem,6vw,4.6rem)]', 'text-[clamp(2.2rem,7vw,5.4rem)]']
  return (
    <Page>
      <div className="relative z-10 flex min-h-full flex-col justify-center px-6 py-10 md:px-14">
        <p className="mb-3 text-sm text-[#f1e3c6]/70">What Kush gave the world</p>
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
          {GIFTS.map((x, i) => (
            <button key={x.t} type="button" onClick={() => setG(x)} className={`${serif} ${sizes[i % 3]} min-h-[44px] text-left`} style={{ color: g.t === x.t ? GOLD : 'rgba(241,227,198,.55)' }}>
              {x.t}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.p
            key={g.t}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-7 max-w-xl border-l-4 pl-5 font-serif text-[clamp(1.2rem,2.4vw,1.8rem)] leading-snug"
            style={{ borderColor: GOLD }}
          >
            {g.d}
          </motion.p>
        </AnimatePresence>
      </div>
    </Page>
  )
}

function Erased() {
  const [open, setOpen] = useState(0)
  return (
    <Page>
      <Ghost className="right-[-2vw] top-[-2vh] text-[24vw]">WHO</Ghost>
      <div className="relative z-10 min-h-full px-6 py-9 md:px-14 md:py-12">
        <H className="max-w-[16ch]">
          How the story was <Gold>erased</Gold>
        </H>
        <ul className="mt-6 max-w-3xl divide-y divide-[#f0b24c]/25">
          {ERASURES.map((x, i) => (
            <li key={x.t}>
              <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex min-h-[52px] w-full items-center justify-between gap-4 py-3 text-left">
                <span className={`${serif} text-[clamp(1.3rem,3vw,2.2rem)]`} style={{ color: open === i ? GOLD : SAND }}>
                  {x.t}
                </span>
                <span className="text-xl" style={{ color: GOLD }}>
                  {open === i ? '−' : '+'}
                </span>
              </button>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.p
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden pb-4 text-[15px] leading-relaxed text-[#f1e3c6]/85"
                  >
                    {x.d}
                  </motion.p>
                )}
              </AnimatePresence>
            </li>
          ))}
        </ul>
      </div>
    </Page>
  )
}

function Lessons() {
  return (
    <Page>
      <Ghost className="left-[-2vw] bottom-[-4vh] text-[34vw]">KUSH</Ghost>
      <div className="relative z-10 min-h-full px-6 py-9 md:px-14 md:py-12">
        <H>
          What we <Gold>carry</Gold> from it
        </H>
        <ol className="mt-6 max-w-3xl space-y-4">
          {LESSONS.map((l, i) => (
            <motion.li
              key={l}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 * i, duration: 0.5 }}
              className="font-serif text-[clamp(1.2rem,2.6vw,1.9rem)] leading-snug"
              style={{ marginLeft: `${(i % 3) * 3}%` }}
            >
              {l}
            </motion.li>
          ))}
        </ol>
        <Link to="/arcade" className="mt-8 inline-flex min-h-[48px] items-center rounded-full px-7 text-base font-semibold text-[#120b07]" style={{ background: GOLD }}>
          Play the games
        </Link>
      </div>
    </Page>
  )
}

/* ---------- deck shell ---------- */
const SLIDES = [
  { id: 'open', n: 'Kush', C: Open },
  { id: 'route', n: 'The route', C: Route },
  { id: 'kerma', n: 'Kerma', C: Kerma },
  { id: 'empire', n: 'Under Egyptian rule', C: Empire },
  { id: 'napata', n: 'Napata', C: Napata },
  { id: 'dynasty', n: 'The 25th Dynasty', C: Dynasty },
  { id: 'meroe', n: 'Meroë', C: Meroe },
  { id: 'debate', n: 'Where scholars disagree', C: Debate },
  { id: 'after', n: 'After Meroë', C: After },
  { id: 'modern', n: 'The dam', C: Modern },
  { id: 'art', n: 'What Kush made', C: Art },
  { id: 'gifts', n: 'Gifts', C: Gifts },
  { id: 'erased', n: 'Erasure', C: Erased },
  { id: 'lessons', n: 'Lessons', C: Lessons },
]
const ERA_AT = { kerma: 'kerma', empire: 'empire', napata: 'napata', meroe: 'meroe', after: 'after', modern: 'modern' }

export default function KushExhibit() {
  const navigate = useNavigate()
  const [i, setI] = useState(0)
  const [shown, setShown] = useState(0)
  const [dim, setDim] = useState(false)
  const root = useRef(null)
  const goto = useCallback((n) => setI(Math.min(SLIDES.length - 1, Math.max(0, n))), [])
  const jump = useCallback(
    (id) =>
      goto(
        Math.max(
          0,
          SLIDES.findIndex((s) => s.id === ERA_AT[id])
        )
      ),
    [goto]
  )

  useEffect(() => {
    if (i === shown) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setShown(i)
      return
    }
    setDim(true)
    const t = window.setTimeout(() => {
      setShown(i)
      setDim(false)
    }, 340)
    return () => window.clearTimeout(t)
  }, [i, shown])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    root.current?.focus()
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  const keyRef = useRef(null)
  keyRef.current = (e) => {
    if (e.target.closest?.('input,textarea,select')) return
    if (e.key === 'ArrowRight') goto(i + 1)
    else if (e.key === 'ArrowLeft') goto(i - 1)
    else if (e.key === 'Escape') navigate('/museum')
  }
  useEffect(() => {
    const h = (e) => keyRef.current(e)
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [])

  const g = useRef(null)
  const down = (e) => {
    if (e.target.closest?.('[data-noswipe],button,a,input')) return
    g.current = { x: e.clientX, y: e.clientY, done: false }
  }
  const move = (e) => {
    const s = g.current
    if (!s || s.done) return
    const dx = e.clientX - s.x
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(e.clientY - s.y) * 1.5) {
      s.done = true
      goto(dx > 0 ? i + 1 : i - 1)
    }
  }
  const up = () => (g.current = null)

  const cur = SLIDES[shown]
  const C = cur.C
  const pct = useMemo(() => ((i + 1) / SLIDES.length) * 100, [i])
  return (
    <div
      ref={root}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Nubia and Kush"
      className="fixed inset-0 z-[80] bg-[#120b07] text-[#f1e3c6] outline-none"
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
    >
      <div className="absolute inset-x-0 top-0 bottom-[64px] overflow-hidden">
        <div className="h-full w-full" style={{ opacity: dim ? 0 : 1, transition: 'opacity .34s ease' }}>
          <C key={cur.id} onNext={() => goto(i + 1)} jump={jump} />
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 z-10 flex h-[64px] items-center gap-3 border-t border-[#f0b24c]/25 bg-[#0b0705]/95 px-3 md:px-6">
        <button type="button" onClick={() => navigate('/museum')} className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-[#c9a24b]/55 px-4 text-sm hover:bg-white/5">
          Back
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-center text-xs md:text-sm" style={{ color: GOLD }}>{`${cur.n} · ${i + 1} of ${SLIDES.length}`}</p>
          <div className="mx-auto mt-1.5 h-1 w-full max-w-md overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, background: GOLD }} />
          </div>
        </div>
        <button
          type="button"
          onClick={() => goto(i - 1)}
          disabled={i === 0}
          aria-label="Previous"
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#c9a24b]/55 text-lg disabled:opacity-30"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => goto(i + 1)}
          disabled={i === SLIDES.length - 1}
          aria-label="Next"
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#c9a24b]/55 text-lg disabled:opacity-30"
        >
          ›
        </button>
      </div>
    </div>
  )
}
