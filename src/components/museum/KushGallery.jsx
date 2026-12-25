import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ART, STATUES } from '../../lib/kushData'
import { PhotoFrame } from './MuseumGallery'
import KushPyramid from './KushPyramid'

/* The Nubia and Kush showroom: an open courtyard at night. Walk it sideways (drag, scroll, arrows). It holds objects only.
 * Every object opens a close look, and from there its own chapter of the story. DRAFT copy for Hero's approval. */

const GOLD = '#f0b24c'
const serif = 'font-serif font-semibold leading-[1.05] tracking-tight'
const ALL = [...ART, ...STATUES]
const art = (id) => ALL.find((a) => a.id === id)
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

const STANDS = {
  'granite-front': { ar: 1294 / 330, feet: 0.1 },
  'granite-angle': { ar: 1298 / 467, feet: 0.22 },
  column: { ar: 292 / 1445, feet: 0.025 },
  carved: { ar: 1143 / 270, feet: 0.1 },
}
const ERAS_ROOM = [
  { id: 'kerma', name: 'Kerma', years: 'about 2450 to 1500 BCE' },
  { id: 'empire', name: 'Egypt rules Nubia', years: 'about 1550 to 1070 BCE' },
  { id: 'napata', name: 'Napata', years: 'about 780 to 663 BCE' },
  { id: 'meroe', name: 'Meroë', years: 'about 590 BCE to 350 CE' },
]
/* in walking order: down the river, forward in time */
const STATIONS = [
  { id: 'plaque', kind: 'plaque', w: 400 },
  { id: 'senwosret', kind: 'podium', era: 'kerma', stand: 'column', sw: 84, oh: 150, label: 'Senwosret III', sub: 'Egypt builds forts in Nubia', w: 330 },
  { id: 'beaker', kind: 'case', era: 'kerma', oh: 125, label: 'Kerma beaker', sub: 'Black rim, red body', w: 300 },
  { id: 'necklace', kind: 'case', era: 'kerma', oh: 150, label: 'Kerma necklace', sub: 'Blue-green beads', w: 300 },
  { id: 'thutmose', kind: 'podium', era: 'empire', stand: 'granite-angle', sw: 230, oh: 330, label: 'Thutmose III', sub: 'Egypt holds Nubia to the Fourth Cataract', w: 380 },
  { id: 'bowl', kind: 'case', era: 'empire', oh: 90, label: 'Kerma ware bowl', sub: 'Three views. Turn it.', w: 300 },
  { id: 'lion', kind: 'podium', era: 'napata', stand: 'granite-front', sw: 380, oh: 195, label: 'Lion of Amenhotep III', sub: 'Moved to Jebel Barkal by a Kushite king', w: 470 },
  { id: 'pyramid', kind: 'pyramid', era: 'meroe', label: 'A Meroë pyramid', sub: 'Turn it all the way around', w: 400 },
  { id: 'relief', kind: 'wall', era: 'meroe', label: 'Tomb relief of a king', sub: 'Amanitenmemide, with Isis behind him', w: 400 },
  { id: 'jar', kind: 'case', era: 'meroe', oh: 150, label: 'Meroitic jar', sub: 'A winged sun disc', w: 300 },
  { id: 'cup', kind: 'case', era: 'meroe', oh: 100, label: 'Meroitic cup', sub: 'Four views. Turn it.', w: 340 },
]
let X = 90
STATIONS.forEach((st) => {
  st.x = X
  X += st.w + 40
})
const WORLD = X + 60

const rnd = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}
const STARS = Array.from({ length: 90 }, (_, i) => ({ x: rnd(i) * 100, y: rnd(i + 200) * 58, s: 1 + rnd(i + 400) * 1.8, d: 2 + rnd(i + 600) * 4, o: 0.35 + rnd(i + 800) * 0.65 }))

/* far pyramids and dunes, drawn as silhouettes. Midjourney layers in /media/kush/room/ draw on top when present. */
function FarPyramids({ w }) {
  const n = Math.ceil(w / 150)
  return (
    <svg width={w} height="150" viewBox={`0 0 ${w} 150`} className="absolute bottom-0 left-0" aria-hidden="true">
      {Array.from({ length: n }, (_, i) => {
        const x = i * 150 + rnd(i + 9) * 60
        const bw = 44 + rnd(i + 3) * 34
        const h = bw * 1.3
        return <polygon key={i} points={`${x},150 ${x + bw},150 ${x + bw / 2},${150 - h}`} fill={i % 2 ? '#1b2a4d' : '#16233f'} />
      })}
    </svg>
  )
}
function Dunes({ w, fill, amp, seed }) {
  let d = `M0 120 `
  for (let x = 0; x <= w; x += 40) d += `L${x} ${70 - Math.sin(x / 210 + seed) * amp - Math.sin(x / 90 + seed * 2) * amp * 0.3} `
  d += `L${w} 140 L0 140 Z`
  return (
    <svg width={w} height="140" viewBox={`0 0 ${w} 140`} className="absolute bottom-0 left-0" aria-hidden="true">
      <path d={d} fill={fill} />
    </svg>
  )
}
function Optional({ src, className, style }) {
  const [ok, setOk] = useState(true)
  if (!ok) return null
  return <img src={src} alt="" aria-hidden="true" draggable={false} onError={() => setOk(false)} className={className} style={style} />
}

/* a wide picture repeated along a layer, every other copy mirrored so the seams match */
function Tiled({ src, h, w, className = '' }) {
  const [ar, setAr] = useState(0)
  useEffect(() => {
    const im = new Image()
    im.onload = () => setAr(im.naturalWidth / im.naturalHeight)
    im.src = src
  }, [src])
  if (!ar) return null
  const tw = h * ar
  const n = Math.ceil(w / tw) + 1
  return (
    <div className={`absolute bottom-0 left-0 overflow-hidden ${className}`} style={{ width: w, height: h }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <img key={i} src={src} alt="" draggable={false} className="absolute bottom-0" style={{ left: i * tw, width: tw + 1, height: h, transform: i % 2 ? 'scaleX(-1)' : undefined }} />
      ))}
    </div>
  )
}

function Glow() {
  return (
    <span
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 mix-blend-screen"
      style={{
        bottom: '100%',
        marginBottom: -30,
        width: 300,
        height: 420,
        background: 'linear-gradient(rgba(255,214,150,.20), rgba(255,214,150,0) 92%)',
        clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)',
      }}
      aria-hidden="true"
    />
  )
}
const Dot = () => (
  <span
    className="pointer-events-none absolute -top-5 left-1/2 z-10 h-3 w-3 rounded-full"
    style={{ background: GOLD, boxShadow: '0 0 0 4px rgba(240,178,76,.28)', animation: 'kg-pulse 2s ease-in-out infinite' }}
    aria-hidden="true"
  />
)

function Stand({ name, w, children, oh }) {
  const m = STANDS[name]
  const sh = w / m.ar
  const lift = sh * (1 - m.feet)
  return (
    <div className="relative" style={{ width: w, height: lift + oh }}>
      <img src={`/media/museum/gal/stands__${name}.webp`} alt="" draggable={false} className="absolute bottom-0 left-0 select-none" style={{ width: w, height: sh }} />
      <div className="absolute left-0 flex justify-center" style={{ width: w, bottom: lift - 6 }}>
        {children}
      </div>
    </div>
  )
}

function GlassCase({ item, oh, S }) {
  const bw = 200 * S
  const ch = (oh + 70) * S
  return (
    <div className="relative" style={{ width: bw }}>
      <div className="relative" style={{ width: bw, height: ch }}>
        <div className="absolute inset-x-[10%] bottom-0 h-[10px] rounded-sm" style={{ background: 'linear-gradient(#4b3825,#241709)' }} />
        <img
          src={item.views[0]}
          alt=""
          draggable={false}
          className="absolute left-1/2 -translate-x-1/2 select-none object-contain drop-shadow-[0_12px_14px_rgba(0,0,0,.6)]"
          style={{ bottom: 10, height: oh * S, maxWidth: '80%' }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            border: '1.5px solid rgba(190,220,255,.55)',
            background: 'linear-gradient(115deg, rgba(160,200,255,.20) 0%, rgba(255,255,255,.03) 38%, rgba(160,200,255,.08) 60%, rgba(255,255,255,.18) 100%)',
            boxShadow: 'inset 0 0 24px rgba(190,220,255,.18), 0 0 18px rgba(255,214,150,.10)',
          }}
        />
        <div className="pointer-events-none absolute left-[14%] top-0 h-full w-[10%] -skew-x-12" style={{ background: 'linear-gradient(rgba(255,255,255,.22),rgba(255,255,255,0))' }} />
      </div>
      <Stand name="carved" w={bw * 1.08} oh={0} />
    </div>
  )
}

/* a shallow pool around the pyramid's plinth: the pyramid shows in it, with slow ripples */
function Pool({ S }) {
  return (
    <div
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 overflow-hidden rounded-[50%]"
      style={{ top: '100%', marginTop: -34 * S, width: 470 * S, height: 130 * S, zIndex: 0 }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at 50% 30%, rgba(40,70,120,.75), rgba(10,20,45,.9) 70%)', boxShadow: 'inset 0 0 0 6px rgba(150,120,80,.55), inset 0 0 30px rgba(0,0,0,.7)' }}
      />
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="kg-anim absolute left-1/2 top-[34%] rounded-[50%] border border-[#bcd4ff]/40"
          style={{ width: 40, height: 14, marginLeft: -20, animation: `kg-ripple 6s ease-out ${-i * 2}s infinite` }}
        />
      ))}
    </div>
  )
}

function Station({ st, S, onLook, onPyr, onFocus }) {
  const it = art(st.id)
  const common = { onFocus: () => onFocus(st), className: 'group relative block text-left outline-none' }
  let body = null
  if (st.kind === 'podium') {
    body = (
      <button type="button" onClick={() => onLook(st.id)} aria-label={`${st.label}. Look closer.`} {...common}>
        <Dot />
        <Stand name={st.stand} w={st.sw * S} oh={st.oh * S}>
          <img
            src={it.views[0]}
            alt=""
            draggable={false}
            className="select-none object-contain drop-shadow-[0_14px_16px_rgba(0,0,0,.6)] transition-transform duration-500 group-hover:-translate-y-1"
            style={{ height: st.oh * S, maxWidth: 'none' }}
          />
        </Stand>
      </button>
    )
  } else if (st.kind === 'case') {
    body = (
      <button type="button" onClick={() => onLook(st.id)} aria-label={`${st.label}. Look closer.`} {...common}>
        <Dot />
        <GlassCase item={it} oh={st.oh} S={S} />
      </button>
    )
  } else if (st.kind === 'pyramid') {
    const sw = 340 * S
    const sh = sw / STANDS['granite-front'].ar
    body = (
      <button type="button" onClick={onPyr} aria-label="A Meroë pyramid, in 3D. Look closer." {...common}>
        <Dot />
        <div className="relative" style={{ width: sw, height: sh * 0.9 + 300 * S }}>
          <img src="/media/museum/gal/stands__granite-front.webp" alt="" draggable={false} className="absolute bottom-0 left-0 select-none" style={{ width: sw, height: sh }} />
          <div className="pointer-events-none absolute left-1/2 -translate-x-1/2" style={{ width: 300 * S, bottom: sh * 0.9 - 80 * S }}>
            <KushPyramid size={175 * S} hint={false} />
          </div>
        </div>
      </button>
    )
  } else if (st.kind === 'wall') {
    const fw = 250 * S
    const fh = 310 * S
    body = (
      <button type="button" onClick={() => onLook(st.id)} aria-label={`${st.label}. Look closer.`} {...common}>
        <Dot />
        <div className="relative" style={{ width: 330 * S, height: 400 * S }}>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(90deg,#4a3320,#6b4a2c 45%,#4a3320)', boxShadow: '0 20px 30px rgba(0,0,0,.6)' }} />
          <div className="absolute inset-x-0 top-0 h-[14px]" style={{ background: 'linear-gradient(#c9a24b,#8a6a2c)' }} />
          <div className="absolute inset-x-0 bottom-0 h-[10px] bg-[#241709]" />
          <div className="absolute left-1/2 -translate-x-1/2" style={{ top: 38 * S }}>
            <PhotoFrame w={fw} h={fh} frame="port-dark">
              <div className="flex h-full w-full items-center justify-center" style={{ background: 'radial-gradient(ellipse at 50% 40%, #3b2a1a, #120b07)' }}>
                <img src={it.views[0]} alt="" draggable={false} className="max-h-[92%] max-w-[92%] select-none object-contain" />
              </div>
            </PhotoFrame>
          </div>
        </div>
      </button>
    )
  }
  const label = (
    <div className="pointer-events-none absolute left-1/2 top-full z-[3] -translate-x-1/2 text-center" style={{ width: Math.max(220, st.w) * S * 0.8, marginTop: st.kind === 'pyramid' ? 52 * S : 12 }}>
      <p className="font-serif text-[15px] font-semibold leading-tight text-[#f6e9cd]" style={{ textShadow: '0 2px 8px #000' }}>
        {st.label}
      </p>
      <p className="mt-0.5 text-[12px] leading-snug text-[#f1e3c6]/80" style={{ textShadow: '0 2px 8px #000' }}>
        {st.sub}
      </p>
    </div>
  )
  return (
    <>
      <Glow />
      {st.kind === 'pyramid' && <Pool S={S} />}
      <div
        className="relative"
        style={{ WebkitBoxReflect: st.kind === 'pyramid' ? 'below 4px linear-gradient(transparent 35%, rgba(255,255,255,.5))' : 'below 2px linear-gradient(transparent 62%, rgba(255,255,255,.26))' }}
      >
        {body}
      </div>
      {label}
    </>
  )
}

export default function KushGallery() {
  const navigate = useNavigate()
  const root = useRef(null)
  const cam = useRef({ x: 0, t: 0, max: 0, vw: 1000 })
  const drag = useRef({ down: false, moved: false, sx: 0, lx: 0 })
  const [look, setLook] = useState(null)
  const [pyr, setPyr] = useState(false)
  const [walked, setWalked] = useState(false)
  const [dim, setDim] = useState({ w: window.innerWidth, h: window.innerHeight })
  const goStory = (at) => navigate(story(at))
  const open = look ? art(look) : null
  const S = Math.max(0.6, Math.min(1.15, dim.h / 820))
  const FLOOR = Math.round(dim.h * 0.23)
  const maxCam = Math.max(0, WORLD * S - dim.w)
  cam.current.max = maxCam
  cam.current.vw = dim.w
  const go = (t) => {
    cam.current.t = Math.max(0, Math.min(cam.current.max, t))
    if (cam.current.t > 20) setWalked(true)
  }

  useEffect(() => {
    const ov = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const rs = () => setDim({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', rs)
    let raf = 0
    const tick = () => {
      const c = cam.current
      const d = c.t - c.x
      if (Math.abs(d) > 0.2) {
        c.x += d * 0.12
        root.current?.style.setProperty('--cx', c.x.toFixed(1) + 'px')
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      document.body.style.overflow = ov
      window.removeEventListener('resize', rs)
      cancelAnimationFrame(raf)
    }
  }, [])
  const busy = !!(look || pyr)
  useEffect(() => {
    const k = (e) => {
      if (busy) return
      if (e.key === 'ArrowRight') go(cam.current.t + 300)
      else if (e.key === 'ArrowLeft') go(cam.current.t - 300)
      else if (e.key === 'Escape') navigate('/museum')
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const onWheel = (e) => {
    if (busy) return
    go(cam.current.t + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY))
  }
  const dn = (e) => {
    if (busy) return
    drag.current = { down: true, moved: false, sx: e.clientX, lx: e.clientX }
  }
  const mv = (e) => {
    const d = drag.current
    if (!d.down) return
    if (!d.moved && Math.abs(e.clientX - d.sx) > 7) d.moved = true
    if (d.moved) {
      go(cam.current.t - (e.clientX - d.lx))
      cam.current.x = cam.current.t + (cam.current.x - cam.current.t) * 0.4
    }
    d.lx = e.clientX
  }
  const up = () => {
    const d = drag.current
    d.down = false
    if (d.moved) setTimeout(() => (d.moved = false), 60)
  }
  const focusSt = (st) => go(st.x * S + (st.w * S) / 2 - dim.w / 2)
  const jump = (id) => {
    const st = STATIONS.find((x) => x.era === id)
    if (st) go(st.x * S - 40)
  }

  const layerW = (f) => dim.w + maxCam * f
  const lay = (f) => ({ transform: `translate3d(calc(var(--cx, 0px) * ${-f}), 0, 0)`, willChange: 'transform' })
  const eraStart = ERAS_ROOM.map((e) => ({ ...e, st: STATIONS.find((s) => s.era === e.id) }))

  return (
    <main
      ref={root}
      className="fixed inset-0 z-[30] select-none overflow-hidden text-[#f1e3c6]"
      style={{ background: 'linear-gradient(180deg,#040816 0%,#0b1630 38%,#1a2447 62%,#3a2a3a 76%,#120b07 100%)', touchAction: 'none', '--cx': '0px' }}
      aria-label="Nubia and Kush courtyard"
      onWheel={onWheel}
      onPointerDown={dn}
      onPointerMove={mv}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={(e) => {
        if (drag.current.moved) {
          e.stopPropagation()
          e.preventDefault()
        }
      }}
    >
      <style>{`@keyframes kg-pulse{0%,100%{transform:translateX(-50%) scale(1);opacity:.95}50%{transform:translateX(-50%) scale(1.35);opacity:.55}}@keyframes kg-ripple{0%{transform:scale(1);opacity:.7}100%{transform:scale(14);opacity:0}}@keyframes kg-sway{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}}@keyframes kg-tw{0%,100%{opacity:var(--o)}50%{opacity:.15}}@keyframes kg-nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(10px)}}@media (prefers-reduced-motion: reduce){.kg-anim{animation:none!important}}`}</style>

      {/* the night sky */}
      <Optional src="/media/kush/room/sky.webp" className="absolute inset-0 h-full w-full object-cover object-top" />
      <div className="pointer-events-none absolute inset-0" style={lay(0.015)}>
        {STARS.map((s, i) => (
          <span
            key={i}
            className="kg-anim absolute rounded-full bg-[#fff6e0]"
            style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, '--o': s.o, opacity: s.o, animation: `kg-tw ${s.d}s ease-in-out ${-i}s infinite` }}
          />
        ))}
        <span
          className="absolute rounded-full"
          style={{ left: '72%', top: '11%', width: 54, height: 54, background: 'radial-gradient(circle at 38% 38%, #fffbe8, #e9dcb4 70%)', boxShadow: '0 0 46px 14px rgba(255,240,200,.28)' }}
        />
      </div>
      <div
        className="pointer-events-none absolute inset-x-0"
        style={{ bottom: FLOOR + 60, height: 220, background: 'radial-gradient(ellipse 80% 100% at 50% 100%, rgba(214,130,90,.28), transparent 70%)' }}
      />

      {/* the pyramids of Meroë, far off */}
      <div className="pointer-events-none absolute left-0" style={{ bottom: FLOOR + 40, ...lay(0.05) }}>
        <div className="relative" style={{ width: layerW(0.05), height: 150 }}>
          <FarPyramids w={layerW(0.05)} />
        </div>
      </div>
      <div className="pointer-events-none absolute left-0" style={{ bottom: FLOOR + dim.h * 0.5 - 40, ...lay(0.12) }}>
        <div className="relative" style={{ width: layerW(0.12), height: 140 }}>
          <Dunes w={layerW(0.12)} fill="#1d1830" amp={22} seed={1} />
          <Tiled src="/media/kush/room/dunes.webp" h={190} w={layerW(0.12)} />
        </div>
      </div>

      {/* the colonnade, behind the displays */}
      <div className="pointer-events-none absolute left-0" style={{ bottom: FLOOR, ...lay(0.5) }}>
        <div className="relative" style={{ width: layerW(0.5), height: dim.h * 0.5 }}>
          <Tiled src="/media/kush/room/colonnade.webp" h={dim.h * 0.5} w={layerW(0.5)} />
        </div>
      </div>

      {/* the floor */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{
          height: FLOOR,
          backgroundImage: 'repeating-linear-gradient(90deg, rgba(255,214,150,.07) 0 2px, transparent 2px 160px), linear-gradient(#3f2e20 0%, #24170f 60%, #120b07 100%)',
          backgroundPositionX: 'calc(var(--cx, 0px) * -1)',
          boxShadow: 'inset 0 4px 0 rgba(201,162,75,.4)',
        }}
      />

      {/* the displays, walking speed */}
      <div className="absolute left-0 top-0 h-full" style={{ width: WORLD * S, ...lay(1) }}>
        {eraStart.map((e) => (
          <div key={e.id} className="pointer-events-none absolute top-[50px] z-[5]" style={{ left: e.st.x * S - 170, width: 160 * S }}>
            <div className="mx-auto h-[70px] w-[2px] bg-[#c9a24b]/70" style={{ height: 36 }} />
            <div
              className="px-3 pb-6 pt-3 text-center"
              style={{ background: 'linear-gradient(#5a1f2a,#3a121b)', clipPath: 'polygon(0 0,100% 0,100% 86%,50% 100%,0 86%)', borderTop: '3px solid #c9a24b' }}
            >
              <p className="font-serif text-[17px] font-semibold leading-tight text-[#f6e9cd]">{e.name}</p>
              <p className="mt-1 text-[11.5px] leading-snug text-[#f1e3c6]/85">{e.years}</p>
            </div>
          </div>
        ))}
        {STATIONS.map((st) => (
          <div key={st.id} className="absolute" style={{ left: st.x * S, bottom: FLOOR - 14, width: st.w * S }}>
            {st.kind === 'plaque' ? (
              <div className="absolute bottom-0 left-0" style={{ width: st.w * S }}>
                <h1 className="font-[family-name:var(--font-impact)] text-[clamp(2rem,6vw,3.4rem)] uppercase leading-none tracking-[0.04em]" style={{ textShadow: '0 3px 18px #000' }}>
                  Nubia and Kush
                </h1>
                <p className="mt-3 max-w-[22ch] font-serif text-[19px] leading-snug" style={{ textShadow: '0 2px 10px #000' }}>
                  Walk down the river, forward in time.
                </p>
                <p className="mt-3 max-w-[30ch] text-[13.5px] leading-snug text-[#f1e3c6]/85" style={{ textShadow: '0 2px 8px #000' }}>
                  Tap any object to look closer. From there, each one opens its own chapter of the story.
                </p>
                <p className="mt-6 text-[13px]" style={{ color: GOLD }}>
                  Drag sideways, scroll, or use the arrows to walk
                </p>
              </div>
            ) : (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
                <Station st={st} S={S} onLook={setLook} onPyr={() => setPyr(true)} onFocus={focusSt} />
                <span
                  className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%]"
                  style={{ bottom: -10, width: st.w * S * 0.7, height: 16, background: 'radial-gradient(ellipse, rgba(0,0,0,.65), transparent 70%)' }}
                />
              </div>
            )}
          </div>
        ))}
      </div>

      {/* hanging lanterns, close to the viewer: they drift a little faster than the displays */}
      <div className="pointer-events-none absolute left-0 top-0 z-[5] overflow-visible" style={lay(1.25)} aria-hidden="true">
        {Array.from({ length: Math.ceil(layerW(1.25) / (560 * S)) }, (_, i) => {
          const a = i % 2 === 0
          const sc = [0.5, 0.42, 0.58, 0.46][i % 4]
          const w = (a ? 200 : 180) * sc * S
          return (
            <div
              key={i}
              className="kg-anim absolute top-0"
              style={{ left: 260 * S + i * 560 * S, width: w, transformOrigin: '50% 0', animation: `kg-sway ${5 + (i % 3)}s ease-in-out ${-i * 1.7}s infinite` }}
            >
              <span
                className="absolute left-1/2 rounded-full mix-blend-screen"
                style={{ top: '62%', width: w * 3.2, height: w * 3.2, marginLeft: -w * 1.6, marginTop: -w * 1.2, background: 'radial-gradient(circle, rgba(255,190,110,.32), transparent 65%)' }}
              />
              <img src={`/media/kush/room/lantern-${a ? 'a' : 'b'}.webp`} alt="" draggable={false} className="relative block w-full" style={{ marginTop: -(110 + (i % 3) * 40) * S }} />
            </div>
          )
        })}
      </div>

      {/* instructions and controls: always on screen */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center px-4 pt-3">
        <p className="rounded-full bg-[#06091a]/70 px-4 py-2 text-center text-[13px] backdrop-blur">Drag sideways, scroll, or use the arrows to walk. Tap an object to look closer.</p>
      </div>
      {!walked && (
        <div
          className="kg-anim pointer-events-none absolute right-4 z-10 rounded-full px-4 py-2 text-sm font-semibold text-[#120b07]"
          style={{ top: '46%', background: GOLD, animation: 'kg-nudge 1.6s ease-in-out infinite' }}
        >
          Walk this way ›
        </div>
      )}
      <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-between gap-2 px-3" onPointerDown={(e) => e.stopPropagation()}>
        <Link to="/museum" className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 px-4 text-sm backdrop-blur">
          <span className="hidden sm:inline">Back to the hall</span>
          <span className="sm:hidden">Hall</span>
        </Link>
        <div className="flex max-w-[46vw] sm:max-w-[52vw] gap-1.5 overflow-x-auto [scrollbar-width:none]" role="group" aria-label="Jump to a chapter of the room">
          {ERAS_ROOM.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => jump(e.id)}
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-[#c9a24b]/45 bg-[#0c0b10]/85 px-3 text-[13px] backdrop-blur"
            >
              {e.name}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => go(cam.current.t - 320)} aria-label="Walk back" className="h-[44px] w-[44px] rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg">
            ‹
          </button>
          <button type="button" onClick={() => go(cam.current.t + 320)} aria-label="Walk forward" className="h-[44px] w-[44px] rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg">
            ›
          </button>
        </div>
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
