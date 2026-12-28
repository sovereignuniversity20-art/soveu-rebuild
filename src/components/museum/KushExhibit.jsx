import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'
import { AFRICA, MAP } from '../../lib/kushMapData'
import { ART, BECAUSE, CATARACTS, ERAS, ERASURES, GIFTS, IMAGES, INTRO, KANDAKES, LESSONS, PLACES, ROUTE } from '../../lib/kushData'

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
        {img.kind || 'Photo'}: {img.credit}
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

/* years, plus the link back to the chapter before (exhibit rule 7) */
const Years = ({ e }) => (
  <div className="mb-3">
    <p className="text-sm text-[#f1e3c6]/70">{e.years}</p>
    {BECAUSE[e.id] ? (
      <p className="mt-1 inline-block max-w-md rounded-full border px-3 py-1 text-[13px] italic text-[#f1e3c6]/85" style={{ borderColor: `${GOLD}55` }}>
        {BECAUSE[e.id]}
      </p>
    ) : null}
  </div>
)

const Page = ({ children, className = '' }) => (
  <div data-page className={`relative h-full w-full overflow-y-auto overflow-x-hidden ${className}`} style={{ background: INK }}>
    {children}
  </div>
)

/* ---------- slides ---------- */

/* where in the world: a zoomed map of the Nile valley with a small Africa map showing the same region. DRAFT caption for Hero's approval. */
function KushMap({ className = '' }) {
  const { W, H, countries, river, places, lakeFrom, lakeTo, labels } = MAP
  const line = (a, b) =>
    river
      .slice(a, b + 1)
      .map((q) => q.join(','))
      .join(' ')
  const nubia = line(0, lakeTo)
  const lake = line(lakeFrom, lakeTo)
  const halo = { paintOrder: 'stroke', stroke: '#0b1522', strokeWidth: 3, strokeLinejoin: 'round' }
  const pin = (name, dx, anchor) => (
    <g key={name}>
      <circle cx={places[name][0]} cy={places[name][1]} r="3.5" fill={GOLD} stroke="#120b07" strokeWidth="1.2" />
      <text x={places[name][0] + dx} y={places[name][1] + 4} textAnchor={anchor} fontSize="12.5" fontWeight="600" fill="#f6ead0" style={halo}>
        {name}
      </text>
    </g>
  )
  const label = (txt, x, y) => (
    <text x={x} y={y} textAnchor="middle" fontSize="12" letterSpacing="3" fill="#f1e3c6" fillOpacity=".5" style={halo}>
      {txt}
    </text>
  )
  return (
    <figure className={`${className} md:rounded-2xl md:bg-[#0a0f18]/75 md:p-3 md:backdrop-blur`}>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label="A map of northeast Africa. A gold band follows the Nile from Aswan in southern Egypt south to Khartoum in Sudan. A small map of all of Africa in the top left shows where this region sits on the continent."
        className="w-full rounded-xl border"
        style={{ borderColor: `${GOLD}55`, background: '#0d1b2c' }}
      >
        {countries.map((c) => (
          <path key={c.n} d={c.d} fill="#3b2d20" stroke="#6b5539" strokeWidth=".7" />
        ))}
        <polyline points={nubia} fill="none" stroke={GOLD} strokeOpacity=".8" strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={line(0, river.length - 1)} fill="none" stroke="#7fb6e6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points={lake} fill="none" stroke="#4f9bde" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        {label('EGYPT', labels.egypt[0], labels.egypt[1])}
        {label('SUDAN', labels.sudan[0], labels.sudan[1])}
        <text x={labels.lake[0]} y={labels.lake[1]} textAnchor="start" fontSize="11" fill="#9ccbf0" style={halo}>
          Lake Nasser
        </text>
        {pin('Aswan', 9, 'start')}
        {pin('Wadi Halfa', -9, 'end')}
        {pin('Kerma', -9, 'end')}
        {pin('Napata', 9, 'start')}
        {pin('Meroë', 9, 'start')}
        {pin('Khartoum', 9, 'start')}
        <g transform="translate(8 8)">
          <rect x="0" y="0" width={AFRICA.W + 8} height={AFRICA.H + 8} rx="8" fill="#0d1b2c" fillOpacity=".92" stroke={`${GOLD}88`} />
          <g transform="translate(4 4)">
            <path d={AFRICA.d} fill="#4a3a28" stroke="#6b5539" strokeWidth=".4" />
            <rect x={AFRICA.box[0]} y={AFRICA.box[1]} width={AFRICA.box[2]} height={AFRICA.box[3]} fill={GOLD} fillOpacity=".35" stroke={GOLD} strokeWidth="1.5" />
          </g>
        </g>
      </svg>
      <figcaption className="mt-2 text-sm text-[#f1e3c6]/80">
        The gold band is Nubia, the Nile valley from Aswan to Khartoum. Blue is Lake Nasser, made by the Aswan High Dam. River route simplified.
      </figcaption>
      <p className="mt-1 text-[11px] text-[#f1e3c6]/55">Map data: Natural Earth, public domain.</p>
    </figure>
  )
}

function Open({ onNext }) {
  return (
    <Page>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(120% 80% at 70% 0%, #1d3f66 0%, #2b2a3c 38%, #4a2a17 72%, #120b07 100%)' }} />
      <Ghost className="-left-[4vw] top-[2vh] text-[34vw]">KUSH</Ghost>
      <Cut src="/media/kush/cut/meroe.webp" alt={IMAGES.meroe.alt} className="absolute bottom-0 right-[-8vw] w-[118vw] max-w-none md:right-[-2vw] md:w-[66vw]" from={90} depth={18} />
      <div className="absolute inset-0 bg-gradient-to-r from-[#120b07]/95 via-[#120b07]/70 to-[#120b07]/10 md:from-[#120b07]/92 md:via-[#120b07]/55" />
      <div className="relative z-10 flex h-full min-h-[560px] flex-col justify-start overflow-y-auto px-6 pt-[6vh] md:w-[56%] md:px-14 md:pt-[8vh]">
        <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }} className={`${serif} max-w-[15ch] text-[clamp(2rem,5.2vw,4.6rem)]`}>
          Kush ruled Egypt, raised more <Gold>pyramids</Gold> than Egypt, and wrote in its own script.
        </motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 1 }} className="mt-4 max-w-md text-[14px] leading-relaxed text-[#f1e3c6]/95 md:text-[15px]">
          {INTRO}
        </motion.p>
        <button type="button" onClick={onNext} className="mt-6 inline-flex min-h-[48px] w-fit items-center rounded-full px-7 text-base font-semibold text-[#120b07]" style={{ background: GOLD }}>
          Begin the river
        </button>
        <KushMap className="mt-6 w-full max-w-[340px] md:hidden" />
        <Credit img={IMAGES.meroe} className="mt-5 pb-4" />
      </div>
      <KushMap className="absolute right-[3vw] top-[6vh] z-10 hidden w-[27vw] max-w-[360px] md:block" />
    </Page>
  )
}

/* A vertical Nile, north at the top. The pins move down the river as each period is opened. */
const rx = (y) => 70 + 20 * Math.sin(y / 36)
function RiverMap({ active }) {
  const nodes = active ? ERAS.find((e) => e.id === active).nodes.map((id) => PLACES.find((p) => p.id === id)) : []
  const ys = nodes.map((n) => n.y)
  const lo = ys.length ? Math.min(...ys) - 8 : 0
  const hi = ys.length ? Math.max(...ys) + 8 : 0
  const pts = (a, b) => {
    const out = []
    for (let y = a; y <= b; y += 4) out.push(`${rx(y).toFixed(1)},${y}`)
    return out.join(' ')
  }
  const lead = nodes[0]
  return (
    <svg viewBox="0 0 150 420" className="h-full w-full" role="img" aria-label="A map of the Nile running north to south, with the places of the chapter lit up">
      <rect x="0" y="0" width="150" height="104" fill="#1c3b2c" opacity=".55" />
      <rect x="0" y="104" width="150" height="316" fill="#4a2a17" opacity=".5" />
      <text x="6" y="14" fontSize="7.5" fill="#f1e3c6" opacity=".8">
        Egypt (Ancient Kemet)
      </text>
      <text x="6" y="116" fontSize="7.5" fill="#f1e3c6" opacity=".8">
        Nubia and Kush
      </text>
      <polyline points={pts(0, 420)} fill="none" stroke="#3f86c4" strokeWidth="6" strokeLinecap="round" opacity=".85" />
      {ys.length > 0 && (
        <motion.polyline
          key={active}
          points={pts(Math.max(0, lo), Math.min(420, hi))}
          fill="none"
          stroke={GOLD}
          strokeWidth="3.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.9 }}
        />
      )}
      {CATARACTS.map((c) => (
        <g key={c.n}>
          <line x1={rx(c.y) - 10} x2={rx(c.y) + 10} y1={c.y} y2={c.y} stroke="#f1e3c6" strokeWidth="1.2" opacity=".55" />
          <text x={rx(c.y) + 12} y={c.y + 3} fontSize="6" fill="#f1e3c6" opacity=".55">{`Cataract ${c.n}`}</text>
        </g>
      ))}
      {PLACES.map((p, i) => {
        const on = nodes.some((n) => n.id === p.id)
        const left = i % 2 === 0
        return (
          <g key={p.id}>
            <circle cx={rx(p.y)} cy={p.y} r={on ? 5 : 3} fill={on ? GOLD : '#f1e3c6'} opacity={on ? 1 : 0.6} />
            {on && (
              <motion.circle cx={rx(p.y)} cy={p.y} r="5" fill="none" stroke={GOLD} strokeWidth="1.5" animate={{ r: [5, 13], opacity: [0.9, 0] }} transition={{ duration: 1.6, repeat: Infinity }} />
            )}
            <text
              x={left ? rx(p.y) - 9 : rx(p.y) + 9}
              y={p.y + 3}
              textAnchor={left ? 'end' : 'start'}
              fontSize={on ? 8.5 : 7}
              fontWeight={on ? 700 : 400}
              fill={on ? GOLD : '#f1e3c6'}
              opacity={on ? 1 : 0.8}
            >
              {p.name}
            </text>
          </g>
        )
      })}
      {lead && (
        <motion.g animate={{ x: rx(lead.y), y: lead.y }} initial={false} transition={{ type: 'spring', stiffness: 70, damping: 16 }}>
          <path d="M-9 -3 L9 -3 L6 4 L-6 4 Z" fill="#f1e3c6" stroke="#120b07" strokeWidth="1" />
          <path d="M0 -3 L0 -14 L8 -4 Z" fill={GOLD} />
        </motion.g>
      )}
    </svg>
  )
}

/* Slide 2. You have to open each period, one by one. Each opens a short summary and moves the pins down the river. */
function Route({ jump, setLock }) {
  const [seen, setSeen] = useState([])
  const [cur, setCur] = useState(null)
  const done = seen.length === ERAS.length
  useEffect(() => {
    setLock?.(!done)
    return () => setLock?.(false)
  }, [done, setLock])
  const pick = (id) => {
    setCur(id)
    setSeen((v) => (v.includes(id) ? v : [...v, id]))
  }
  const e = cur ? ERAS.find((x) => x.id === cur) : null
  return (
    <Page>
      <div className="grid min-h-full grid-cols-[34%_1fr] gap-3 px-3 py-5 md:grid-cols-[300px_1fr] md:gap-10 md:px-12 md:py-8">
        <div className="sticky top-2 h-[calc(100dvh-64px-2.5rem)] max-h-[640px] self-start">
          <RiverMap active={cur} />
        </div>
        <div>
          <H className="max-w-[16ch] !text-[clamp(1.8rem,5vw,4.2rem)]">
            Follow the <Gold>river</Gold>, one period at a time.
          </H>
          <p className="mt-3 max-w-xl text-sm text-[#f1e3c6]/80 md:text-base">Open all six. Each one moves you down the Nile, and each one grows out of the one before.</p>
          <ol className="mt-5 grid gap-2 md:grid-cols-2">
            {ERAS.map((x, i) => {
              const on = cur === x.id
              return (
                <li key={x.id}>
                  <button
                    type="button"
                    onClick={() => pick(x.id)}
                    aria-pressed={on}
                    className="flex min-h-[56px] w-full items-center gap-3 rounded-[22px_8px_22px_8px] border px-4 py-2 text-left"
                    style={{ borderColor: on ? GOLD : `${GOLD}44`, background: on ? 'rgba(240,178,76,.14)' : 'transparent' }}
                  >
                    <span className={`${impact} text-3xl leading-none`} style={{ WebkitTextStroke: `1px ${GOLD}`, color: seen.includes(x.id) ? GOLD : 'transparent' }}>
                      {i + 1}
                    </span>
                    <span>
                      <span className="block font-serif text-lg font-semibold leading-tight">{x.title.split(':')[0]}</span>
                      <span className="block text-xs text-[#f1e3c6]/65">{x.years}</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
          <div aria-live="polite" className="mt-5 min-h-[9rem]">
            <AnimatePresence mode="wait">
              {e ? (
                <motion.div
                  key={e.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35 }}
                  className="border-l-4 pl-4"
                  style={{ borderColor: GOLD }}
                >
                  <p className="font-serif text-xl font-semibold" style={{ color: GOLD }}>
                    {e.title}
                  </p>
                  <p className="mt-2 max-w-xl font-serif text-[1.05rem] leading-relaxed">{ROUTE[e.id]}</p>
                </motion.div>
              ) : (
                <p className="text-sm italic text-[#f1e3c6]/60">Pick the first one to start down the river.</p>
              )}
            </AnimatePresence>
          </div>
          {done && (
            <button
              type="button"
              onClick={() => jump('kerma')}
              className="mt-4 inline-flex min-h-[48px] items-center rounded-full px-7 text-base font-semibold text-[#120b07]"
              style={{ background: GOLD }}
            >
              Start at Kerma
            </button>
          )}
          {!done && <p className="mt-3 text-xs text-[#f1e3c6]/60">{`${seen.length} of ${ERAS.length} opened`}</p>}
        </div>
      </div>
    </Page>
  )
}

function Figure({ img, className = '', imgClass = '' }) {
  return (
    <figure className={className}>
      <img src={img.src} alt={img.alt} loading="lazy" draggable={false} className={`w-full rounded-xl border object-cover ${imgClass}`} style={{ borderColor: `${GOLD}55` }} />
      <figcaption className="mt-2 text-sm text-[#f1e3c6]/75">{img.cap}</figcaption>
      <Credit img={img} className="mt-1" />
    </figure>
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
        <Years e={e} />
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
        <Figure img={IMAGES.deffufa} className="mt-8 max-w-2xl" imgClass="max-h-[50vh]" />
      </div>
    </Page>
  )
}

/* Slide 4 context: who the two peoples were. DRAFT copy, needs Hero's approval. Sources are named in each card. */
const PEOPLES = [
  {
    k: 'Nubians',
    head: 'Nubians were Africans of the upper Nile, and Egyptians drew them that way.',
    body: 'Egyptian tomb paintings show Nubians with skin from dark red-brown to black, tight curls or tufted hair, and their own dress. The same paintings also show Nubians in Egyptian clothes, serving as soldiers, police and officials. Egyptian art and texts treated Nubians as outsiders. In daily life the two peoples were neighbors who traded, married and worked on both sides of the border.',
    src: 'Source: University of Chicago Institute for the Study of Ancient Cultures, on the tomb of Huy, viceroy of Nubia under Tutankhamun.',
  },
  {
    k: 'Egyptians',
    head: 'Egypt was never one look, and it was never closed.',
    body: 'Egypt sat where Africa meets Southwest Asia, and people came and went for thousands of years: Nubians to the south, Libyans to the west, and people from the Near East. Egypt was also ruled by outsiders, including Kush itself. So its people were varied. Calling Egyptians simply "mixed because of conquest" is too simple, and the science does not say that.',
    src: 'Source: Schuenemann et al., 2017, Nature Communications. One study, 151 mummies from one town in Middle Egypt.',
  },
  {
    k: 'What DNA says',
    head: 'The DNA so far is a small window, not the whole story.',
    body: 'In 2017 scientists read DNA from 151 mummies from Abusir el-Meleq in Middle Egypt, dated about 1400 BCE to 400 CE. They were most closely related to people of the ancient Near East, and showed little change across centuries of rule by outsiders. Modern Egyptians carry more ancestry from sub-Saharan Africa than those mummies did. The samples are from one place and mostly late, so they cannot speak for Upper Egypt or for the time of the Kerma wars. More ancient genomes are needed.',
    src: 'Sources: Schuenemann et al., 2017; Morez Jacobs et al., Nature, 2025, on one Old Kingdom genome.',
  },
]

/* an AI-made illustration, always labeled as art */
function Scene({ src, alt, caption, className = '' }) {
  return (
    <figure className={className}>
      <img src={src} alt={alt} loading="lazy" className="w-full rounded-xl border object-cover" style={{ borderColor: `${GOLD}55`, maxHeight: '44vh' }} />
      <figcaption className="mt-2 text-xs text-[#f1e3c6]/65">{caption}</figcaption>
    </figure>
  )
}

function Empire() {
  const e = era('empire')
  return (
    <Page>
      <div className="relative z-10 mx-auto max-w-5xl px-6 py-10 md:px-14">
        <Years e={e} />
        <H className="max-w-[18ch]">
          Egypt pushed its border <Gold>south</Gold>.
        </H>
        <Lede className="mt-6 max-w-2xl" text={e.power} />
        <p className="mt-5 max-w-2xl rounded-xl border p-4 text-[15px] leading-relaxed text-[#f1e3c6]/90" style={{ borderColor: `${GOLD}55`, background: 'rgba(240,178,76,.06)' }}>
          <strong style={{ color: GOLD }}>What is a viceroy?</strong> A viceroy is a governor who rules a region for a king. Egypt&rsquo;s viceroy of Nubia carried the title &ldquo;King&rsquo;s Son of
          Kush,&rdquo; though he was usually not the king&rsquo;s real son. He ran the forts, temples and gold mines for the pharaoh.
        </p>
        <Scene
          className="mt-8"
          src="/media/kush/scenes/fortress.webp"
          alt="A painting of a mud-brick fortress with tall towers on a rocky bank of the Nile, with sailing boats below"
          caption="AI-assisted art by SoveU, made with Midjourney. It shows the kind of mud-brick fortress Egypt built along the Nile in Nubia, not one specific site, and is art, not a record."
        />
        <div className="mt-8 grid gap-8 md:grid-cols-[1fr_1fr]">
          <div className="space-y-3 text-[15px] leading-relaxed text-[#f1e3c6]/85">
            {e.events.map((t) => (
              <p key={t}>{t}</p>
            ))}
          </div>
          <Pull who="Egyptian royal texts, about Kush">{e.record.split('.')[0]}.</Pull>
        </div>
        <Scene
          className="mt-10"
          src="/media/kush/scenes/caravan.webp"
          alt="A painting of a caravan of loaded pack animals walking along a river beneath tall sandstone cliffs"
          caption="AI-assisted art by SoveU, made with Midjourney. Gold, ivory, ebony and incense moved north along the river through Nubia, which is part of why Egypt wanted to control it. It is art, not a record."
        />
        <p className="mt-10 border-t pt-5 text-[15px] text-[#f1e3c6]/80" style={{ borderColor: `${GOLD}44` }}>
          Next: who were the two sides of this border? The next slide looks at the people.
        </p>
      </div>
    </Page>
  )
}

const PEOPLE_LINKS = [
  [
    'Photos of the wall scenes in the tomb of Huy showing Nubians bringing tribute, Museo Egizio archive (CC0)',
    'https://archiviofotografico.museoegizio.it/en/archive/theban-region/qurnet-murai/tt40-tomb-of-amenhotep-huy/',
  ],
  ['The tomb paintings explained, University of Chicago Institute for the Study of Ancient Cultures', 'https://isac.uchicago.edu/node/2812'],
]
const KURRU_LINKS = [
  ['The pyramids of Kashta, Piye and Shabaka at el-Kurru, photos on Vici.org (Livius.org)', 'https://vici.org/vici/55740'],
  ['El-Kurru, the site and its pyramids, University of Michigan Kelsey Museum', 'https://exhibitions.kelsey.lsa.umich.edu/graffiti-el-kurru/site.php'],
]
const MODERN_LINKS = [
  ['The Ferlini treasure of Queen Amanishakheto, Munich State Museum of Egyptian Art', 'https://smaek.de/en/grand-tour/nubien-sudan-alter-orient/'],
  ['Oxford excavations in Nubia led by Griffith, Griffith Institute', 'https://egyptartefacts.griffith.ox.ac.uk/resources/university-oxford-excavations-nubia'],
  ['Photos of the first Aswan dam and the flooding of Lower Nubia, Kelsey Museum', 'https://exhibitions.kelsey.lsa.umich.edu/galleries/Exhibits/AncientNubia/PhotoIntro.html'],
  ['Philae before and after the dams, Swansea University Egypt Centre', 'https://egypt.swan.ac.uk/?p=371'],
]
function Peoples() {
  const [k, setK] = useState('Nubians')
  const on = PEOPLES.find((x) => x.k === k)
  return (
    <Page>
      <div className="relative z-10 mx-auto max-w-4xl px-6 py-10 md:px-14">
        <p className="text-sm text-[#f1e3c6]/70">Under Egyptian rule, about 1550 to 1070 BCE</p>
        <H className="max-w-[18ch]">
          Who were the <Gold>two sides</Gold>?
        </H>
        <p className="mt-4 max-w-xl text-[15px] leading-relaxed text-[#f1e3c6]/85">Two peoples shared one river for thousands of years. Tap each one to read what the evidence shows.</p>
        <div className="mt-6 flex flex-wrap gap-2" role="tablist">
          {PEOPLES.map((x) => (
            <button
              key={x.k}
              type="button"
              role="tab"
              aria-selected={k === x.k}
              onClick={() => setK(x.k)}
              className="min-h-[44px] rounded-full border px-5 text-sm font-semibold"
              style={{ borderColor: k === x.k ? GOLD : `${GOLD}55`, background: k === x.k ? GOLD : 'transparent', color: k === x.k ? '#120b07' : '#f1e3c6' }}
            >
              {x.k}
            </button>
          ))}
        </div>
        <Scene
          className="mt-6"
          src="/media/kush/scenes/two-sides.webp"
          alt="A painting of two men at sunset on a river bank, one an archer with a quiver and one in a long robe"
          caption="AI-assisted art by SoveU, made with Midjourney. Two neighbors on one river: an archer and an official. It is an imagined scene, not a portrait of real people."
        />
        <div aria-live="polite" className="mt-5 min-h-[12rem]">
          <AnimatePresence mode="wait">
            <motion.div key={on.k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="border-l-4 pl-5" style={{ borderColor: GOLD }}>
              <p className="font-serif text-xl font-semibold leading-snug">{on.head}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-[#f1e3c6]/90">{on.body}</p>
              <p className="mt-3 text-xs text-[#f1e3c6]/60">{on.src}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        {k === 'Nubians' && (
          <div className="mt-5">
            <p className="text-sm text-[#f1e3c6]/80">
              Photographs of the paintings in the tomb of Huy, viceroy of Nubia under Tutankhamun. The photographs are black and white and were taken between 1905 and 1914. In the colored paintings,
              the Nubian men&rsquo;s skin runs from dark red-brown to black.
            </p>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              {['huy1', 'huy2', 'huy3', 'huy4'].map((n) => (
                <Figure key={n} img={IMAGES[n]} className="w-full" imgClass="aspect-[4/3] object-cover" />
              ))}
            </div>
          </div>
        )}
        {k === 'Nubians' && <LinkCard className="mt-4" note="See more of the tomb of Huy (TT 40) where it is kept." links={PEOPLE_LINKS} />}
      </div>
    </Page>
  )
}

/* Jebel Barkal cut-out: the words wrap its outline (CSS shape-outside, from the picture's own transparency) */
function Napata() {
  const e = era('napata')
  const fade = 'linear-gradient(to right, #000 78%, transparent 100%)'
  return (
    <Page>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#1b2d4a 0%,#3a2a2a 35%,#1a0f09 80%)' }} />
      <div className="relative z-10 flex min-h-full flex-col">
        <div className="px-6 pt-8 md:px-14 md:pt-10">
          <Years e={e} />
          <H>
            Jebel Barkal, the <Gold>sacred mountain</Gold>
          </H>
        </div>
        <div className="mt-4 flex flex-1 flex-col md:grid md:grid-cols-[46%_1fr] md:items-stretch">
          <div className="order-2 md:order-1 md:self-end">
            {/* the picture's flat sides sit on the page's left edge and bottom edge */}
            <img
              src="/media/kush/cut/barkal.webp"
              alt={IMAGES.barkal.alt}
              draggable={false}
              className="pointer-events-none block h-auto w-[78%] max-w-[560px] select-none drop-shadow-[0_24px_40px_rgba(0,0,0,.6)] md:max-h-[46vh] md:w-auto md:max-w-full"
              style={{ WebkitMaskImage: fade, maskImage: fade }}
            />
          </div>
          <div className="order-1 px-6 pb-8 md:order-2 md:self-center md:px-14 md:pb-6">
            <Lede text={e.place} />
            <p className="mt-4 text-[15px] leading-relaxed text-[#f1e3c6]/85">{e.power}</p>
            {e.more.map((t) => (
              <p key={t} className="mt-3 text-[15px] leading-relaxed text-[#f1e3c6]/85">
                {t}
              </p>
            ))}
            <Voice text={e.record} />
            <Credit img={IMAGES.barkal} className="pt-4" />
            <Figure img={IMAGES.ram} className="mt-6 max-w-sm" imgClass="max-h-[30vh]" />
          </div>
        </div>
      </div>
    </Page>
  )
}

function Dynasty() {
  const e = era('napata')
  const mask = 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 40%, transparent 100%)'
  return (
    <Page>
      <div className="relative z-10 mx-auto flex min-h-full max-w-6xl flex-col px-6 py-8 md:px-14 md:py-10">
        <H className="max-w-[16ch]">
          The 25th <Gold>Dynasty</Gold>
        </H>
        <p className="mt-3 max-w-xl text-[15px] text-[#f1e3c6]/80">Kings from Napata ruled all of Egypt as well as Kush. Here are two of the people who did it.</p>
        <div className="mt-6 grid items-end gap-6 md:grid-cols-2">
          <figure>
            <img
              src="/media/kush/cut/kings.webp"
              alt={IMAGES.kings.alt}
              draggable={false}
              className="mx-auto max-h-[34vh] w-auto max-w-full select-none object-contain drop-shadow-[0_24px_30px_rgba(0,0,0,.6)] md:max-h-[44vh]"
            />
            <figcaption className="mt-2 text-center text-sm text-[#f1e3c6]/75">{IMAGES.kings.cap}</figcaption>
            <Credit img={IMAGES.kings} className="mt-1 text-center" />
          </figure>
          <figure>
            <img
              src={IMAGES.taharqa.src}
              alt={IMAGES.taharqa.alt}
              draggable={false}
              className="mx-auto max-h-[34vh] w-auto max-w-full select-none object-contain md:max-h-[44vh]"
              style={{ WebkitMaskImage: mask, maskImage: mask }}
            />
            <figcaption className="mt-2 text-center text-sm text-[#f1e3c6]/75">{IMAGES.taharqa.cap}</figcaption>
            <Credit img={IMAGES.taharqa} className="mt-1 text-center" />
          </figure>
        </div>
        <div className="mt-8 grid gap-4 text-[15px] leading-relaxed text-[#f1e3c6]/85 md:grid-cols-3">
          {e.events.map((t) => (
            <p key={t} className="border-t pt-3" style={{ borderColor: `${GOLD}44` }}>
              {t}
            </p>
          ))}
        </div>
        <div className="mt-8 grid max-w-2xl gap-6 sm:grid-cols-2">
          <Figure img={IMAGES.nuri} imgClass="aspect-[4/3]" />
          <Figure img={IMAGES.anubis} imgClass="aspect-[3/4]" />
        </div>
        <LinkCard className="mt-6 max-w-xl" note="The first pyramids in Nubia were built at el-Kurru in the 700s BCE. To see them, visit the places that keep their photos." links={KURRU_LINKS} />
        <figure className="mt-8 max-w-xl">
          <img src={IMAGES.piye.src} alt={IMAGES.piye.alt} loading="lazy" draggable={false} className="w-full rounded-xl bg-[#f1e3c6] p-3" />
          <figcaption className="mt-2 text-sm text-[#f1e3c6]/75">{IMAGES.piye.cap}</figcaption>
          <Credit img={IMAGES.piye} className="mt-1" />
        </figure>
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
        <Years e={e} />
        <H>
          Where <Gold>queens</Gold> ruled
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
    a: [
      'Piye became king about 744 BCE in the account used here, and some sources say 752.',
      'His campaign into Egypt is dated between about 739 and 728 BCE.',
      'The 25th Dynasty is given as 75 to 100 years, depending on the source.',
    ],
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
const KANDAKE_ART_LINKS = [
  ['Queen Amanishakheto\u2019s gold jewelry: an upper-arm ring with the ram-headed god Amun, Berlin Egyptian Museum', 'https://smb.museum-digital.de/object/536'],
  ['Queen Amanishakheto\u2019s gold lotus pendant, Berlin Egyptian Museum', 'https://smb.museum-digital.de/object/964'],
  [
    'Queen Amanitore and King Natakamani on the Lion Temple pylon at Naqa, 1850s drawing by Lepsius, New York Public Library (public domain in the US)',
    'https://digitalcollections.nypl.org/items/510d47d9-5adc-a3d9-e040-e00a18064a99',
  ],
  ['Amanitore in monumental art, background article', 'https://en.wikipedia.org/wiki/Monumental_depictions_of_Amanitore'],
]
function Kandakes() {
  const e = KANDAKES
  const [k, setK] = useState(e.queens[2].k)
  const on = e.queens.find((x) => x.k === k)
  return (
    <Page>
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg,#2a1230 0%,#4a2418 55%,#120b07 100%)' }} />
      <div className="relative z-10 mx-auto max-w-4xl px-6 py-10 md:px-14">
        <Years e={e} />
        <H>
          The <Gold>kandakes</Gold>
        </H>
        <Lede className="mt-4" text={e.place} />
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-[#f1e3c6]/85">{e.power}</p>
        <div className="mt-6 flex flex-wrap gap-2" role="tablist">
          {e.queens.map((x) => (
            <button
              key={x.k}
              type="button"
              role="tab"
              aria-selected={k === x.k}
              onClick={() => setK(x.k)}
              className="min-h-[44px] rounded-full border px-5 text-sm font-semibold"
              style={{ borderColor: k === x.k ? GOLD : `${GOLD}55`, background: k === x.k ? GOLD : 'transparent', color: k === x.k ? '#120b07' : '#f1e3c6' }}
            >
              {x.k}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="mt-5 min-h-[14rem]">
          <AnimatePresence mode="wait">
            <motion.div key={on.k} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="border-l-4 pl-5" style={{ borderColor: GOLD }}>
              <p className="font-serif text-xl font-semibold leading-snug">{on.h}</p>
              <p className="mt-3 text-[15px] leading-relaxed text-[#f1e3c6]/90">{on.t}</p>
            </motion.div>
          </AnimatePresence>
        </div>
        <Voice text={e.record} />
        <LinkCard
          className="mt-5"
          note="Pictures of the kandakes and their world are on their way. Until then, see them where they are kept. These pictures are not ours to copy, so we link to them."
          links={[...KANDAKE_ART_LINKS, ...GIFT_LINKS['Women in power'], ...GIFT_LINKS.Writing]}
        />
        <p className="mt-8 border-t pt-5 text-[15px] leading-relaxed text-[#f1e3c6]/85" style={{ borderColor: `${GOLD}44` }}>
          The kandakes ruled a kingdom with deep roots. Seven centuries before Amanirenas, kings from Napata marched north and ruled Egypt too. Next we step back in time to meet the first of them,
          Piye.
        </p>
      </div>
    </Page>
  )
}

function Debate() {
  const [i, setI] = useState(0)
  const d = DEBATES[i]
  return (
    <Page>
      <Ghost className="right-[-3vw] bottom-[-3vh] text-[40vw]">?</Ghost>
      <div className="relative z-10 flex min-h-full flex-col justify-center px-6 py-10 md:px-14">
        {i === 0 && (
          <div className="mb-5 max-w-2xl rounded-xl border p-4 text-[15px] leading-relaxed text-[#f1e3c6]/90" style={{ borderColor: `${GOLD}55`, background: 'rgba(240,178,76,.06)' }}>
            <strong style={{ color: GOLD }}>Why Piye matters.</strong> Piye was the Kushite king who began the 25th Dynasty, when kings from Kush ruled Egypt as well. His Victory Stele, found at Jebel
            Barkal, tells the campaign from the Kushite side. His pyramid at el-Kurru is the first in Nubia with a known owner.
          </div>
        )}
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
          <Years e={e} />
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
        <Years e={e} />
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
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {e.chapters.map((c) => (
            <div key={c.h} className="rounded-xl border p-4" style={{ borderColor: `${GOLD}44`, background: 'rgba(10,15,24,.55)' }}>
              <p className="font-serif text-xl font-semibold" style={{ color: GOLD }}>
                {c.h}
              </p>
              <p className="mt-2 text-[15px] leading-relaxed text-[#f1e3c6]/88">{c.t}</p>
            </div>
          ))}
        </div>
        <LinkCard className="mt-6 max-w-2xl" note="See the story where it is kept. Pictures of the dams and the flooding are on their way. Until then, see them here." links={MODERN_LINKS} />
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
          src={a.views[0]}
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
      <p className="mt-1 text-sm leading-snug text-[#f1e3c6]/90">{a.why}</p>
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

/* gifts: sized words, tap one to see it and read it. DRAFT captions for Hero's approval. Terms without a picture yet show only their words. */
const giftPic = (t) => {
  if (t === 'Pyramids') return <Figure img={IMAGES.meroe} className="w-full" imgClass="max-h-[30vh] md:max-h-[44vh]" />
  if (t === 'Statecraft') return <Figure img={IMAGES.taharqa} className="w-full" imgClass="max-h-[30vh] md:max-h-[44vh]" />
  if (t === 'Writing') return <Figure img={IMAGES.meroitic} className="w-full" imgClass="max-h-[34vh] object-contain bg-white md:max-h-[52vh]" />
  if (t === 'Iron')
    return (
      <Scene
        src="/media/kush/scenes/ironworkers.webp"
        alt="At dusk, two ironworkers tend a tall clay furnace. Bright molten slag runs out of an opening at its base onto the sand. Black slag mounds and a small pyramid stand in the distance under an orange sky."
        caption="AI-assisted art by SoveU, made with Midjourney. An imagined scene of ironworkers at Meroë. It is art, not a record."
        className="w-full"
      />
    )
  if (t === 'Archery')
    return (
      <Scene
        src="/media/kush/scenes/archers.webp"
        alt="Two figures stand on a river bank at sunset, one with a spear and one with a bow and a quiver of arrows, looking out over calm water and palm trees."
        caption="AI-assisted art by SoveU, made with Midjourney. An imagined scene of two Nubian archers by the Nile. It is art, not a record."
        className="w-full"
      />
    )
  return null
}
/* Pictures we may not copy (CC BY-SA or non-commercial) are linked, not hosted. DRAFT wording for Hero's approval. */
const GIFT_LINKS = {
  Writing: [['The Hamadab stela, British Museum (EA1650): 45 lines of Meroitic cursive naming Queen Amanirenas', 'https://www.britishmuseum.org/collection/object/Y_EA1650']],
  'Women in power': [
    ['Queen Amanishakheto, a later kandake, between the goddess Amesemi and the god Apedemak, stele in Munich', 'https://commons.wikimedia.org/wiki/File:Relief_Amanishakheto_Munich.JPG'],
  ],
}
function GiftLinks({ t }) {
  return <LinkCard links={GIFT_LINKS[t]} />
}
function LinkCard({ links, note = 'See it where it is kept. These pictures are not ours to copy, so we link to them.', className = '' }) {
  if (!links) return null
  return (
    <div className={`rounded-xl border p-4 ${className}`} style={{ borderColor: `${GOLD}55`, background: 'rgba(240,178,76,.06)' }}>
      <p className="text-sm text-[#f1e3c6]/80">{note}</p>
      <ul className="mt-2 space-y-1">
        {links.map(([n, u]) => (
          <li key={u}>
            <a href={u} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center text-[15px] underline decoration-[#f0b24c]/60 underline-offset-2">
              {n}
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}
function Gifts() {
  const [g, setG] = useState(GIFTS[0])
  const sizes = ['text-[clamp(2.2rem,8vw,6rem)]', 'text-[clamp(1.8rem,5.4vw,4rem)]', 'text-[clamp(2rem,6.4vw,4.8rem)]']
  const pic = giftPic(g.t) || <GiftLinks t={g.t} />
  const hasPic = !!(giftPic(g.t) || GIFT_LINKS[g.t])
  return (
    <Page>
      <div className="relative z-10 mx-auto flex min-h-full max-w-6xl flex-col justify-center px-6 py-8 md:px-14">
        <p className="mb-3 text-sm text-[#f1e3c6]/70">What Kush gave the world. Tap a word to see and read it.</p>
        <div className="flex flex-wrap items-baseline gap-x-6 gap-y-0">
          {GIFTS.map((x, i) => (
            <button key={x.t} type="button" onClick={() => setG(x)} className={`${serif} ${sizes[i % 3]} min-h-[44px] text-left`} style={{ color: g.t === x.t ? GOLD : 'rgba(241,227,198,.55)' }}>
              {x.t}
            </button>
          ))}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={g.t} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={`mt-5 grid gap-5 ${hasPic ? 'md:grid-cols-2 md:items-center' : ''}`}>
            <p className="border-l-4 pl-5 font-serif text-[clamp(1.15rem,2.2vw,1.7rem)] leading-snug" style={{ borderColor: GOLD }}>
              {g.d}
            </p>
            {hasPic ? pic : null}
          </motion.div>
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
        <H className="max-w-[20ch]">
          Why is this story not more <Gold>widely known</Gold>?
        </H>
        <p className="mt-3 font-serif text-xl italic" style={{ color: GOLD }}>
          How was this story erased?
        </p>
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
          What this story <Gold>teaches</Gold>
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
        <div className="mt-10 max-w-2xl rounded-2xl border p-5" style={{ borderColor: `${GOLD}55`, background: 'rgba(240,178,76,.06)' }}>
          <p className="font-serif text-xl font-semibold" style={{ color: GOLD }}>
            What is a stele?
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-[#f1e3c6]/90">
            A stele (STEE-lee) is an upright stone slab carved with writing or pictures. Kings and temples raised them to record laws, victories and gifts, so the story would last. Piye&rsquo;s
            Victory Stele at Jebel Barkal is one from Kush. Many steles were broken, moved or carved over, and that is one way stories get lost.
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-[#f1e3c6]/90">
            In our game, The Black Stele Protocol, you rebuild a broken stele of Nubia from scattered records, and ask what was erased.
          </p>
          <a href="/arcade/blackstele/" className="mt-4 inline-flex min-h-[48px] items-center rounded-full px-7 text-base font-semibold text-[#120b07]" style={{ background: GOLD }}>
            Play a game to learn more
          </a>
        </div>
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
  { id: 'peoples', n: 'Two peoples, one river', C: Peoples },
  { id: 'napata', n: 'Napata', C: Napata },
  { id: 'dynasty', n: 'The 25th Dynasty', C: Dynasty },
  { id: 'meroe', n: 'Meroë', C: Meroe },
  { id: 'kandakes', n: 'The kandakes', C: Kandakes },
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
  const [params] = useSearchParams()
  const startAt = Math.max(
    0,
    SLIDES.findIndex((s) => s.id === params.get('at'))
  )
  const [i, setI] = useState(startAt)
  const [shown, setShown] = useState(startAt)
  const [locked, setLocked] = useState(false)
  const [dim, setDim] = useState(false)
  const [cue, setCue] = useState(false)
  const root = useRef(null)
  const lockRef = useRef(false)
  lockRef.current = locked
  const goto = useCallback((n) => setI((cur) => (n > cur && SLIDES[cur].id === 'route' && lockRef.current ? cur : Math.min(SLIDES.length - 1, Math.max(0, n)))), [])
  const jump = useCallback(
    (id) =>
      setI(
        Math.max(
          0,
          SLIDES.findIndex((s) => s.id === (ERA_AT[id] || id))
        )
      ),
    []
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

  /* tell the viewer to scroll whenever a slide runs past the screen (never assume they know) */
  useEffect(() => {
    setCue(false)
    let el = null
    let t = 0
    const onScroll = () => el && el.scrollTop > 30 && setCue(false)
    t = window.setTimeout(() => {
      el = root.current?.querySelector('[data-page]')
      if (!el) return
      if (el.scrollHeight - el.clientHeight > 60 && el.scrollTop < 30) setCue(true)
      el.addEventListener('scroll', onScroll, { passive: true })
    }, 900)
    return () => {
      window.clearTimeout(t)
      el?.removeEventListener('scroll', onScroll)
    }
  }, [shown])

  const keyRef = useRef(null)
  keyRef.current = (e) => {
    if (e.target.closest?.('input,textarea,select')) return
    if (e.key === 'ArrowRight') goto(i + 1)
    else if (e.key === 'ArrowLeft') goto(i - 1)
    else if (e.key === 'Escape') navigate('/museum/kush')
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
          <C key={cur.id} onNext={() => goto(i + 1)} jump={jump} setLock={setLocked} />
        </div>
      </div>
      {cue && (
        <button
          type="button"
          data-noswipe
          onClick={() => root.current?.querySelector('[data-page]')?.scrollBy({ top: window.innerHeight * 0.6, behavior: 'smooth' })}
          className="absolute bottom-[78px] left-1/2 z-20 inline-flex whitespace-nowrap min-h-[44px] items-center gap-2 rounded-full px-5 text-sm font-semibold text-[#120b07] shadow-xl"
          style={{ background: GOLD, animation: 'kx-bob 1.8s ease-in-out infinite' }}
        >
          Scroll down for more
          <span aria-hidden="true">↓</span>
        </button>
      )}
      <style>{'@keyframes kx-bob{0%,100%{transform:translate(-50%,0)}50%{transform:translate(-50%,6px)}}'}</style>
      <div className="absolute inset-x-0 bottom-0 z-10 flex h-[64px] items-center gap-3 border-t border-[#f0b24c]/25 bg-[#0b0705]/95 px-3 md:px-6">
        <button
          type="button"
          onClick={() => navigate('/museum/kush')}
          aria-label="Back to the showroom"
          className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-[#c9a24b]/55 px-4 text-sm hover:bg-white/5"
        >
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
          disabled={i === SLIDES.length - 1 || (locked && SLIDES[i].id === 'route')}
          aria-label="Next"
          className="inline-flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full border border-[#c9a24b]/55 text-lg disabled:opacity-30"
        >
          ›
        </button>
      </div>
    </div>
  )
}
