import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { useBlackFade } from '../../lib/BlackFadeContext'
import NavArrow from '../ui/NavArrow'
import AisleHall from './AisleHall'
import { CosmosDoorArt, StuddedDoorArt, LatticeDoorArt, StarDoorArt, WhiteDoorArt } from './museumArt'

/* The Museum hallway. On a computer it is a real walk down a stone aisle (AisleHall); on a phone it is a hall you walk sideways, built like the classroom hallway (PhoneHall).
 * Signed-out visitors can step into the Cosmos for a preview; a free Origins account opens every stop. */

const DOORS = [
  {
    id: 'cosmos',
    name: 'The Melanated Cosmos',
    short: 'Cosmos',
    rating: 'E',
    ratingWord: 'All ages',
    Art: CosmosDoorArt,
    img: '/media/museum/hall/door-cosmos.webp',
    imgRatio: 0.5077,
    w: 300,
    h: 500,
    plaque: 214,
    open: true,
    to: '/museum/cosmos',
    minutes: 5,
    note: 'Content note: discusses slavery.',
  },
  {
    id: 'medicine',
    name: 'Medicine',
    short: 'Medicine',
    rating: 'T',
    ratingWord: 'Teen and up',
    Art: StuddedDoorArt,
    img: '/media/museum/hall/door-medicine.webp',
    imgRatio: 0.8181,
    w: 260,
    h: 480,
    plaque: 150,
  },
  {
    id: 'medieval',
    name: 'Medieval Africa',
    short: 'Medieval Africa',
    rating: 'E',
    ratingWord: 'All ages',
    Art: LatticeDoorArt,
    img: '/media/museum/hall/door-medieval.webp',
    imgRatio: 0.6174,
    w: 260,
    h: 480,
    plaque: 150,
  },
  {
    id: 'kush',
    name: 'Nubia and Kush',
    short: 'Nubia and Kush',
    rating: 'E',
    ratingWord: 'All ages',
    Art: StarDoorArt,
    img: '/media/museum/hall/door-kush.webp',
    imgRatio: 0.6667,
    w: 260,
    h: 480,
    plaque: 210,
    to: '/museum/kush',
    minutes: 10,
  },
  {
    id: 'scholar-hall',
    name: 'Scholar Hall',
    short: 'Scholar Hall',
    rating: 'E',
    ratingWord: 'All ages',
    Art: WhiteDoorArt,
    w: 260,
    h: 480,
    plaque: 150,
    to: '/museum/scholar-hall',
  },
]

const CHIP = {
  E: { bg: '#e9bd6a', fg: '#1a1208' },
  T: { bg: '#a9bddb', fg: '#0d1624' },
  A: { bg: '#d99a8f', fg: '#240d09' },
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
    if (door.to) fadeThrough(() => navigate(door.to))
  }

  return (
    <main className="museum-hall fixed inset-0 z-[30] overflow-hidden bg-[#07060d] text-[#f1e6cf]" aria-label="The Museum hallway">
      <Link
        to="/"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          fadeThrough(() => navigate('/'))
        }}
        aria-label="Back to campus"
        className="absolute left-4 top-4 z-20 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-4 text-sm backdrop-blur"
      >
        ‹ Campus
      </Link>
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
                const open = !!door.to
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
  return phone ? <PhoneHall /> : <AisleHall doors={DOORS} />
}
