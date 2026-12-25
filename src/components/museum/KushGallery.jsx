import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ART, IMAGES, INTRO } from '../../lib/kushData'
import KushPyramid from './KushPyramid'

/* The Nubia and Kush showroom. Walk the room sideways; every display opens either a way to look at the object
 * (turn it, zoom in on it) or the matching stop of the story. DRAFT copy for Hero's approval. */

const GOLD = '#f0b24c'
const serif = 'font-serif font-semibold leading-[1.05] tracking-tight'
const art = (id) => ART.find((a) => a.id === id)
const story = (at) => `/museum/kush/story?at=${at}`

/* Turn an object: drag sideways to move through its real photo views. One-view objects get a zoom lens instead. */
function Viewer({ item, onClose, onStory }) {
  const views = item.views
  const [i, setI] = useState(0)
  const [lens, setLens] = useState(null)
  const start = useRef(null)
  const multi = views.length > 1
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') onClose()
      if (multi && e.key === 'ArrowRight') setI((v) => (v + 1) % views.length)
      if (multi && e.key === 'ArrowLeft') setI((v) => (v - 1 + views.length) % views.length)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [multi, onClose, views.length])
  const down = (e) => {
    start.current = { x: e.clientX, i }
  }
  const move = (e) => {
    if (multi && start.current && e.buttons !== 0) {
      const step = Math.round((e.clientX - start.current.x) / 70)
      setI((((start.current.i - step) % views.length) + views.length) % views.length)
    }
    if (!multi) {
      const r = e.currentTarget.getBoundingClientRect()
      setLens({ x: e.clientX - r.left, y: e.clientY - r.top, px: ((e.clientX - r.left) / r.width) * 100, py: ((e.clientY - r.top) / r.height) * 100, w: r.width, h: r.height })
    }
  }
  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#0b0705] text-[#f1e3c6]" role="dialog" aria-modal="true" aria-label={item.t}>
      <div className="mx-auto flex min-h-full max-w-5xl flex-col gap-5 px-5 py-6 md:grid md:grid-cols-[1.2fr_1fr] md:items-center md:gap-10 md:px-10">
        <div className="relative">
          <div
            data-noswipe
            className="relative flex h-[46vh] items-center justify-center md:h-[70vh]"
            style={{ touchAction: multi ? 'pan-y' : 'none', cursor: multi ? 'ew-resize' : 'zoom-in' }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerLeave={() => setLens(null)}
            onPointerUp={() => (start.current = null)}
          >
            <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(240,178,76,.22), transparent 62%)' }} />
            {views.map((v, k) => (
              <img
                key={v}
                src={v}
                alt={`${item.t}, view ${k + 1} of ${views.length}`}
                draggable={false}
                className="absolute max-h-full max-w-full select-none object-contain drop-shadow-[0_26px_34px_rgba(0,0,0,.65)]"
                style={{ opacity: k === i ? 1 : 0, transition: 'opacity .25s' }}
              />
            ))}
            {!multi && lens && (
              <span
                className="pointer-events-none absolute h-[150px] w-[150px] rounded-full border-2 shadow-xl"
                style={{
                  left: lens.x - 75,
                  top: lens.y - 75,
                  borderColor: GOLD,
                  backgroundImage: `url(${views[0]})`,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '320% auto',
                  backgroundPosition: `${lens.px}% ${lens.py}%`,
                  backgroundColor: '#0b0705',
                }}
              />
            )}
          </div>
          <p className="mt-1 text-center text-xs text-[#f1e3c6]/65">
            {multi ? `View ${i + 1} of ${views.length}. Drag sideways or use the arrows to turn it.` : 'Move over the picture to look closer.'}
          </p>
          {multi && (
            <div className="mt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous view"
                onClick={() => setI((v) => (v - 1 + views.length) % views.length)}
                className="h-[44px] w-[44px] rounded-full border border-[#c9a24b]/60 text-lg"
              >
                ‹
              </button>
              <button type="button" aria-label="Next view" onClick={() => setI((v) => (v + 1) % views.length)} className="h-[44px] w-[44px] rounded-full border border-[#c9a24b]/60 text-lg">
                ›
              </button>
            </div>
          )}
        </div>
        <div>
          <p className="text-sm" style={{ color: GOLD }}>
            {item.kind}. {item.when}
          </p>
          <h2 className={`${serif} mt-1 text-[clamp(1.9rem,4.6vw,3.2rem)]`}>{item.t}</h2>
          <p className="mt-3 text-[15px] leading-relaxed">{item.what}</p>
          <p className="mt-3 border-l-4 pl-4 font-serif text-lg italic leading-snug" style={{ borderColor: GOLD }}>
            {item.why}
          </p>
          <p className="mt-3 text-xs text-[#f1e3c6]/65">
            {item.where} {item.license}.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onStory(item.era)}
              className="inline-flex min-h-[44px] items-center rounded-full px-6 text-sm font-semibold text-[#120b07]"
              style={{ background: GOLD }}
            >
              See it in the story
            </button>
            <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-5 text-sm">
              See the real object
            </a>
            <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-5 text-sm">
              Back to the room
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

function PyramidViewer({ onClose, onStory }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div
      className="fixed inset-0 z-[90] overflow-y-auto text-[#f1e3c6]"
      style={{ background: 'linear-gradient(180deg,#0f2a4a 0%,#1d3f66 40%,#6a3a1c 85%,#120b07 100%)' }}
      role="dialog"
      aria-modal="true"
      aria-label="A Meroë pyramid, in 3D"
    >
      <div className="mx-auto flex min-h-full max-w-5xl flex-col gap-4 px-5 py-6 md:grid md:grid-cols-[1.1fr_1fr] md:items-center md:gap-10 md:px-10">
        <KushPyramid size={window.innerWidth < 700 ? 150 : 230} />
        <div>
          <p className="text-sm" style={{ color: GOLD }}>
            Scaled model. Meroë, Sudan
          </p>
          <h2 className={`${serif} mt-1 text-[clamp(1.9rem,4.6vw,3.2rem)]`}>A pyramid built to climb, not to sprawl</h2>
          <p className="mt-3 text-[15px] leading-relaxed">
            Meroë&#39;s pyramids are narrow and steep, about 70 degrees on the sides, and 6 to 30 meters tall. The Great Pyramid of Giza stood about 147 meters tall, with sides under 52 degrees. Each
            Meroë pyramid has a small chapel on its east face, where offerings were made.
          </p>
          <p className="mt-3 border-l-4 pl-4 font-serif text-lg italic leading-snug" style={{ borderColor: GOLD }}>
            Kush raised well over 200 pyramids, roughly twice Egypt&#39;s count. Sources give different totals, from about 180 to about 255.
          </p>
          <svg viewBox="0 0 300 120" className="mt-4 w-full max-w-sm" role="img" aria-label="Silhouettes of a Giza pyramid and a Meroë pyramid, drawn to the same scale">
            <polygon points="10,110 120,110 65,10" fill="#8a5a30" opacity=".5" />
            <polygon points="170,110 181,110 175.5,92" fill="none" />
            <polygon points="190,110 211,110 200.5,80" fill="#e8892f" />
            <text x="65" y="104" textAnchor="middle" fontSize="8" fill="#f1e3c6">
              Giza, 147 m
            </text>
            <text x="230" y="104" textAnchor="start" fontSize="8" fill="#f1e3c6">
              Meroë, up to 30 m
            </text>
          </svg>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onStory('meroe')}
              className="inline-flex min-h-[44px] items-center rounded-full px-6 text-sm font-semibold text-[#120b07]"
              style={{ background: GOLD }}
            >
              See it in the story
            </button>
            <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-5 text-sm">
              Back to the room
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* one display in the room */
function Case({ children, label, sub, onOpen, cta = 'Look closely', tall, className = '' }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`${label}. ${cta}.`}
      className={`group relative flex shrink-0 snap-center flex-col items-center justify-end text-center outline-none ${className}`}
      style={{ width: 'min(78vw, 360px)', height: tall ? '66vh' : '60vh' }}
    >
      <span className="flex flex-1 items-end justify-center pb-2 transition-transform duration-500 group-hover:-translate-y-2 group-focus-visible:-translate-y-2">{children}</span>
      <span className="relative w-full">
        <span className="mx-auto block h-[14px] w-[86%] rounded-sm" style={{ background: 'linear-gradient(#5a4126,#2a1c0e)', boxShadow: '0 14px 26px rgba(0,0,0,.7)' }} />
        <span className="mt-3 block font-serif text-lg font-semibold leading-tight text-[#f1e3c6]">{label}</span>
        <span className="mt-1 block text-[13px] leading-snug text-[#f1e3c6]/70">{sub}</span>
        <span className="mt-2 inline-flex min-h-[40px] items-center rounded-full px-4 text-[13px] font-semibold text-[#120b07] opacity-90 group-hover:opacity-100" style={{ background: GOLD }}>
          {cta}
        </span>
      </span>
    </button>
  )
}

const Obj = ({ src, alt, h = 'h-[30vh] md:h-[34vh]' }) => (
  <img src={src} alt={alt} draggable={false} className={`${h} w-auto max-w-full select-none object-contain drop-shadow-[0_22px_26px_rgba(0,0,0,.65)]`} />
)

export default function KushGallery() {
  const navigate = useNavigate()
  const [look, setLook] = useState(null)
  const [pyr, setPyr] = useState(false)
  const scroller = useRef(null)
  const goStory = (at) => navigate(story(at))
  const open = look ? art(look) : null
  const nudge = (d) => scroller.current?.scrollBy({ left: d * Math.min(window.innerWidth * 0.7, 380), behavior: 'smooth' })

  useEffect(() => {
    const ov = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = ov
    }
  }, [])
  const wheel = (e) => {
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) scroller.current?.scrollBy({ left: e.deltaY, behavior: 'auto' })
  }

  return (
    <main
      className="fixed inset-0 z-[30] overflow-hidden text-[#f1e3c6]"
      style={{ background: 'linear-gradient(180deg,#0a0705 0%,#1a110a 55%,#2a1b0e 100%)' }}
      aria-label="Nubia and Kush showroom"
      onWheel={wheel}
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[62%]" style={{ background: 'radial-gradient(ellipse 60% 70% at 50% 0%, rgba(240,178,76,.18), transparent 70%)' }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[26%]" style={{ background: 'linear-gradient(#2c1d10,#0d0805)' }} />

      <div className="absolute inset-x-0 top-0 z-10 px-4 pt-4 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-2xl uppercase tracking-[0.06em] md:text-3xl">Nubia and Kush</h1>
        <p className="mt-1 text-sm text-[#efe3c9]">Walk the room sideways. Turn things, look closer, or step into the story.</p>
      </div>

      <div
        ref={scroller}
        className="absolute inset-x-0 bottom-[88px] top-[78px] flex snap-x snap-proximity items-end gap-10 overflow-x-auto overflow-y-hidden px-[8vw] pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:gap-16"
        aria-label="The displays"
      >
        <section className="flex shrink-0 snap-center flex-col justify-center" style={{ width: 'min(86vw, 520px)', height: '66vh' }}>
          <p className={`${serif} text-[clamp(2rem,5vw,3.8rem)]`}>
            Kush ruled Egypt, raised more <span style={{ color: GOLD }}>pyramids</span> than Egypt, and wrote in its own script.
          </p>
          <p className="mt-4 text-[15px] leading-relaxed text-[#f1e3c6]/85">{INTRO}</p>
          <Link to={story('open')} className="mt-5 inline-flex min-h-[48px] w-fit items-center rounded-full px-7 text-base font-semibold text-[#120b07]" style={{ background: GOLD }}>
            Begin the story
          </Link>
        </section>

        <Case label="A Meroë pyramid, in 3D" sub="Turn it all the way around. Compare it with Giza." onOpen={() => setPyr(true)} cta="Turn it" tall>
          <div className="pointer-events-none w-full">
            <KushPyramid size={150} hint={false} />
          </div>
        </Case>

        <Case label="Classic Kerma beaker" sub="Kerma, about 1800 BCE. Black rim, red body." onOpen={() => setLook('beaker')}>
          <Obj src={art('beaker').views[0]} alt={art('beaker').t} />
        </Case>
        <Case label="Kerma necklace" sub="Blue-green beads from the first great Nubian kingdom." onOpen={() => setLook('necklace')} tall>
          <Obj src={art('necklace').views[0]} alt={art('necklace').t} h="h-[40vh]" />
        </Case>
        <Case label="Kerma ware bowl" sub="Three views. Turn it." onOpen={() => setLook('bowl')} cta="Turn it">
          <Obj src={art('bowl').views[0]} alt={art('bowl').t} />
        </Case>

        <Case label="The kings of Napata" sub="Statues of Napatan kings, found at Pnubs. Start of the 25th Dynasty story." onOpen={() => goStory('dynasty')} cta="Open the story" tall>
          <Obj src="/media/kush/cut/kings.webp" alt={IMAGES.kings.alt} h="h-[40vh]" />
        </Case>
        <Case label="Jebel Barkal" sub="The sacred mountain at Napata. Where the kings were crowned." onOpen={() => goStory('napata')} cta="Open the story" tall>
          <Obj src="/media/kush/cut/barkal.webp" alt={IMAGES.barkal.alt} h="h-[40vh]" />
        </Case>

        <Case label="Tomb relief of a king" sub="Amanitenmemide on his lion throne, with Isis behind him." onOpen={() => setLook('relief')} tall>
          <Obj src={art('relief').views[0]} alt={art('relief').t} h="h-[40vh]" />
        </Case>
        <Case label="Meroitic jar" sub="A painted winged disc, Meroë style." onOpen={() => setLook('jar')}>
          <Obj src={art('jar').views[0]} alt={art('jar').t} h="h-[36vh]" />
        </Case>
        <Case label="Meroitic cup" sub="Four views. Turn it." onOpen={() => setLook('cup')} cta="Turn it">
          <Obj src={art('cup').views[0]} alt={art('cup').t} />
        </Case>

        <Case label="The pyramids of Meroë" sub="The kingdom that faced Rome and kept its independence." onOpen={() => goStory('meroe')} cta="Open the story" tall>
          <Obj src="/media/kush/cut/meroe.webp" alt={IMAGES.meroe.alt} h="h-[34vh]" />
        </Case>
        <section className="flex shrink-0 snap-center flex-col justify-center pr-[8vw]" style={{ width: 'min(80vw, 420px)', height: '60vh' }}>
          <p className={`${serif} text-[clamp(1.6rem,3.6vw,2.6rem)]`}>Who told this story, and who was left out?</p>
          <Link to={story('erased')} className="mt-4 inline-flex min-h-[44px] w-fit items-center rounded-full border border-[#c9a24b]/60 px-6 text-sm">
            How it was erased
          </Link>
          <Link to={story('lessons')} className="mt-3 inline-flex min-h-[44px] w-fit items-center rounded-full border border-[#c9a24b]/60 px-6 text-sm">
            What we carry from it
          </Link>
        </section>
      </div>

      <div className="absolute bottom-5 left-4 z-10">
        <Link to="/museum" className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 px-5 text-sm backdrop-blur">
          Back to the hall
        </Link>
      </div>
      <div className="absolute bottom-5 right-4 z-10 flex gap-2">
        <button
          type="button"
          onClick={() => nudge(-1)}
          aria-label="Walk back"
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => nudge(1)}
          aria-label="Walk forward"
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg"
        >
          ›
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div key="v" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Viewer item={open} onClose={() => setLook(null)} onStory={goStory} />
          </motion.div>
        )}
        {pyr && (
          <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <PyramidViewer onClose={() => setPyr(false)} onStory={goStory} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
