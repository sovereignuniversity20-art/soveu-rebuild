import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { rng } from './museumArt'
import SkyDeck from './SkyDeck'
import AlmanacBook from './AlmanacBook'

/* The Melanated Cosmos gallery: a curved navy room you walk along.
 * It is real 3D (CSS perspective), not a flat picture:
 *   - the wall is a ring of narrow panels, so it bends away from you
 *   - each frame hangs about 36px in front of the wall, with a shadow and a
 *     pool of warm light on the wall behind it, so it reads as off the wall
 *   - dragging, scrolling or the arrow keys walk you along the wall, and the
 *     camera drifts a little with your pointer so the depth shows
 * The room is a closed ring: keep going and you come back to the start. */

const BASE = '/media/museum/sky/'
const P = 1100 // perspective
const R = 1800 // wall radius
const NEAR = 950 // camera to the wall in front of you
const STEP = 2 // degrees per wall panel
const EYE_TOP = -560
const EYE_BOT = 330
const OFF = 36 // how far a frame stands off the wall
const PX_PER_DEG = (R * Math.PI) / 180 // wall pixels per degree

/* Everything on the wall, in the order of the story. Going right (right arrow, or a swipe from
 * left to right) walks you to the next work on your right, and the room is a ring, so it loops.
 * kind: intro (Begin here), frame, disc (a round mounted artifact), table (a real book on a table),
 * statue (a cut-out object on a stand).
 * station: where the slideshow opens when the work is clicked (a station or a slide key). */
const OB = '/media/museum/objects/'
const PP = '/media/museum/people/'
const AL = '/media/museum/banneker/book/'
const TD = '/media/museum/timbuktu/docs/'
const GAL = new Set([
  '/media/museum/stands/granite-angle.webp',
  '/media/museum/stands/carved.webp',
  '/media/museum/stands/granite-front.webp',
  '/media/museum/stands/column.webp',
  '/media/museum/banneker/book/p01.webp',
  '/media/museum/objects/imina-na-detail.webp',
  '/media/museum/objects/imina-na.webp',
  '/media/museum/objects/satimbe.webp',
  '/media/museum/sky/ghana-scene.webp',
  '/media/museum/sky/sirius-hubble.webp',
  '/media/museum/sky/sky-night.webp',
  '/media/museum/sky/timbuktu-scene.webp',
  '/media/museum/sky/zodiac-ring.webp',
  '/media/museum/timbuktu/docs/calc-numbers.webp',
  '/media/museum/timbuktu/docs/stars-portend.webp',
])
/* Phones (no hover) skip the blur and drop-shadow filters: on iPhones they cost a large off-screen buffer per frame and can crash the tab. */
const TOUCH = typeof window !== 'undefined' && !!window.matchMedia?.('(hover: none)').matches
const g = (u) => (GAL.has(u) ? '/media/museum/gal/' + u.replace('/media/museum/', '').replaceAll('/', '__') : u)

/* Real carved frames (Midjourney), cut out and stretched around any picture with border-image. */
export const FR = {
  'square-chunky': { w: 1387, h: 1400, l: 402, t: 430, r: 397, b: 417 },
  round: { w: 1400, h: 1393, l: 331, t: 339, r: 329, b: 331 },
  'land-bleed': { w: 1400, h: 784, l: 229, t: 226, r: 227, b: 226 },
  'land-gold': { w: 1400, h: 804, l: 274, t: 259, r: 269, b: 255 },
  'port-cream': { w: 1130, h: 1400, l: 271, t: 277, r: 268, b: 280 },
  'port-dark': { w: 1099, h: 1400, l: 269, t: 277, r: 272, b: 276 },
  'square-herring': { w: 1397, h: 1400, l: 373, t: 375, r: 374, b: 368 },
}
export function PhotoFrame({ w, h, frame, round = false, children }) {
  const m = FR[frame]
  const avg = (m.l + m.r + m.t + m.b) / 4
  const k = round ? w / m.w : (0.15 * Math.min(w, h)) / avg
  const bl = m.l * k
  const bt = m.t * k
  const br = m.r * k
  const bb = m.b * k
  const url = `/media/museum/frames/${frame}.webp`
  return (
    <div className="relative" style={{ width: w, height: h }}>
      <div className="absolute overflow-hidden" style={{ left: bl - 3, top: bt - 3, right: br - 3, bottom: bb - 3, borderRadius: round ? '50%' : 0 }}>
        {children}
      </div>
      {round ? (
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: `url(${url})`, backgroundSize: '100% 100%' }} />
      ) : (
        <div
          className="pointer-events-none absolute inset-0 box-border"
          style={{ borderStyle: 'solid', borderWidth: `${bt}px ${br}px ${bb}px ${bl}px`, borderImage: `url(${url}) ${m.t} ${m.r} ${m.b} ${m.l} / ${bt}px ${br}px ${bb}px ${bl}px stretch` }}
        />
      )}
    </div>
  )
}

const WORKS = [
  { id: 'intro', frame: 'port-cream', kind: 'intro', phi: 0, w: 300, h: 400, title: 'Begin here', credit: 'The whole story, in order', station: 'intro' },

  /* Banneker and the sky he worked out */
  {
    id: 'banneker',
    frame: 'port-dark',
    kind: 'frame',
    phi: 22,
    w: 300,
    h: 400,
    src: BASE + 'banneker-portrait.webp',
    title: 'Imagined Banneker',
    credit: 'Not a portrait. No portraits exist.',
    station: 'banneker',
  },
  {
    id: 'almanac',
    kind: 'table',
    phi: 46,
    w: 640,
    ratio: 994 / 308,
    bookW: 340,
    bookH: 250,
    table: OB + 'table-almanac.webp',
    pages: [AL + 'p01.webp', AL + 'p02.webp'],
    title: 'Banneker’s almanac, 1792',
    credit: 'Real pages. Turn them.',
    book: 'almanac',
    station: 'ban-book',
  },
  {
    id: 'zodiac',
    frame: 'round',
    kind: 'disc',
    phi: 72,
    w: 430,
    h: 430,
    src: BASE + 'zodiac-ring.webp',
    title: 'The Dendera zodiac',
    credit: 'Engraving, Description de l’Egypte, 1822',
    station: 'dendera',
  },

  /* Timbuktu */
  {
    id: 'timbuktu',
    frame: 'land-gold',
    kind: 'frame',
    phi: 98,
    w: 500,
    h: 310,
    src: BASE + 'timbuktu-scene.webp',
    title: 'A star manual, Timbuktu, 1733',
    credit: 'Illustration, not a photograph. AI-assisted art by SoveU.',
    station: 'timbuktu',
  },
  {
    id: 'tb-book',
    kind: 'table',
    phi: 124,
    w: 600,
    ratio: 842 / 201,
    bookW: 300,
    bookH: 235,
    table: OB + 'table-timbuktu.webp',
    pages: [TD + 'calc-numbers.webp', TD + 'stars-portend.webp'],
    title: 'Manuscripts from Timbuktu',
    credit: 'Real pages. Turn them.',
    book: 'timbuktu',
    station: 'tk-docs',
  },

  /* Ghana */
  { id: 'ghana', frame: 'land-bleed', kind: 'frame', phi: 152, w: 500, h: 310, src: BASE + 'ghana-scene.webp', title: 'The dish at Kuntunse, Ghana', credit: '', station: 'ghana' },

  /* Sirius, the Dogon, and the objects of the tradition standing together */
  {
    id: 'sirius',
    frame: 'square-chunky',
    kind: 'frame',
    phi: 178,
    w: 340,
    h: 340,
    src: BASE + 'sirius-hubble.webp',
    title: 'Sirius and its companion',
    credit: 'Hubble image. NASA, ESA, H. Bond (STScI), M. Barstow (Univ. of Leicester)',
    station: 'sirius',
  },
  {
    id: 'nommo-raised',
    kind: 'statue',
    phi: 200,
    h: 250,
    ar: 154 / 705,
    stand: 'column',
    standW: 46,
    title: 'Nommo figure with raised arms',
    credit: 'Mopti Region, Mali. The Metropolitan Museum of Art.',
    station: 'sirius',
    views: [{ src: OB + 'nommo-raised.webp', alt: 'A small carved Nommo figure with both arms raised.' }],
  },
  {
    id: 'satimbe',
    kind: 'statue',
    phi: 218,
    h: 346,
    ar: 507 / 1196,
    stand: 'carved',
    standW: 300,
    title: 'Face mask with female figure (satimbe)',
    credit: 'Dogon-style, Mali. The Cleveland Museum of Art.',
    station: 'sirius',
    views: [{ src: OB + 'satimbe.webp', alt: 'A tall carved wooden mask with a standing female figure above it, her arms raised.' }],
  },
  {
    id: 'imina-na',
    kind: 'statue',
    phi: 236,
    h: 410,
    ar: 84 / 1064,
    stand: 'granite-front',
    standW: 260,
    title: 'Imina Na (Great Mask)',
    credit: 'Bandiagara Escarpment, Mali. The Metropolitan Museum of Art.',
    station: 'sirius',
    views: [
      { src: OB + 'imina-na.webp', alt: 'A very tall carved wooden mask painted in bands of red, black and white, shown whole.' },
      { src: OB + 'imina-na-detail.webp', alt: 'The lower part of the Imina Na mask close up: a carved face with square eyeholes and a seated figure above it.' },
    ],
  },
  {
    id: 'nommo-female',
    kind: 'statue',
    phi: 254,
    h: 360,
    ar: 205 / 824,
    stand: 'granite-angle',
    standW: 280,
    title: 'Standing female figure of a Nommo',
    credit: 'Southern Cliff, Mali. Brooklyn Museum.',
    station: 'sirius',
    views: [{ src: OB + 'nommo-female.webp', alt: 'A tall, slim carved figure seen from the side, one arm raised, standing on a small black base.' }],
  },

  /* People keeping the record now: real photographs */
  {
    id: 'isler',
    frame: 'port-dark',
    kind: 'frame',
    phi: 282,
    w: 290,
    h: 380,
    src: PP + 'jedidah-isler.webp',
    title: 'Jedidah Isler',
    credit: 'Blazars. Photo: NASA/Joel Kowsky',
    station: 'peo-1',
  },
  {
    id: 'prescod',
    frame: 'port-dark',
    kind: 'frame',
    phi: 304,
    w: 290,
    h: 380,
    src: PP + 'chanda-prescod-weinstein.webp',
    title: 'Chanda Prescod-Weinstein',
    credit: 'Dark matter. Photo: Library of Congress',
    station: 'peo-1',
  },
  {
    id: 'shields',
    frame: 'port-dark',
    kind: 'frame',
    phi: 326,
    w: 290,
    h: 380,
    src: PP + 'aomawa-shields-c.webp',
    pos: '0% 50%',
    title: 'Aomawa Shields',
    credit: 'Planets and their climates. Photo: NASA',
    station: 'peo-2',
  },
  {
    id: 'brown',
    frame: 'port-dark',
    kind: 'frame',
    phi: 348,
    w: 290,
    h: 380,
    src: PP + 'beth-brown.webp',
    title: 'Beth Brown',
    credit: 'X-ray galaxies. Photo: NASA/Jay S. Friedlander',
    station: 'peo-2',
  },
]
WORKS.forEach((w) => {
  if (w.kind === 'statue') w.w = w.h * w.ar
  if (w.kind === 'intro' || w.kind === 'frame' || w.kind === 'disc') w.open = { deck: true }
  else if (w.kind === 'table') w.open = { book: w.book }
  else w.open = { look: w.id }
})

/* The stands. feet = how far down the picture the object's feet sit (0 to 1). */
const STANDS = {
  column: { ar: 292 / 1445, feet: 0.025 },
  'granite-front': { ar: 1294 / 330, feet: 0.1 },
  'granite-angle': { ar: 1298 / 467, feet: 0.22 },
  carved: { ar: 1143 / 270, feet: 0.1 },
}

/* Look at one object from every side. Left to right moves to the next view. */
function Turntable({ item, onClose, onContinue }) {
  const [i, setI] = useState(0)
  const [sx, setSx] = useState(null)
  const n = item.views.length
  const fwd = () => setI((v) => Math.min(n - 1, v + 1))
  const back = () => setI((v) => Math.max(0, v - 1))
  useEffect(() => {
    const key = (e) => {
      if (e.key === 'ArrowRight') fwd()
      else if (e.key === 'ArrowLeft') back()
      else if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  })
  return (
    <div
      className="fixed inset-0 z-[80] flex flex-col items-center justify-center overflow-hidden bg-[#05060d] px-3 text-[#f1e6cf]"
      role="dialog"
      aria-modal="true"
      aria-label={`${item.title}. Look at it closely.`}
      onPointerDown={(e) => !e.target.closest('button,a') && setSx(e.clientX)}
      onPointerUp={(e) => {
        if (sx === null) return
        const dx = e.clientX - sx
        if (dx > 60) fwd()
        else if (dx < -60) back()
        setSx(null)
      }}
    >
      <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 38%, rgba(255,205,130,0.22), transparent 60%)' }} />
      <div className="relative flex w-full max-w-3xl items-end justify-center" style={{ height: '58svh' }}>
        {item.views.map((v, k) => (
          <img
            key={v.src}
            src={v.src}
            alt={v.alt}
            draggable={false}
            className="absolute bottom-0 max-h-full max-w-full select-none object-contain transition-opacity duration-500"
            style={{ opacity: k === i ? 1 : 0, filter: 'drop-shadow(0 20px 28px rgba(0,0,0,0.6))' }}
          />
        ))}
      </div>
      <p className="relative mt-3 text-center font-serif text-xl md:text-2xl">{item.title}</p>
      <p className="relative mt-1 max-w-xl text-center text-sm text-[#f1e6cf]/75">{item.credit}</p>
      {n > 1 && (
        <div className="relative mt-2 flex items-center gap-4">
          <button
            type="button"
            onClick={back}
            disabled={i === 0}
            aria-label="Previous view"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/60 text-lg disabled:opacity-30"
          >
            ‹
          </button>
          <span className="min-w-[7rem] text-center text-sm text-[#e7b95a]">{`View ${i + 1} of ${n}`}</span>
          <button
            type="button"
            onClick={fwd}
            disabled={i === n - 1}
            aria-label="Next view"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/60 text-lg disabled:opacity-30"
          >
            ›
          </button>
        </div>
      )}
      <div className="relative mt-3 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-6 text-sm hover:bg-white/5">
          Back to the gallery
        </button>
        <button type="button" onClick={onContinue} className="inline-flex min-h-[44px] items-center rounded-full bg-[#f0b24c] px-6 text-sm font-semibold text-[#120d04] hover:brightness-110">
          Continue the story
        </button>
      </div>
    </div>
  )
}

const FRAME_CY = -90 // vertical centre of every frame, relative to eye level
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const N = WORKS.length
const wrapIdx = (i) => ((i % N) + N) % N
const circ = (a, b) => Math.abs(((((a - b) % 360) + 540) % 360) - 180) // shortest distance between two angles

export default function MuseumGallery() {
  const { user, loading } = useAuth()
  const [params] = useSearchParams()
  // Everyone can walk the room. Signed-out visitors get a preview of the first stop; a free Origins account opens the rest.
  const member = !!user || (import.meta.env.DEV && params.get('preview') === 'scholar')
  const [gate, setGate] = useState(false)
  const [idx, setIdx] = useState(0)
  const [deck, setDeck] = useState(null) // { mode, station } while the slideshow is open
  const [book, setBook] = useState(false) // false, or which book is open
  const [look, setLook] = useState(null) // the object being looked at closely
  const [veil, setVeil] = useState(false) // fade to black between the room and a viewer
  const [scale, setScale] = useState(1)
  const scene = useRef(null)
  const world = useRef(null)
  const panelEls = useRef(null)
  const tapRef = useRef(null)
  const idxNow = useRef(0)
  const st = useRef({ theta: 0, target: 0, drag: null, moved: false, opening: false })
  idxNow.current = idx
  const busy = !!deck || !!book || !!look || veil
  const [hover, setHover] = useState(null)

  const panels = useMemo(() => Array.from({ length: 180 }, (_, n) => n * STEP), [])
  const dust = useMemo(() => {
    const r = rng(23)
    return Array.from({ length: 36 }, () => ({ a: r() * 360, y: -480 + r() * 760, s: 1.5 + r() * 2.5, d: 14 + r() * 18, t: r() * 20 }))
  }, [])

  /* Walk to work i. dir 1 = keep going right, -1 = keep going left, 0 = the short way. */
  const goTo = useCallback((i, dir = 0) => {
    const n = wrapIdx(i)
    const s = st.current
    const base = WORKS[n].phi
    let t = base + 360 * Math.round((s.target - base) / 360)
    if (dir > 0) while (t < s.target - 1) t += 360
    if (dir < 0) while (t > s.target + 1) t -= 360
    setIdx(n)
    s.target = t
  }, [])

  const withVeil = useCallback((fn, ms = 450) => {
    setVeil(true)
    window.setTimeout(() => {
      fn()
      window.setTimeout(() => setVeil(false), 140)
    }, ms)
  }, [])

  /* Step up to a work, then fade to black and open it. */
  const activate = useCallback(
    (i) => {
      if (busy || st.current.opening) return
      goTo(i)
      if (!member && i !== 0) {
        setGate(true)
        return
      }
      st.current.opening = true
      window.setTimeout(() => {
        withVeil(() => {
          const w = WORKS[i]
          if (!member) setDeck({ mode: 'preview', station: 'intro' })
          else if (w.open.book) setBook(w.open.book)
          else if (w.open.look) setLook(w.open.look)
          else setDeck({ mode: 'story', station: w.station })
          st.current.opening = false
        })
      }, 500)
    },
    [busy, goTo, member, withVeil]
  )
  tapRef.current = () => activate(idxNow.current)
  const closeAll = useCallback(() => {
    withVeil(() => {
      setDeck(null)
      setBook(false)
      setLook(null)
    }, 400)
  }, [withVeil])
  const continueTo = useCallback(
    (station) => {
      withVeil(() => {
        setBook(false)
        setLook(null)
        setDeck({ mode: 'story', station })
      }, 400)
    },
    [withVeil]
  )

  /* The room is locked in the window and never scrolls. */
  /* Rooms are locked: no pinch zoom. Zooming a big 3D scene on a phone can make the browser run out of memory. */
  useEffect(() => {
    const m = document.querySelector('meta[name=viewport]')
    const prev = m?.getAttribute('content')
    m?.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
    return () => {
      if (m && prev) m.setAttribute('content', prev)
    }
  }, [])
  /* Hold the room on a dark screen until its art is decoded (2026-12-20, Hero: the
   * tables rendered late, after everything else). Gives up after a few seconds so a
   * missing file can never keep the room closed. */
  const [artReady, setArtReady] = useState(false)
  useEffect(() => {
    let dead = false
    const urls = new Set()
    WORKS.forEach((w) => {
      ;[w.src, w.table, w.frame && `/media/museum/frames/${w.frame}.webp`, w.stand && `/media/museum/stands/${w.stand}.webp`, ...(w.pages || []), ...(w.views || []).map((v) => v.src)]
        .filter(Boolean)
        .forEach((u) => urls.add(g(u)))
    })
    const one = (u) =>
      new Promise((res) => {
        const im = new Image()
        im.decoding = 'async'
        im.src = u
        const done = () => res()
        if (im.decode) im.decode().then(done, done)
        else {
          im.onload = done
          im.onerror = done
        }
      })
    const t = setTimeout(() => !dead && setArtReady(true), 6000)
    Promise.all([...urls].map(one)).then(() => {
      if (!dead) setArtReady(true)
    })
    return () => {
      dead = true
      clearTimeout(t)
    }
  }, [])
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const el = scene.current
    if (!el) return
    const measure = () => el.clientWidth > 0 && setScale(clamp(Math.min(el.clientWidth / 1250, el.clientHeight / 860), 0.5, 1.05))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [loading])

  /* The only movement is turning along the wall. */
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const s = st.current
    panelEls.current = Array.from(world.current?.querySelectorAll('.mg-panel') || [])
    const tick = () => {
      s.theta += (s.target - s.theta) * (reduce ? 1 : 0.085)
      if (world.current && panelEls.current) {
        const th = ((s.theta % 360) + 360) % 360
        panelEls.current.forEach((el) => {
          const a = Number(el.dataset.a)
          const d = Math.abs(((((a - th) % 360) + 540) % 360) - 180)
          const hide = d < 78 ? 'visible' : 'hidden'
          if (el.style.visibility !== hide) el.style.visibility = hide
        })
      }
      if (world.current) world.current.style.transform = `translateZ(${P - NEAR + R}px) rotateY(${s.theta.toFixed(3)}deg)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [loading])

  /* Walking by hand. Drag or swipe from right to left to go on to the next work. */
  useEffect(() => {
    const el = scene.current
    if (!el) return
    const s = st.current
    const pxPerDeg = () => PX_PER_DEG * scale * (P / NEAR) * 0.88
    const nearest = () => WORKS.reduce((b, w, i) => (circ(w.phi, s.target) < circ(WORKS[b].phi, s.target) ? i : b), 0)
    // forced: a short flick still moves one work, in the direction of the swipe
    const snap = (forced) => {
      const near = forced ?? nearest()
      setIdx(near)
      s.target += ((((WORKS[near].phi - s.target) % 360) + 540) % 360) - 180
    }
    const down = (e) => {
      if (e.button > 0) return
      s.drag = { x: e.clientX, theta: s.target, start: nearest() }
      s.moved = false
    }
    const move = (e) => {
      if (!s.drag && e.pointerType === 'mouse') {
        const b = e.target?.closest?.('.mg-frame-btn')
        setHover((h) => {
          if (!b) return h ? null : h
          const r = b.getBoundingClientRect()
          return { x: r.left + r.width / 2, y: Math.max(96, r.top - 10), i: Number(b.dataset.work) }
        })
      }
      if (s.drag && s.moved) setHover(null)
      if (!s.drag) return
      const dx = e.clientX - s.drag.x
      if (Math.abs(dx) > 6) s.moved = true
      if (s.moved) s.target = s.drag.theta - dx / pxPerDeg()
    }
    const up = (e) => {
      if (s.drag && s.moved) {
        // Swipe right to left goes on to the next work; left to right goes back.
        const dxTot = e.clientX - s.drag.x
        let forced
        if (nearest() === s.drag.start && Math.abs(dxTot) > 40) forced = wrapIdx(s.drag.start + (dxTot < 0 ? 1 : -1))
        snap(forced)
      } else if (s.drag && e.target && el.contains(e.target)) {
        // A tap on the work in the middle of the room opens it. Touch screens do not click 3D objects reliably.
        const r = el.getBoundingClientRect()
        const fx = (e.clientX - r.left) / r.width
        const fy = (e.clientY - r.top) / r.height
        if (fx > 0.18 && fx < 0.82 && fy > 0.2 && fy < 0.8) tapRef.current?.()
      }
      s.drag = null
      window.setTimeout(() => (s.moved = false), 0)
    }
    let wheelTimer = 0
    const wheel = (e) => {
      e.preventDefault()
      s.target += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.06
      window.clearTimeout(wheelTimer)
      wheelTimer = window.setTimeout(snap, 140)
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    el.addEventListener('wheel', wheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      el.removeEventListener('wheel', wheel)
      window.clearTimeout(wheelTimer)
    }
  }, [scale, loading, artReady])

  useEffect(() => {
    if (busy) return
    const key = (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        goTo(idx + 1, 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goTo(idx - 1, -1)
      } else if (e.key === 'Enter' && document.activeElement === document.body) activate(idx)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [idx, goTo, busy, activate])

  if (loading || !artReady) return <main className="fixed inset-0 bg-[#0b1426]" aria-busy="true" />

  const label = (w, top, z) => (
    <div className="pointer-events-none absolute text-center" style={{ left: -w.w / 2, width: w.w, top, transform: `translateZ(${z}px)` }}>
      <div
        className="mx-auto inline-block rounded-[3px] px-3 py-1.5"
        style={{ background: 'linear-gradient(#1b1510,#120d09)', border: '1px solid rgba(201,162,75,0.6)', boxShadow: '0 4px 14px rgba(0,0,0,0.5)' }}
      >
        <div className="font-serif text-[15px] leading-tight text-[#f1e6cf]">{w.title}</div>
        {w.credit && <div className="mt-0.5 max-w-[300px] text-[11px] leading-tight text-[#cdbfa0]">{w.credit}</div>}
      </div>
    </div>
  )

  return (
    <main className="fixed inset-0 z-[30] overflow-hidden bg-[#070d1b] text-[#f1e6cf]" aria-label="The Melanated Cosmos gallery">
      <style>{`
        @keyframes mg-dust { 0% { opacity: 0; transform: translateY(0) } 15% { opacity: .55 } 85% { opacity: .5 } 100% { opacity: 0; transform: translateY(-90px) } }
        @keyframes mg-glow { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
        .mg-panel { backface-visibility: hidden }
        .mg-frame-btn { cursor: pointer; background: none; border: 0; padding: 0; display: block }
        @media (hover: none) { .mg-touch-open { display: flex } }
        .mg-frame-btn:focus-visible { outline: 3px solid #e9bd6a; outline-offset: 6px }
        @media (prefers-reduced-motion: reduce) { .mg-dust, .mg-glow { animation: none !important; opacity: .4 } }
      `}</style>

      <div
        ref={scene}
        className="absolute inset-0 touch-pan-y select-none"
        style={{ perspective: P, perspectiveOrigin: '50% 46%', cursor: 'grab', display: busy ? 'none' : undefined, top: 'clamp(36px, 6vh, 64px)' }}
      >
        <div className="absolute left-1/2 h-0 w-0" style={{ top: 'calc(50% - 6px)', transformStyle: 'preserve-3d' }}>
          <div style={{ transformStyle: 'preserve-3d', transform: `scale(${scale})` }}>
            <div ref={world} style={{ transformStyle: 'preserve-3d' }}>
              {/* floor and ceiling */}
              <div
                className="absolute"
                style={{
                  left: -(R + 30),
                  top: -(R + 30),
                  width: (R + 30) * 2,
                  height: (R + 30) * 2,
                  transform: `translateY(${EYE_BOT}px) rotateX(90deg)`,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, #4a2f1c 0%, #33200f 45%, #1a0f07 72%, #080402 100%)',
                }}
              />
              <div
                className="absolute"
                style={{
                  left: -(R + 30),
                  top: -(R + 30),
                  width: (R + 30) * 2,
                  height: (R + 30) * 2,
                  transform: `translateY(${EYE_TOP}px) rotateX(90deg)`,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle, #0a1020 30%, #060a14 100%)',
                }}
              />

              {/* the wall, a ring of narrow panels */}
              {panels.map((a) => (
                <div
                  key={a}
                  className="mg-panel absolute"
                  data-a={a}
                  style={{
                    left: -32.5,
                    top: EYE_TOP,
                    width: 65,
                    height: EYE_BOT - EYE_TOP,
                    transform: `rotateY(${-a}deg) translateZ(${-R}px)`,
                    background: 'linear-gradient(180deg, #0a1428 0%, #14264a 38%, #172c52 62%, #0c1730 94%), #12223f',
                  }}
                >
                  <div className="absolute inset-x-0 bottom-0 h-[34px]" style={{ background: 'linear-gradient(#3a2415, #24150c)', borderTop: '2px solid #c9a24b' }} />
                  <div className="absolute inset-x-0 top-0 h-[10px]" style={{ background: 'linear-gradient(#caa04a, #8a6a2c)' }} />
                </div>
              ))}

              {dust.map((d, i) => (
                <span
                  key={i}
                  className="mg-dust absolute rounded-full"
                  aria-hidden="true"
                  style={{
                    left: -3,
                    top: d.y,
                    width: d.s,
                    height: d.s,
                    background: '#ffe9bd',
                    opacity: 0,
                    transform: `rotateY(${-d.a}deg) translateZ(${-(R - 260)}px)`,
                    animation: `mg-dust ${d.d}s linear ${-d.t}s infinite`,
                  }}
                />
              ))}

              {WORKS.map((w, i) => {
                const top = FRAME_CY - (w.h || 300) / 2
                const onClick = () => {
                  if (!st.current.moved) activate(i)
                }
                const lightW = w.kind === 'table' ? w.w : w.w
                return (
                  <div key={w.id} className="absolute" style={{ left: 0, top: 0, transformStyle: 'preserve-3d', transform: `rotateY(${-w.phi}deg)` }}>
                    {/* warm pool of light on the wall behind */}
                    <div
                      className="pointer-events-none absolute"
                      style={{
                        left: -lightW * 0.65,
                        top: top - 90,
                        width: lightW * 1.3,
                        height: (w.h || 300) + 260,
                        transform: `translateZ(${-R + 50}px)`,
                        background: 'radial-gradient(ellipse at 50% 40%, rgba(255,205,130,0.34), rgba(255,170,90,0.1) 50%, transparent 72%)',
                      }}
                    />

                    {(w.kind === 'frame' || w.kind === 'intro' || w.kind === 'disc') && (
                      <>
                        {/* shadow thrown on the wall */}
                        <div
                          className="absolute"
                          style={{
                            left: -w.w / 2 - 6,
                            top: top + 16,
                            width: w.w + 12,
                            height: w.h + 12,
                            transform: `translateZ(${-R + 22}px)`,
                            background: 'rgba(0,0,0,0.6)',
                            filter: TOUCH ? undefined : 'blur(16px)',
                            boxShadow: TOUCH ? '0 0 18px 10px rgba(0,0,0,0.5)' : undefined,
                            borderRadius: w.kind === 'disc' ? '50%' : 0,
                          }}
                        />
                        {/* thickness: dark slabs between the wall and the face */}
                        {[OFF - 6, OFF - 16, OFF - 26].map((z, n) => (
                          <div
                            key={n}
                            className="absolute"
                            style={{
                              left: -w.w / 2,
                              top,
                              width: w.w,
                              height: w.h,
                              background: `rgb(${28 - n * 4}, ${16 - n * 2}, ${9 - n})`,
                              borderRadius: w.kind === 'disc' ? '50%' : 0,
                              transform: `translateZ(${-R + z}px)`,
                            }}
                          />
                        ))}
                        <div className="absolute" style={{ left: -w.w / 2, top, width: w.w, height: w.h, transform: `translateZ(${-R + OFF}px)` }}>
                          <button type="button" data-work={i} className="mg-frame-btn" aria-label={`${w.title}. Open.`} onClick={onClick} style={{ borderRadius: w.kind === 'disc' ? '50%' : 0 }}>
                            {w.kind === 'frame' && (
                              <PhotoFrame w={w.w} h={w.h} frame={w.frame}>
                                <img src={g(w.src)} alt={w.title} draggable={false} className="h-full w-full select-none object-cover" style={{ maxWidth: 'none', objectPosition: w.pos }} />
                              </PhotoFrame>
                            )}
                            {w.kind === 'intro' && (
                              <PhotoFrame w={w.w} h={w.h} frame={w.frame}>
                                <img src={g(BASE + 'sky-night.webp')} alt="" draggable={false} className="absolute inset-0 h-full w-full select-none object-cover" style={{ maxWidth: 'none' }} />
                                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#05070f]/55 px-3 text-center">
                                  <span className="font-serif text-[14px] italic text-[#e7b95a]">Start here</span>
                                  <span className="mt-1 font-serif text-[24px] font-semibold leading-[1.05] text-[#f6ecd6]">The Melanated Cosmos</span>
                                  <span className="mt-3 text-[11px] leading-snug text-[#f1e6cf]/85">Six stops. One story. Tap to begin.</span>
                                </div>
                              </PhotoFrame>
                            )}
                            {w.kind === 'disc' && (
                              <PhotoFrame w={w.w} h={w.h} frame={w.frame} round>
                                <div className="h-full w-full" style={{ background: 'radial-gradient(circle, #1a1410 0%, #0a0806 100%)' }}>
                                  <img
                                    src={g(w.src)}
                                    alt="The Dendera zodiac, a round carved ceiling with a ring of figures around a central disc."
                                    draggable={false}
                                    className="h-full w-full select-none object-cover"
                                    style={{ mixBlendMode: 'screen', opacity: 0.95, maxWidth: 'none' }}
                                  />
                                </div>
                              </PhotoFrame>
                            )}
                          </button>
                        </div>
                        {label(w, top + w.h + (w.kind === 'disc' ? 44 : 24), -R + OFF - 4)}
                      </>
                    )}

                    {w.kind === 'table' && (
                      <>
                        {/* a table standing on the floor, with a real book open and upright on it */}
                        {(() => {
                          const zt = -(R - 150)
                          const tw = w.w
                          const th = tw / w.ratio
                          const topY = EYE_BOT - th
                          return (
                            <>
                              <div
                                className="pointer-events-none absolute"
                                style={{
                                  left: -tw * 0.62,
                                  top: EYE_BOT - 26,
                                  width: tw * 1.24,
                                  height: 52,
                                  transform: `translateZ(${zt - 2}px) rotateX(90deg)`,
                                  background: 'radial-gradient(ellipse, rgba(0,0,0,0.65), transparent 70%)',
                                }}
                              />
                              <img
                                src={g(w.table)}
                                alt=""
                                draggable={false}
                                className="pointer-events-none absolute select-none"
                                style={{ left: -tw / 2, top: topY, width: tw, height: th, maxWidth: 'none', transform: `translateZ(${zt}px)` }}
                              />
                              <button
                                type="button"
                                data-work={i}
                                className="mg-frame-btn absolute"
                                aria-label={`${w.title}. Turn the pages.`}
                                onClick={onClick}
                                style={{ left: -w.bookW / 2, top: topY + th * 0.08 - w.bookH, width: w.bookW, height: w.bookH, transform: `translateZ(${zt + 4}px)` }}
                              >
                                <span className="absolute inset-0 rounded-sm" style={{ background: '#d9cfb4', boxShadow: '0 0 0 4px #3a2315, 0 18px 24px rgba(0,0,0,0.5)' }} />
                                <img src={g(w.pages[0])} alt="" draggable={false} className="absolute left-1/2 top-[4%] h-[92%] w-[46%] -translate-x-[103%] rounded-sm object-cover object-top" />
                                <img src={g(w.pages[1])} alt="" draggable={false} className="absolute left-1/2 top-[4%] h-[92%] w-[46%] rounded-sm object-cover object-top" />
                                <span className="mg-glow absolute -inset-3 rounded-md" style={{ boxShadow: '0 0 40px 10px rgba(240,178,76,0.55)', animation: 'mg-glow 3s ease-in-out infinite' }} />
                              </button>
                              {label(w, EYE_BOT + 10, zt + 6)}
                            </>
                          )
                        })()}
                      </>
                    )}

                    {w.kind === 'statue' && (
                      <>
                        {/* a cut-out object standing free on its own stand, no frame, no wall behind it */}
                        {(() => {
                          const zt = -(R - 170)
                          const sp = STANDS[w.stand]
                          const sw = w.standW
                          const sh = sw / sp.ar
                          const standTop = EYE_BOT - sh
                          const feetY = standTop + sp.feet * sh
                          return (
                            <>
                              <div
                                className="pointer-events-none absolute"
                                style={{
                                  left: -Math.max(sw, 160) * 0.8,
                                  top: EYE_BOT - 30,
                                  width: Math.max(sw, 160) * 1.6,
                                  height: 60,
                                  transform: `translateZ(${zt - 2}px) rotateX(90deg)`,
                                  background: 'radial-gradient(ellipse, rgba(0,0,0,0.7), transparent 70%)',
                                }}
                              />
                              <img
                                src={g(`/media/museum/stands/${w.stand}.webp`)}
                                alt=""
                                draggable={false}
                                className="pointer-events-none absolute select-none"
                                style={{ left: -sw / 2, top: standTop, width: sw, height: sh, maxWidth: 'none', transform: `translateZ(${zt}px)` }}
                              />
                              <button
                                type="button"
                                data-work={i}
                                className="mg-frame-btn absolute"
                                aria-label={`${w.title}. Look closer.`}
                                onClick={onClick}
                                style={{
                                  left: -w.w / 2,
                                  top: feetY - w.h,
                                  width: w.w,
                                  height: w.h,
                                  transform: `translateZ(${zt + 4}px)`,
                                  filter: TOUCH ? undefined : 'drop-shadow(0 14px 18px rgba(0,0,0,0.55))',
                                }}
                              >
                                <img
                                  src={g(w.views[0].src)}
                                  alt={w.views[0].alt}
                                  draggable={false}
                                  className="block h-full w-full select-none object-contain object-bottom"
                                  style={{ maxWidth: 'none' }}
                                />
                              </button>
                              {label(w, EYE_BOT + 14, zt + 6)}
                            </>
                          )
                        })()}
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 52%, transparent 40%, rgba(0,0,0,0.7) 100%)' }} />
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-3 z-10 text-center md:top-4" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-2xl uppercase tracking-[0.06em] md:text-3xl">The Melanated Cosmos</h1>
        <p className="mt-1 px-6 text-sm leading-snug text-[#efe3c9]">
          Swipe, scroll or use arrow keys
          <br />
          to walk the room.
          <br />
          Tap a work to open it.
        </p>
      </div>

      {/* A hover balloon on a computer; a small button on touch screens, where there is no hover. */}
      {hover && !busy && (
        <div
          className="pointer-events-none fixed z-20 -translate-x-1/2 -translate-y-full rounded-full bg-[#f0b24c] px-4 py-2 text-[14px] font-semibold text-[#120d04] shadow-lg"
          style={{ left: hover.x, top: hover.y }}
        >
          {hover.i === 0 ? 'Begin the story' : `Open: ${WORKS[hover.i]?.title}`}
        </div>
      )}
      <div className="mg-touch-open absolute inset-x-0 bottom-5 z-10 hidden justify-center px-4">
        <button
          type="button"
          onClick={() => activate(idx)}
          aria-label={idx === 0 ? 'Begin the story' : `Open: ${WORKS[idx].title}`}
          className="inline-flex min-h-[44px] items-center rounded-full bg-[#f0b24c] px-6 text-[15px] font-semibold text-[#120d04] shadow-lg"
        >
          {idx === 0 ? 'Begin' : 'Open'}
        </button>
      </div>

      <div className="absolute bottom-5 left-4 z-10 flex gap-2">
        <Link to="/museum" className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 px-5 text-sm backdrop-blur">
          Back to the hall
        </Link>
        <Link to="/museum/cosmos/eclipse-watch" className="inline-flex min-h-[44px] items-center rounded-full border border-[#f0b24c]/70 bg-[#1a1208]/90 px-5 text-sm text-[#f0b24c] backdrop-blur">
          Eclipse Watch
        </Link>
      </div>

      <div className="absolute bottom-5 right-4 z-10 flex gap-2">
        <button
          type="button"
          onClick={() => goTo(idx - 1, -1)}
          aria-label="Previous work"
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg backdrop-blur"
        >
          ‹
        </button>
        <button
          type="button"
          onClick={() => goTo(idx + 1, 1)}
          aria-label="Next work"
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg backdrop-blur"
        >
          ›
        </button>
      </div>

      {gate && (
        <div
          className="absolute inset-x-3 bottom-20 z-20 mx-auto flex max-w-[640px] flex-col items-center gap-3 rounded-3xl border border-[#c9a24b]/60 bg-[#0c0b10]/95 px-5 py-4 text-center backdrop-blur"
          role="status"
        >
          <p className="text-[15px]">This stop opens with a free Origins account. You can still walk the whole room.</p>
          <span className="flex flex-wrap items-center justify-center gap-2">
            <Link to="/signup" className="inline-flex min-h-[44px] items-center rounded-full bg-[#e9bd6a] px-5 text-sm font-semibold text-[#1a1208]">
              Create a free account
            </Link>
            <Link to="/login" className="inline-flex min-h-[44px] items-center px-3 text-sm underline underline-offset-4">
              Sign in
            </Link>
            <button type="button" onClick={() => setGate(false)} className="inline-flex min-h-[44px] items-center px-3 text-sm underline underline-offset-4">
              Keep looking
            </button>
          </span>
        </div>
      )}
      {deck && <SkyDeck mode={deck.mode} station={deck.station} onClose={closeAll} />}
      {book && <AlmanacBook which={book} onClose={closeAll} onContinue={() => continueTo(WORKS.find((x) => x.book === book)?.station || 'banneker')} />}
      {look && <Turntable item={WORKS.find((x) => x.id === look)} onClose={closeAll} onContinue={() => continueTo('sirius')} />}
      <div className="pointer-events-none fixed inset-0 z-[95] bg-black" style={{ opacity: veil ? 1 : 0, transition: `opacity ${veil ? 0.45 : 0.7}s ease` }} aria-hidden="true" />
    </main>
  )
}
