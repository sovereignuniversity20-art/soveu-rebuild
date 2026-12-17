import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { CosmosDoorArt, StuddedDoorArt, LatticeDoorArt, StarDoorArt, quadMatrix, rng } from './museumArt'

/* The Museum hallway. One warm earth-plaster corridor, drawn as layers so it
 * reads as an interior you could walk into:
 *   photo of the corridor  ->  four doors drawn in code  ->  door signs
 *   smoke drifting at three speeds  ->  lamp glows that each breathe on their
 *   own clock  ->  stars in the ceiling  ->  the near jars, which move more
 * than the wall behind them.
 * Everything is placed in a fixed 1600 by 896 stage that is scaled to cover
 * the screen, so each sign stays exactly over its door at every size.
 * Signed-out visitors see the whole hall and every door sign; only a signed-in
 * scholar can open the Cosmos door. */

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
    w: 300,
    h: 500,
    quad: doorQuad(250, 425, yLeft),
    plaque: 214,
    open: true,
    note: 'Content note: discusses slavery.',
  },
  { id: 'medicine', name: 'Medicine', rating: 'T', ratingWord: 'Teen and up', Art: StuddedDoorArt, w: 260, h: 480, quad: doorQuad(485, 580, yLeft), plaque: 150 },
  { id: 'medieval', name: 'Medieval Africa', rating: 'E', ratingWord: 'All ages', Art: LatticeDoorArt, w: 260, h: 480, quad: doorQuad(1010, 1125, yRight), plaque: 150 },
  { id: 'kush', name: 'Nubia and Kush', rating: 'E', ratingWord: 'All ages', Art: StarDoorArt, w: 260, h: 480, quad: doorQuad(1215, 1400, yRight), plaque: 210 },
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

export default function MuseumHall() {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  // ?preview=scholar shows the signed-in hall while building. Dev builds only.
  const scholar = !!user || (import.meta.env.DEV && params.get('preview') === 'scholar')
  const scroller = useRef(null)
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
      const k = Math.max(vw / W, vh / H)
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

  /* Parallax: pointer on a desktop, sideways scroll on a phone, and a slow
   * sway so the room feels alive even when nobody moves. */
  useEffect(() => {
    const el = scroller.current
    const node = root.current
    if (!el || !node) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (reduce) {
      node.style.setProperty('--px', '0')
      node.style.setProperty('--py', '0')
      return
    }
    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0,
      raf = 0
    const t0 = performance.now()
    const move = (e) => {
      const r = el.getBoundingClientRect()
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2
    }
    const scrollMove = () => {
      const max = el.scrollWidth - el.clientWidth
      if (max > 4) tx = (el.scrollLeft / max - 0.5) * 2
    }
    const tick = (now) => {
      const sway = Math.sin((now - t0) / 4200) * 0.18
      cx += (tx + sway - cx) * 0.06
      cy += (ty + Math.cos((now - t0) / 5300) * 0.1 - cy) * 0.06
      node.style.setProperty('--px', cx.toFixed(4))
      node.style.setProperty('--py', cy.toFixed(4))
      raf = requestAnimationFrame(tick)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('scroll', scrollMove, { passive: true })
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('scroll', scrollMove)
    }
  }, [])

  const stars = useMemo(() => {
    const r = rng(7)
    return Array.from({ length: 70 }, () => ({ x: 600 + r() * 410, y: r() * 128, s: 0.8 + r() * 1.8, d: 2.2 + r() * 4.5, t: r() * 5 }))
  }, [])

  const openCosmos = () => {
    if (scholar) navigate('/museum/cosmos')
    else {
      setNudge(true)
      window.setTimeout(() => setNudge(false), 900)
    }
  }

  const { k, vh } = dim
  const stageStyle = {
    width: W,
    height: H,
    transform: `translateY(${(vh - H * k) / 2}px) scale(${k})`,
    transformOrigin: '0 0',
  }

  return (
    <main className="museum-hall relative h-[100svh] w-full bg-black text-[#f1e6cf]" aria-label="The Museum hallway">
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

      <div ref={scroller} className="absolute inset-0 overflow-x-auto overflow-y-hidden" style={{ scrollbarWidth: 'none', touchAction: 'pan-x' }}>
        <div ref={root} className="relative" style={{ width: W * k, height: '100%', '--px': 0, '--py': 0 }}>
          <div className="absolute left-0 top-0" style={stageStyle}>
            {/* 1. the room, doors and signs move together so they stay aligned */}
            <div className="absolute inset-0" style={{ transform: 'translate(calc(var(--px) * -12px), calc(var(--py) * -6px)) scale(1.025)', transformOrigin: '50% 55%' }}>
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
                const locked = d.id === 'cosmos' ? !scholar : true
                const open = d.id === 'cosmos' && scholar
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
                    <d.Art lit={open} />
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
                const state = d.id === 'cosmos' ? (scholar ? 'About 5 minutes. Open now' : 'Create an account to open') : 'Coming soon'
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
                transform: 'translateX(calc(var(--px) * -26px))',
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
                transform: 'translateX(calc(var(--px) * -34px))',
              }}
            />

            {/* 3. near jars, in front, moving more than the wall */}
            <div
              className="pointer-events-none absolute inset-0"
              aria-hidden="true"
              style={{
                backgroundImage: `url(${IMG})`,
                backgroundSize: `${W}px ${H}px`,
                transform: 'translate(calc(var(--px) * -30px), calc(var(--py) * -12px)) scale(1.025)',
                transformOrigin: '50% 55%',
                WebkitMaskImage:
                  'radial-gradient(ellipse 100px 146px at 400px 740px, #000 70%, transparent 100%), radial-gradient(ellipse 58px 74px at 605px 625px, #000 70%, transparent 100%), radial-gradient(ellipse 96px 120px at 1190px 705px, #000 70%, transparent 100%)',
                maskImage:
                  'radial-gradient(ellipse 100px 146px at 400px 740px, #000 70%, transparent 100%), radial-gradient(ellipse 58px 74px at 605px 625px, #000 70%, transparent 100%), radial-gradient(ellipse 96px 120px at 1190px 705px, #000 70%, transparent 100%)',
              }}
            />

            {/* vignette */}
            <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 58%, transparent 48%, rgba(0,0,0,0.62) 100%)' }} />
          </div>
        </div>
      </div>

      {/* page chrome, in screen space */}
      <div className="pointer-events-none absolute inset-x-0 top-[74px] z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">The Museum</h1>
        <p className="mt-1 font-serif text-sm italic text-[#efe3c9] md:text-base">Walk the hall. Each door is a room.</p>
      </div>

      <p className="pointer-events-none absolute inset-x-0 top-[150px] z-10 text-center text-sm text-[#efe3c9] md:hidden" style={{ textShadow: '0 1px 8px #000' }}>
        Swipe sideways to see the doors.
      </p>

      <Link
        to="/"
        className="absolute bottom-5 left-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-5 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        Back to campus
      </Link>

      {!scholar && !loading && (
        <div
          className="absolute inset-x-3 bottom-5 z-10 mx-auto flex max-w-[760px] flex-col items-center gap-2 rounded-3xl border border-[#c9a24b]/55 bg-[#0c0b10]/90 px-4 py-3 text-center text-[15px] backdrop-blur md:flex-row md:justify-center md:gap-4 md:rounded-full md:text-left"
          style={{ marginLeft: 'auto', marginRight: 'auto', left: undefined }}
        >
          <span>You can see every door. Create a free account to open a room.</span>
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
      {scholar && (
        <p className="pointer-events-none absolute inset-x-0 bottom-6 z-10 text-center text-sm text-[#efe3c9]" style={{ textShadow: '0 1px 8px #000' }}>
          Tap the lit door to step into The Melanated Cosmos.
        </p>
      )}
    </main>
  )
}
