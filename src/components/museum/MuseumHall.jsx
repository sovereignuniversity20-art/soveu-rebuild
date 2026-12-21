import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { useBlackFade } from '../../lib/BlackFadeContext'
import NavArrow from '../ui/NavArrow'
import { CosmosDoorArt, StuddedDoorArt, LatticeDoorArt, StarDoorArt, quadMatrix, rng } from './museumArt'

/* The Museum hallway. One warm earth-plaster corridor, drawn as layers so it
 * reads as an interior you could walk into:
 *   photo of the corridor  ->  four doors drawn in code  ->  door signs
 *   smoke drifting at three speeds  ->  lamp glows that each breathe on their
 *   own clock  ->  stars in the ceiling  ->  the near jars, which move more
 * than the wall behind them.
 * Everything is placed in a fixed 1600 by 896 stage that is scaled to cover
 * the screen, so each sign stays exactly over its door at every size.
 * Signed-out visitors can step into the Cosmos for a preview; a free Origins
 * account opens every stop. */

const W = 1600
const H = 896
const IMG = '/media/museum/hall/corridor-b.webp'

/* Wall lines of the corridor in the photo (floor line and a door-height line),
 * used to set each door in perspective. */
const yLeft = (x) => 595 + 0.57 * (745 - x)
const yRight = (x) => 595 + 0.56 * (x - 880)
const doorQuad = (x0, x1, yf, k = 1.5) => {
  const top = (x) => yf(x) - k * (yf(x) - 480)
  return [
    [x0, top(x0)],
    [x1, top(x1)],
    [x1, yf(x1)],
    [x0, yf(x0)],
  ]
}

const DOORS = [
  {
    id: 'cosmos',
    name: 'The Melanated Cosmos',
    rating: 'E',
    ratingWord: 'All ages',
    Art: CosmosDoorArt,
    img: '/media/museum/hall/door-cosmos.webp',
    imgRatio: 0.5077,
    w: 300,
    h: 500,
    quad: doorQuad(250, 425, yLeft),
    plaque: 214,
    open: true,
    note: 'Content note: discusses slavery.',
  },
  {
    id: 'medicine',
    name: 'Medicine',
    rating: 'T',
    ratingWord: 'Teen and up',
    Art: StuddedDoorArt,
    img: '/media/museum/hall/door-medicine.webp',
    imgRatio: 0.8181,
    w: 260,
    h: 480,
    quad: doorQuad(485, 580, yLeft),
    plaque: 150,
  },
  {
    id: 'medieval',
    name: 'Medieval Africa',
    rating: 'E',
    ratingWord: 'All ages',
    Art: LatticeDoorArt,
    img: '/media/museum/hall/door-medieval.webp',
    imgRatio: 0.6174,
    w: 260,
    h: 480,
    quad: doorQuad(1010, 1125, yRight),
    plaque: 150,
  },
  {
    id: 'kush',
    name: 'Nubia and Kush',
    rating: 'E',
    ratingWord: 'All ages',
    Art: StarDoorArt,
    img: '/media/museum/hall/door-kush.webp',
    imgRatio: 0.6667,
    w: 260,
    h: 480,
    quad: doorQuad(1215, 1400, yRight),
    plaque: 210,
  },
]

/* Candle and lamp positions in the photo, each with its own breathing speed. */
const LAMPS = [
  { x: 340, y: 636, r: 150, d: 2.7, o: 0 },
  { x: 580, y: 570, r: 110, d: 3.9, o: 1.1 },
  { x: 660, y: 546, r: 80, d: 2.2, o: 0.4 },
  { x: 868, y: 520, r: 70, d: 4.6, o: 2.1 },
  { x: 962, y: 545, r: 90, d: 3.3, o: 0.7 },
  { x: 1030, y: 568, r: 110, d: 5.1, o: 1.6 },
  { x: 1236, y: 610, r: 160, d: 3.0, o: 2.6 },
  { x: 796, y: 92, r: 90, d: 6.0, o: 0.2 },
]

const CHIP = {
  E: { bg: '#e9bd6a', fg: '#1a1208' },
  T: { bg: '#a9bddb', fg: '#0d1624' },
  A: { bg: '#d99a8f', fg: '#240d09' },
}

function Plaque({ door, state, cx, y }) {
  const c = CHIP[door.rating]
  return (
    <div className="pointer-events-none absolute text-center" style={{ left: cx, top: y, width: door.plaque, transform: 'translate(-50%, -100%)', color: '#f1e6cf' }}>
      <div
        className="rounded-[5px] border px-2.5 py-2"
        style={{ background: 'linear-gradient(#1b1510, #120d09)', borderColor: 'rgba(201,162,75,0.65)', boxShadow: '0 6px 22px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(0,0,0,0.5)' }}
      >
        <div className="flex items-center justify-center gap-1.5">
          <span className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-full text-[12px] font-semibold" style={{ background: c.bg, color: c.fg }}>
            {door.rating}
          </span>
          <span className="text-[12px] text-[#e6dac0]">{door.ratingWord}</span>
        </div>
        <div className="mt-1 font-[family-name:var(--font-impact)] uppercase leading-[1.1] tracking-[0.03em]" style={{ fontSize: door.plaque > 180 ? 19 : 15 }}>
          {door.name}
        </div>
        <div className="mt-1 text-[12px] text-[#d8cbb0]">{state}</div>
        {door.note && <div className="mt-1 text-[11px] text-[#bfb299]">{door.note}</div>}
      </div>
    </div>
  )
}

function DesktopHall() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const [params] = useSearchParams()
  // ?preview=scholar shows the signed-in hall while building. Dev builds only.
  const scholar = !!user || (import.meta.env.DEV && params.get('preview') === 'scholar')
  const scroller = useRef(null)
  /* Rooms are locked: no pinch zoom. Zooming a big 3D scene on a phone can make the browser run out of memory. */
  useEffect(() => {
    const m = document.querySelector('meta[name=viewport]')
    const prev = m?.getAttribute('content')
    m?.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
    return () => {
      if (m && prev) m.setAttribute('content', prev)
    }
  }, [])
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])
  const root = useRef(null)
  const [dim, setDim] = useState({ k: 1, vw: 1440, vh: 900 })
  const [nudge, setNudge] = useState(false)

  /* Fit the stage so it covers the screen; a narrow screen scrolls sideways. */
  useEffect(() => {
    const el = scroller.current
    if (!el) return
    let first = true
    const measure = () => {
      const vw = el.clientWidth
      const vh = el.clientHeight
      const k = Math.max(vw / W, vh / H) * (vw < 700 ? 1.05 : 1)
      setDim({ k, vw, vh })
      if (first) {
        first = false
        requestAnimationFrame(() => {
          el.scrollLeft = (W * k - vw) / 2
        })
      }
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const stars = useMemo(() => {
    const r = rng(7)
    return Array.from({ length: 70 }, () => ({ x: 600 + r() * 410, y: r() * 128, s: 0.8 + r() * 1.8, d: 2.2 + r() * 4.5, t: r() * 5 }))
  }, [])

  const openCosmos = () => {
    fadeThrough(() => navigate('/museum/cosmos'))
  }

  const { k, vw, vh } = dim
  const stageStyle = {
    width: W,
    height: H,
    transform: `translateY(${H * k >= vh ? -(H * k - vh) * 0.32 : (vh - H * k) / 2}px) scale(${k})`,
    transformOrigin: '0 0',
  }

  return (
    <main className="museum-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label="The Museum hallway">
      <style>{`
        @keyframes mh-twinkle { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
        @keyframes mh-star { 0%,100% { opacity: .35 } 50% { opacity: 1 } }
        @keyframes mh-lamp { 0%,100% { opacity: .78; transform: translate(-50%,-50%) scale(.96) } 18% { opacity: 1; transform: translate(-50%,-50%) scale(1.04) } 41% { opacity: .84; transform: translate(-50%,-50%) scale(.99) } 63% { opacity: .97; transform: translate(-50%,-50%) scale(1.03) } 82% { opacity: .8; transform: translate(-50%,-50%) scale(.97) } }
        @keyframes mh-drift-a { from { transform: translateX(-7%) } to { transform: translateX(7%) } }
        @keyframes mh-drift-b { from { transform: translateX(6%) translateY(2%) } to { transform: translateX(-8%) translateY(-2%) } }
        @keyframes mh-drift-c { from { transform: translateX(-4%) scaleX(1) } to { transform: translateX(5%) scaleX(1.08) } }
        @keyframes mh-nudge { 0%,100% { transform: translateX(0) } 25% { transform: translateX(-5px) } 75% { transform: translateX(5px) } }
        .museum-star { animation: mh-star 3s ease-in-out infinite }
        .mh-door { transition: filter .35s ease }
        .mh-door:hover, .mh-door:focus-visible { filter: brightness(1.18) }
        .mh-door:focus-visible { outline: none }
        @media (prefers-reduced-motion: reduce) {
          .museum-star, .mh-lamp, .mh-smoke, .mh-cstar { animation: none !important }
        }
      `}</style>

      <div ref={scroller} className="absolute inset-0 overflow-y-hidden" style={{ overflowX: vw < 700 ? 'auto' : 'hidden', scrollbarWidth: 'none', touchAction: vw < 700 ? 'pan-x' : 'none' }}>
        <div ref={root} className="relative overflow-hidden" style={{ width: W * k, height: '100%', '--z': 1, marginLeft: vw < 700 ? 0 : (vw - W * k) / 2 }}>
          <div className="absolute left-0 top-0" style={stageStyle}>
            {/* 1. the room, doors and signs move together so they stay aligned */}
            <div className="absolute inset-0" style={{ transform: 'scale(var(--z))', transformOrigin: '50% 55%' }}>
              <img src={IMG} alt="" width={W} height={H} className="absolute inset-0 h-full w-full select-none" draggable="false" />

              {/* ceiling stars, kept inside the dark ceiling shape */}
              <div className="absolute inset-0" style={{ clipPath: 'polygon(600px 0, 1000px 0, 1012px 120px, 640px 128px)' }} aria-hidden="true">
                <div className="absolute inset-0" style={{ background: 'linear-gradient(rgba(6,8,28,0.7), rgba(6,8,28,0.25))' }} />
                {stars.map((s, i) => (
                  <span
                    key={i}
                    className="mh-cstar absolute rounded-full"
                    style={{
                      left: s.x,
                      top: s.y,
                      width: s.s,
                      height: s.s,
                      background: '#fff3d6',
                      boxShadow: '0 0 4px rgba(255,236,190,0.9)',
                      animation: `mh-twinkle ${s.d}s ease-in-out ${-s.t}s infinite`,
                    }}
                  />
                ))}
              </div>

              {/* doors in perspective */}
              {DOORS.map((d) => {
                const locked = d.id !== 'cosmos'
                const open = d.id === 'cosmos'
                const common = {
                  className: 'mh-door absolute left-0 top-0 block',
                  style: {
                    width: d.w,
                    height: d.h,
                    transform: quadMatrix(d.w, d.h, d.quad),
                    transformOrigin: '0 0',
                    cursor: d.id === 'cosmos' ? 'pointer' : 'default',
                    animation: nudge && d.id === 'cosmos' ? 'mh-nudge .45s ease' : undefined,
                  },
                }
                const shade = (
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{ background: 'linear-gradient(90deg, rgba(40,18,6,0.32), rgba(255,170,80,0.06) 55%, rgba(20,8,2,0.1))', mixBlendMode: 'multiply' }}
                  />
                )
                const art = (
                  <>
                    {d.img ? (
                      <img
                        src={d.img}
                        alt=""
                        aria-hidden="true"
                        draggable="false"
                        className="absolute inset-0 h-full w-full max-w-none select-none"
                        style={{ objectFit: 'fill', filter: open ? undefined : 'brightness(0.92) saturate(0.95)' }}
                      />
                    ) : (
                      <d.Art lit={open} />
                    )}
                    {shade}
                  </>
                )
                if (d.id === 'cosmos') {
                  return (
                    <button
                      key={d.id}
                      type="button"
                      onClick={openCosmos}
                      aria-label={open ? 'Enter The Melanated Cosmos' : 'The Melanated Cosmos. Create a free account to open this room.'}
                      {...common}
                    >
                      {art}
                    </button>
                  )
                }
                return (
                  <div key={d.id} role="img" aria-label={`${d.name}. Coming soon.`} {...common}>
                    {art}
                  </div>
                )
              })}

              {/* spill of starlight on the floor in front of the Cosmos door */}
              <div
                className="pointer-events-none absolute"
                style={{
                  left: 300,
                  top: 790,
                  width: 380,
                  height: 120,
                  transform: 'translate(-20%, -30%)',
                  background: 'radial-gradient(ellipse at center, rgba(255,205,130,0.34), transparent 70%)',
                  mixBlendMode: 'screen',
                }}
                aria-hidden="true"
              />

              {/* signs, centred over each door */}
              {DOORS.map((d) => {
                const [tl, tr] = d.quad
                const cx = (tl[0] + tr[0]) / 2
                const y = (tl[1] + tr[1]) / 2 - 10
                const state = d.id === 'cosmos' ? (scholar ? 'About 5 minutes. Open now' : 'Preview open. Free account for the full tour') : 'Coming soon'
                return <Plaque key={d.id} door={d} state={state} cx={cx} y={y} />
              })}

              {/* lamp glows, each on its own clock */}
              {LAMPS.map((l, i) => (
                <span
                  key={i}
                  className="mh-lamp pointer-events-none absolute rounded-full"
                  aria-hidden="true"
                  style={{
                    left: l.x,
                    top: l.y,
                    width: l.r * 2.4,
                    height: l.r * 2.4,
                    transform: 'translate(-50%,-50%)',
                    background: 'radial-gradient(circle, rgba(255,196,110,0.55) 0%, rgba(255,160,70,0.2) 38%, transparent 70%)',
                    mixBlendMode: 'screen',
                    animation: `mh-lamp ${l.d}s ease-in-out ${-l.o}s infinite`,
                  }}
                />
              ))}
            </div>

            {/* 2. smoke: three slow layers at three depths */}
            <div
              className="mh-smoke pointer-events-none absolute"
              aria-hidden="true"
              style={{
                left: -320,
                top: 210,
                width: 2240,
                height: 560,
                opacity: 0.2,
                mixBlendMode: 'screen',
                animation: 'mh-drift-a 41s ease-in-out infinite alternate',
                background: 'radial-gradient(ellipse 22% 42% at 22% 56%, rgba(255,214,160,0.9), transparent 70%), radial-gradient(ellipse 18% 36% at 64% 50%, rgba(255,198,140,0.8), transparent 70%)',
              }}
            />
            <div
              className="mh-smoke pointer-events-none absolute"
              aria-hidden="true"
              style={{
                left: -260,
                top: 330,
                width: 2120,
                height: 480,
                opacity: 0.17,
                mixBlendMode: 'screen',
                animation: 'mh-drift-b 27s ease-in-out infinite alternate',
                background: 'radial-gradient(ellipse 20% 40% at 38% 52%, rgba(255,226,186,0.9), transparent 70%), radial-gradient(ellipse 24% 44% at 80% 60%, rgba(255,190,120,0.7), transparent 70%)',
              }}
            />
            <div
              className="mh-smoke pointer-events-none absolute"
              aria-hidden="true"
              style={{
                left: -200,
                top: 560,
                width: 2000,
                height: 340,
                opacity: 0.3,
                mixBlendMode: 'screen',
                animation: 'mh-drift-c 33s ease-in-out infinite alternate',
                background: 'radial-gradient(ellipse 50% 50% at 50% 70%, rgba(255,208,150,0.5), transparent 75%)',
              }}
            />

            {/* 3. near jars, in front, moving more than the wall */}
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                backgroundImage: `url(${IMG})`,
                backgroundSize: `${W}px ${H}px`,
                transform: 'scale(calc(var(--z) + 0.008))',
                transformOrigin: '50% 55%',
                WebkitMaskImage:
                  'radial-gradient(ellipse 110px 158px at 400px 742px, #000 90%, transparent 100%), radial-gradient(ellipse 62px 78px at 605px 625px, #000 90%, transparent 100%), radial-gradient(ellipse 106px 126px at 1190px 700px, #000 90%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 110px 158px at 400px 742px, #000 90%, transparent 100%), radial-gradient(ellipse 62px 78px at 605px 625px, #000 90%, transparent 100%), radial-gradient(ellipse 106px 126px at 1190px 700px, #000 90%, transparent 100%)',
              }}
            />

            {/* vignette */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 58%, transparent 48%, rgba(0,0,0,0.62) 100%)' }} />
          </div>
        </div>
      </div>

      {/* page chrome, in screen space */}
      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">The Museum</h1>
        <p className="mt-1 font-serif text-sm italic text-[#efe3c9] md:text-base">Walk the hall. Each door is a room.</p>
      </div>

      <p className="pointer-events-none absolute inset-x-0 top-[92px] z-10 text-center text-sm text-[#efe3c9] md:hidden" style={{ textShadow: '0 1px 8px #000' }}>
        Swipe sideways to see the doors.
      </p>

      <Link
        to="/"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          fadeThrough(() => navigate('/'))
        }}
        className="absolute bottom-5 left-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-5 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        Back to campus
      </Link>

      {!scholar && !loading && (
        <div
          className="absolute inset-x-3 bottom-5 z-10 mx-auto flex max-w-[760px] flex-col items-center gap-2 rounded-3xl border border-[#c9a24b]/55 bg-[#0c0b10]/90 px-4 py-3 text-center text-[15px] backdrop-blur md:flex-row md:justify-center md:gap-4 md:rounded-full md:text-left"
          style={{ marginLeft: 'auto', marginRight: 'auto', left: undefined }}
        >
          <span>Step in and look around. A free Origins account opens every stop.</span>
          <span className="flex items-center gap-2">
            <Link to="/signup" className="inline-flex min-h-[44px] items-center rounded-full bg-[#e9bd6a] px-5 text-sm font-semibold text-[#1a1208]">
              Create account
            </Link>
            <Link to="/login" className="inline-flex min-h-[44px] items-center px-3 text-sm underline underline-offset-4">
              Sign in
            </Link>
          </span>
        </div>
      )}
      <div className="absolute bottom-5 right-4 z-10 flex gap-2 md:hidden">
        {[-1, 1].map((d) => (
          <button
            key={d}
            type="button"
            aria-label={d < 0 ? 'See doors to the left' : 'See doors to the right'}
            onClick={() => scroller.current?.scrollBy({ left: d * scroller.current.clientWidth * 0.8, behavior: 'smooth' })}
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 text-lg backdrop-blur"
          >
            {d < 0 ? '‹' : '›'}
          </button>
        ))}
      </div>
      {scholar && (
        <p className="pointer-events-none absolute inset-x-0 bottom-[76px] z-10 px-4 text-center text-sm text-[#efe3c9]" style={{ textShadow: '0 1px 8px #000' }}>
          Tap the lit door to step into The Melanated Cosmos.
        </p>
      )}
    </main>
  )
}

/* On a phone the Museum is a hall you walk sideways, built like the classroom
 * hallway: night sky above, a plaster wall with the doors set into it, lamps
 * between them, palm-wood beams overhead, a brass sign over every door, and
 * each door snaps to the center. A door with a photo-real image (DOORS[].img)
 * uses it; otherwise the drawn door is set into a stone frame. */
const HALL = '/media/hallway'
const P_WALL_TOP = 30
const FOOT = 112 // px kept under the hall for the account line and Back to campus
const P_FLOOR = P_WALL_TOP + (100 - P_WALL_TOP) * 0.83

function PhoneLamp() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative shrink-0 self-end" style={{ height: '26%', aspectRatio: '360 / 522', transform: 'translateY(-118%)' }}>
      <span
        className="mh-lamp absolute left-1/2 top-[22%] h-[140%] w-[260%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(255,190,100,0.35), rgba(255,150,60,0.12) 40%, transparent 70%)', animation: 'mh-lamp 3.2s ease-in-out infinite' }}
      />
      <img src={`${HALL}/lamp.webp`} alt="" className="relative h-full w-full" style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.55))' }} />
    </div>
  )
}

function PhoneHall() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const [params] = useSearchParams()
  const scholar = !!user || (import.meta.env.DEV && params.get('preview') === 'scholar')
  const [idx, setIdx] = useState(0)
  const [walked, setWalked] = useState(false)
  const [size, setSize] = useState({ vw: typeof window !== 'undefined' ? window.innerWidth : 390, vh: typeof window !== 'undefined' ? window.innerHeight : 780 })
  const scroller = useRef(null)
  const skyRef = useRef(null)
  const beamsRef = useRef(null)

  useEffect(() => {
    const m = document.querySelector('meta[name=viewport]')
    const prev = m?.getAttribute('content')
    m?.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
    const ov = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const f = () => setSize({ vw: window.innerWidth, vh: window.innerHeight })
    window.addEventListener('resize', f)
    return () => {
      if (m && prev) m.setAttribute('content', prev)
      document.body.style.overflow = ov
      window.removeEventListener('resize', f)
    }
  }, [])

  const { vw, vh } = size
  const hv = vh - FOOT
  const doorH = Math.min(hv * 0.42, 340)
  const dims = DOORS.map((d) => {
    const ratio = d.img ? d.imgRatio : d.w / d.h
    return { w: doorH * ratio, h: doorH }
  })
  const gap = Math.round(vw * 0.34)
  const pad = Math.max(0, (vw - dims[0].w) / 2)
  const centers = () => [...(scroller.current?.querySelectorAll('[data-door]') || [])].map((e) => e.offsetLeft + e.offsetWidth / 2)

  const onScroll = (e) => {
    const x = e.currentTarget.scrollLeft
    const mid = x + e.currentTarget.clientWidth / 2
    const cs = centers()
    if (!cs.length) return
    const i = cs.reduce((best, c, k) => (Math.abs(c - mid) < Math.abs(cs[best] - mid) ? k : best), 0)
    setIdx(i)
    if (x > 6) setWalked(true)
    if (skyRef.current) skyRef.current.style.transform = `translate3d(${-x * 0.18}px,0,0)`
    if (beamsRef.current) beamsRef.current.style.backgroundPosition = `${-x * 1.45}px 0`
  }
  const step = (dir) => {
    const cs = centers()
    const i = Math.max(0, Math.min(cs.length - 1, idx + dir))
    setWalked(true)
    scroller.current?.scrollTo({ left: cs[i] - scroller.current.clientWidth / 2, behavior: 'smooth' })
  }
  const enter = (door) => {
    if (door.id === 'cosmos') fadeThrough(() => navigate('/museum/cosmos'))
  }

  return (
    <main className="museum-hall fixed inset-0 z-[30] overflow-hidden bg-[#07060d] text-[#f1e6cf]" aria-label="The Museum hallway">
      <style>{`
        @keyframes mh-twinkle { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
        @keyframes mh-lamp { 0%,100% { opacity: .78; transform: scale(.97) } 40% { opacity: 1; transform: scale(1.05) } 70% { opacity: .84; transform: scale(.99) } }
        @media (prefers-reduced-motion: reduce) { .mh-lamp, .mh-cstar { animation: none !important } }
      `}</style>

      <div className="pointer-events-none absolute inset-x-0 bottom-0" style={{ height: FOOT + 30, background: 'linear-gradient(#3a2418, #1a0f09 40%, #0b0604)' }} aria-hidden="true" />
      <div className="absolute inset-x-0 top-0" style={{ bottom: FOOT }}>
        {/* the ceiling: the inside of the corridor, not the open sky */}
        <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" style={{ height: `${P_WALL_TOP + 2}%`, background: 'linear-gradient(#0d0804, #20150d 65%, #33241a)' }}>
          <div ref={skyRef} className="absolute inset-y-0 -left-[20%] w-[140%] will-change-transform">
            <img src="/media/museum/hall/corridor-b-blur.webp" alt="" aria-hidden="true" className="absolute inset-0 h-full w-full select-none object-cover opacity-55" draggable="false" />
            <span
              className="mh-lamp absolute left-[22%] top-[58%] h-[70%] w-[40%] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(255,190,100,0.28), transparent 70%)', animation: 'mh-lamp 4.1s ease-in-out infinite' }}
            />
            <span
              className="mh-lamp absolute left-[62%] top-[50%] h-[80%] w-[36%] rounded-full"
              style={{ background: 'radial-gradient(circle, rgba(255,175,90,0.24), transparent 70%)', animation: 'mh-lamp 5.3s ease-in-out -2s infinite' }}
            />
          </div>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(rgba(0,0,0,0.55), transparent 70%)' }} />
        </div>

        {/* the hall: wall painted on the moving row so the doors stay set into it */}
        <div
          ref={scroller}
          onScroll={onScroll}
          className="absolute inset-0 snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ touchAction: 'pan-x' }}
          aria-label="Museum doors"
          role="region"
        >
          <div
            className="relative h-full w-max min-w-full"
            style={{
              backgroundImage: `url(${HALL}/wall.webp)`,
              backgroundRepeat: 'repeat-x',
              backgroundSize: `auto ${100 - P_WALL_TOP}%`,
              backgroundPosition: '0 100%',
              filter: 'sepia(.25) saturate(1.1) hue-rotate(-8deg)',
            }}
          >
            <div className="relative flex items-end" style={{ height: `${P_FLOOR + 0.8}%`, gap, paddingLeft: pad, paddingRight: pad }}>
              {DOORS.map((door, i) => {
                const open = door.id === 'cosmos'
                const c = CHIP[door.rating]
                const { w, h } = dims[i]
                const state = open ? (scholar ? 'Open now' : 'Preview open') : 'Coming soon'
                return (
                  <Fragment key={door.id}>
                    {i > 0 && <PhoneLamp />}
                    <button
                      type="button"
                      data-door
                      onClick={() => (i === idx ? enter(door) : (setWalked(true), scroller.current?.scrollTo({ left: centers()[i] - scroller.current.clientWidth / 2, behavior: 'smooth' })))}
                      aria-label={open ? `Enter ${door.name}` : `${door.name}. Coming soon.`}
                      className="group relative shrink-0 snap-center outline-none focus-visible:[&_.mh-sign]:ring-2 focus-visible:[&_.mh-sign]:ring-[#e9bd6a]"
                      style={{ width: w, height: h }}
                    >
                      {/* brass sign above the frame */}
                      <span
                        className="mh-sign absolute bottom-[100%] left-1/2 mb-[3%] w-[118%] -translate-x-1/2 rounded-[3px] px-2 py-1.5 text-center"
                        style={{
                          background: 'linear-gradient(#d8b46a, #a77d3a 55%, #8a6328)',
                          boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.6), inset 0 -1px 0 rgba(60,35,10,0.6), 0 4px 10px rgba(0,0,0,0.55)',
                        }}
                      >
                        <span className="flex items-center justify-center gap-1.5">
                          <span className="inline-flex h-[15px] w-[15px] items-center justify-center rounded-full text-[9px] font-bold" style={{ background: c.bg, color: c.fg }}>
                            {door.rating}
                          </span>
                          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#3a230c]">{state}</span>
                        </span>
                        <span className="block font-serif text-[13px] leading-tight text-[#24150a]" style={{ textShadow: '0 1px 0 rgba(255,235,190,0.45)' }}>
                          {door.name}
                        </span>
                      </span>

                      {/* light spilling onto the wall from a lit door */}
                      {open && (
                        <span
                          className="pointer-events-none absolute left-1/2 top-[40%] h-[70%] w-[150%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-2xl"
                          style={{ background: '#e8c874' }}
                        />
                      )}

                      {door.img ? (
                        <img src={door.img} alt="" draggable="false" className="relative h-full w-full select-none" style={{ filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.6))' }} />
                      ) : (
                        <span
                          className="relative block h-full w-full overflow-hidden"
                          style={{
                            border: '7px solid #3a2a1b',
                            borderTopWidth: 11,
                            borderRadius: '3px 3px 0 0',
                            boxShadow: '0 12px 18px rgba(0,0,0,0.6), inset 0 0 0 2px rgba(232,200,121,0.25), 0 -4px 0 #51391f',
                          }}
                        >
                          <span className="block origin-top-left" style={{ width: door.w, height: door.h, transform: `scale(${(w - 14) / door.w}, ${(h - 18) / door.h})` }}>
                            <door.Art lit={open} />
                          </span>
                          <span
                            className="pointer-events-none absolute inset-0"
                            style={{ background: 'linear-gradient(90deg, rgba(40,18,6,0.25), rgba(255,170,80,0.05) 55%, rgba(20,8,2,0.12))', mixBlendMode: 'multiply' }}
                          />
                        </span>
                      )}
                    </button>
                  </Fragment>
                )
              })}
            </div>
          </div>
        </div>

        {/* shadow at the ends and lamplight on the floor */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background: `radial-gradient(ellipse 70% 40% at 50% ${P_FLOOR}%, rgba(255,170,80,0.16), transparent 70%), linear-gradient(to right, rgba(5,4,10,0.85), transparent 18%, transparent 82%, rgba(5,4,10,0.85))`,
          }}
        />

        {/* beams */}
        <div
          ref={beamsRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[11%]"
          style={{
            backgroundImage: `url(${HALL}/beams.webp)`,
            backgroundRepeat: 'repeat-x',
            backgroundSize: 'auto 100%',
            filter: 'brightness(0.62) saturate(0.9) drop-shadow(0 10px 12px rgba(0,0,0,0.6))',
          }}
        />
      </div>
      <div className="pointer-events-none absolute inset-x-0 z-10 text-center" style={{ top: '13%', textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em]">The Museum</h1>
        <p className="mt-1 font-serif text-sm italic text-[#efe3c9]">Walk the hall. Each door is a room.</p>
      </div>

      <NavArrow dir="left" size="lg" label="Previous door" onClick={() => step(-1)} disabled={idx === 0} className="absolute left-3 top-[58%] z-10 -translate-y-1/2" />
      <NavArrow dir="right" size="lg" label="Next door" onClick={() => step(1)} disabled={idx === DOORS.length - 1} className="absolute right-3 top-[58%] z-10 -translate-y-1/2" />
      {!walked && (
        <p className="pointer-events-none absolute inset-x-0 bottom-[calc(112px+14px)] z-10 text-center">
          <span className="rounded-full bg-black/65 px-4 py-1.5 text-sm backdrop-blur-sm">Swipe to walk the hall</span>
        </p>
      )}

      <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col gap-2 px-4 pb-4">
        {!scholar && !loading && (
          <p className="text-center text-[13px] text-[#efe3c9]" style={{ textShadow: '0 1px 8px #000' }}>
            A free Origins account opens every stop.{' '}
            <Link to="/signup" className="font-semibold text-[#e9bd6a] underline underline-offset-4">
              Create account
            </Link>{' '}
            or{' '}
            <Link to="/login" className="underline underline-offset-4">
              sign in
            </Link>
          </p>
        )}
        <Link
          to="/"
          onClick={(e) => {
            e.preventDefault()
            fadeThrough(() => navigate('/'))
          }}
          className="inline-flex min-h-[44px] items-center self-start rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-5 text-sm"
        >
          Back to campus
        </Link>
      </div>
    </main>
  )
}

export default function MuseumHall() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.innerWidth < 700)
  useEffect(() => {
    const f = () => setPhone(window.innerWidth < 700)
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return phone ? <PhoneHall /> : <DesktopHall />
}
