import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { rng } from '../museum/museumArt'

/* The Library atrium (Hero, 2026-12-17). One stone hall with a starry ceiling and three
 * doors at the far end. The picture is cut into five depth planes (back wall and floor,
 * far columns, middle columns, near-middle columns, near columns) so they slide against
 * each other as the pointer moves and as the camera slowly breathes in and out.
 * Lamps, dust and starlight are drawn in code in glow layers that ride with their plane.
 * Everything sits in a fixed 1600 by 896 stage that is scaled to cover the screen, so
 * every sign stays over its door at every size.
 * Each door leads into its room (LibraryRoom.jsx). Nothing outside the Library links here yet.
 * On a phone the same picture fills the screen with the doors in the middle, so there is
 * nothing to pan or swipe: tap a door to go in. */

const W = 1600
const H = 896
const DIR = '/media/library/atrium/'

/* f is how far a plane moves (0 = the back wall, 1 = the nearest columns). */
const PLANES = [
  { key: 'base', src: 'base.webp', f: 0.1 },
  { key: 'far', src: 'far.webp', f: 0.3 },
  { key: 'mid', src: 'mid.webp', f: 0.55 },
  { key: 'nearmid', src: 'nearmid.webp', f: 0.85 },
  { key: 'near', src: 'near.webp', f: 1.25 },
]

const ROOMS = [
  { id: 'reading', name: 'Reading Room', img: '/media/library/rooms/reading.webp', box: [626, 556, 80, 192], cx: 666 },
  { id: 'catalog', name: 'Card Catalog', img: '/media/library/rooms/catalog.webp', box: [766, 556, 80, 192], cx: 806 },
  { id: 'map', name: 'Map Room', img: '/media/library/rooms/map.webp', box: [903, 556, 80, 192], cx: 943 },
]

/* Candle and lamp positions, each in the plane it sits in, each on its own clock. */
const LAMPS = [
  { p: 'near', x: 186, y: 752, r: 120, d: 2.7, o: 0 },
  { p: 'near', x: 1397, y: 735, r: 120, d: 3.1, o: 1.7 },
  { p: 'nearmid', x: 436, y: 735, r: 80, d: 3.9, o: 1.1 },
  { p: 'mid', x: 537, y: 724, r: 62, d: 2.2, o: 0.4 },
  { p: 'mid', x: 1154, y: 724, r: 70, d: 3.6, o: 2.2 },
  { p: 'far', x: 599, y: 718, r: 46, d: 4.6, o: 2.1 },
  { p: 'far', x: 723, y: 706, r: 66, d: 3.3, o: 0.7 },
  { p: 'far', x: 882, y: 709, r: 66, d: 5.1, o: 1.6 },
  { p: 'far', x: 1006, y: 712, r: 44, d: 3.0, o: 2.6 },
  { p: 'far', x: 1062, y: 712, r: 48, d: 4.1, o: 0.2 },
  { p: 'base', x: 668, y: 572, r: 54, d: 6.0, o: 0.5 },
  { p: 'base', x: 807, y: 572, r: 54, d: 5.2, o: 1.9 },
  { p: 'base', x: 944, y: 572, r: 54, d: 6.4, o: 3.1 },
]

/* Light falling from the three high windows. Each beam is a slanted strip. */
const BEAMS = [
  { x: 650, w: 46 },
  { x: 783, w: 46 },
  { x: 915, w: 46 },
]

const LAY = '/media/library/atrium/layers/'
const PAGES = [
  { n: 0, x: 400, w: 40, dx: 70, rt: 160, d: 11, t: 0 },
  { n: 4, x: 500, w: 30, dx: -40, rt: -120, d: 13, t: 5 },
  { n: 0, x: 1060, w: 40, dx: -60, rt: -150, d: 12, t: 3 },
  { n: 4, x: 1140, w: 30, dx: 50, rt: 110, d: 14, t: 8 },
]

const BIRDS = [
  { src: 'birds-a', box: [531, 225, 169, 94] },
  { src: 'birds-b', box: [883, 171, 136, 88] },
  { src: 'birds-a', box: [621, 474, 166, 109] },
  { src: 'birds-b', box: [168, 223, 179, 85] },
  { src: 'birds-a', box: [738, 264, 164, 99] },
]

/* One bird from the sprite sheet, drawn as a soft shadow that crosses a lit surface. */
function BirdShadow({ bird, dw, y, from, to, dur, delay, skew, flat }) {
  const [bx, by, bw, bh] = bird.box
  const k = dw / bw
  return (
    <div
      className="lb-anim absolute left-0"
      style={{ top: y, width: dw, height: bh * k, '--from': `${from}px`, '--to': `${to}px`, '--sk': `${skew}deg`, animation: `lb-cross ${dur}s linear ${delay}s infinite`, opacity: 0 }}
    >
      <div
        className="lb-anim h-full w-full"
        style={{
          backgroundImage: `url(${LAY}${bird.src}.webp)`,
          backgroundRepeat: 'no-repeat',
          backgroundSize: `${1400 * k}px auto`,
          backgroundPosition: `${-bx * k}px ${-by * k}px`,
          filter: 'blur(2.5px)',
          animation: 'lb-flap 1.1s ease-in-out infinite',
          '--flat': flat,
        }}
      />
    </div>
  )
}

function Plaque({ room, cx, y }) {
  return (
    <div className="pointer-events-none absolute text-center" style={{ left: cx, top: y, width: 132, transform: 'translate(-50%, -100%)', color: '#f1e6cf' }}>
      <div
        className="rounded-[5px] border px-2 py-1.5"
        style={{ background: 'linear-gradient(#1b1510, #120d09)', borderColor: 'rgba(201,162,75,0.65)', boxShadow: '0 6px 22px rgba(0,0,0,0.55), inset 0 0 0 1px rgba(0,0,0,0.5)' }}
      >
        <div className="font-[family-name:var(--font-impact)] text-[14px] uppercase leading-[1.1] tracking-[0.03em]">{room.name}</div>
      </div>
    </div>
  )
}

function AtriumHall({ phone }) {
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const [dim, setDim] = useState({ k: 1, vw: 1440, vh: 900 })
  const [hot, setHot] = useState(-1)
  const root = useRef(null)
  const chartRef = useRef(null)
  const nodes = useRef({ base: [], far: [], mid: [], nearmid: [], near: [] })
  const reg = (key) => (el) => {
    if (el && !nodes.current[key].includes(el)) nodes.current[key].push(el)
  }

  /* Rooms are locked: no pinch zoom and no page scroll. */
  useEffect(() => {
    const m = document.querySelector('meta[name=viewport]')
    const prev = m?.getAttribute('content')
    m?.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
    const ov = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      if (m && prev) m.setAttribute('content', prev)
      document.body.style.overflow = ov
    }
  }, [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => setDim({ k: Math.max(el.clientWidth / W, el.clientHeight / H) * 1.05, vw: el.clientWidth, vh: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  /* One animation loop moves every plane: the pointer tilts the view, and a slow
   * breathing push-in makes the near planes grow faster than the far ones. */
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const apply = (u, v, s) => {
      for (const p of PLANES) {
        const tx = -u * 18 * p.f
        const ty = -v * 9 * p.f
        const sc = 1 + (0.002 + 0.012 * p.f) * s
        const t = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${sc.toFixed(4)})`
        for (const n of nodes.current[p.key]) n.style.transform = t
      }
    }
    if (reduced) {
      apply(0, 0, 0)
      return
    }
    const cur = { u: 0, v: 0 }
    const tgt = { u: 0, v: 0 }
    const onMove = (e) => {
      tgt.u = (e.clientX / window.innerWidth - 0.5) * 2
      tgt.v = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove)
    const t0 = performance.now()
    let raf = 0
    const tick = (now) => {
      cur.u += (tgt.u - cur.u) * 0.06
      cur.v += (tgt.v - cur.v) * 0.06
      const t = (now - t0) / 1000
      if (chartRef.current) chartRef.current.style.opacity = (0.07 + 0.5 * Math.max(0, 1 - Math.hypot(cur.u, cur.v + 0.8) / 1.1)).toFixed(3)
      const s = (1 - Math.cos((t * 2 * Math.PI) / 36)) / 2
      apply(cur.u + 0.18 * Math.sin(t / 6.3), cur.v + 0.1 * Math.sin(t / 8.1), s)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  const stars = useMemo(() => {
    const r = rng(11)
    return Array.from({ length: 56 }, () => {
      const y = 4 + r() * 228
      const half = 288 + (y / 240) * -88
      return { x: 800 - half + r() * half * 2, y, s: 0.9 + r() * 1.8, d: 2.2 + r() * 4.5, t: r() * 5 }
    })
  }, [])
  const motes = useMemo(() => {
    const r = rng(23)
    const mk = (n, size, speed) =>
      Array.from({ length: n }, () => ({ x: 120 + r() * 1360, y: 260 + r() * 520, s: size * (0.7 + r() * 0.8), d: speed * (0.8 + r() * 0.6), t: r() * 20, dx: (r() - 0.5) * 60 }))
    return { far: mk(22, 2, 26), near: mk(12, 3.4, 15) }
  }, [])

  const { k, vw, vh } = dim
  const stageStyle = { width: W, height: H, transform: `translate(${(vw - W * k) / 2}px, ${(vh - H * k) / 2}px) scale(${k})`, transformOrigin: '0 0' }
  const planeStyle = { transformOrigin: '50% 58%', willChange: 'transform' }

  return (
    <main className="library-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label="The Library atrium">
      <style>{`
        @keyframes lb-twinkle { 0%,100% { opacity: .25 } 50% { opacity: 1 } }
        @keyframes lb-lamp { 0%,100% { opacity: .75; transform: translate(-50%,-50%) scale(.96) } 18% { opacity: 1; transform: translate(-50%,-50%) scale(1.05) } 41% { opacity: .82; transform: translate(-50%,-50%) scale(.99) } 63% { opacity: .97; transform: translate(-50%,-50%) scale(1.03) } 82% { opacity: .78; transform: translate(-50%,-50%) scale(.97) } }
        @keyframes lb-beam { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
        @keyframes lb-mote { 0% { transform: translate(0, 0); opacity: 0 } 15% { opacity: .85 } 85% { opacity: .7 } 100% { transform: translate(var(--dx), -90px); opacity: 0 } }
        @keyframes lb-nudge { 0%,100% { transform: translate(-50%,-100%) } 25% { transform: translate(calc(-50% - 5px),-100%) } 75% { transform: translate(calc(-50% + 5px),-100%) } }
        @keyframes lb-sway { 0%,100% { transform: rotate(-2.4deg) } 50% { transform: rotate(2.4deg) } }
        @keyframes lb-flame { 0%,100% { opacity: .55 } 30% { opacity: 1 } 55% { opacity: .7 } 80% { opacity: .95 } }
        @keyframes lb-page { 0% { transform: translate(0,0) rotate(0deg); opacity: 0 } 12% { opacity: .9 } 80% { opacity: .6 } 100% { transform: translate(var(--px2), -150px) rotate(var(--rt)); opacity: 0 } }
        @keyframes lb-cross { 0% { transform: translateX(var(--from)) skewX(var(--sk)); opacity: 0 } 3% { opacity: .34 } 40% { transform: translateX(var(--to)) skewX(var(--sk)); opacity: .34 } 43%,100% { transform: translateX(var(--to)) skewX(var(--sk)); opacity: 0 } }
        @keyframes lb-flap { 0%,100% { transform: scaleY(var(--flat)) } 50% { transform: scaleY(calc(var(--flat) * .78)) } }
        @keyframes lb-bird { 0% { transform: translateX(-420px) } 100% { transform: translateX(1900px) } }
        @keyframes lb-drift { 0% { transform: translate3d(0,0,0) } 100% { transform: translate3d(-90px,-60px,0) } }
        .lb-door:focus-visible { outline: 2px solid #e9bd6a; outline-offset: 3px }
        @media (prefers-reduced-motion: reduce) {
          .lb-anim { animation: none !important }
        }
      `}</style>

      <div ref={root} className="absolute inset-0 overflow-hidden">
        <div className="absolute left-0 top-0" style={stageStyle}>
          {PLANES.map((p) => (
            <div key={p.key} className="absolute inset-0">
              <img
                ref={reg(p.key)}
                src={DIR + (phone ? p.src.replace('.webp', '-p.webp') : p.src)}
                alt=""
                width={W}
                height={H}
                draggable="false"
                className={`absolute select-none ${phone ? '' : 'inset-0'}`}
                style={phone ? { ...planeStyle, left: 450, top: 0, width: 700, height: H } : { ...planeStyle, width: W, height: H }}
              />

              {/* the glow layer for this plane: rides with it, sits behind the planes in front */}
              <div ref={reg(p.key)} className="pointer-events-none absolute inset-0" style={{ ...planeStyle, mixBlendMode: 'screen' }} aria-hidden="true">
                {p.key === 'base' && (
                  <>
                    {/* stars in the ceiling */}
                    <div className="absolute inset-0" style={{ clipPath: 'polygon(520px 0, 1090px 0, 1004px 238px, 606px 238px)' }}>
                      {stars.map((s, i) => (
                        <span
                          key={i}
                          className="lb-anim absolute rounded-full"
                          style={{
                            left: s.x,
                            top: s.y,
                            width: s.s,
                            height: s.s,
                            background: '#fff3d6',
                            boxShadow: '0 0 4px rgba(255,236,190,0.9)',
                            animation: `lb-twinkle ${s.d}s ease-in-out ${-s.t}s infinite`,
                          }}
                        />
                      ))}
                    </div>
                    {/* window light */}
                    {BEAMS.map((b, i) => (
                      <div
                        key={i}
                        className="lb-anim absolute"
                        style={{
                          left: b.x,
                          top: 450,
                          width: b.w + 70,
                          height: 300,
                          clipPath: `polygon(0 0, ${b.w}px 0, ${b.w + 70}px 100%, 70px 100%)`,
                          background: 'linear-gradient(rgba(190,215,255,0.24), rgba(190,215,255,0.04) 85%, transparent)',
                          animation: `lb-beam ${9 + i * 2.3}s ease-in-out ${-i * 3}s infinite`,
                        }}
                      />
                    ))}
                    {/* a door brightens when it is hovered or focused */}
                    {ROOMS.map((r, i) => (
                      <div
                        key={r.id}
                        className="absolute"
                        style={{
                          left: r.cx - 60,
                          top: 560,
                          width: 120,
                          height: 200,
                          background: 'radial-gradient(ellipse 50% 55% at 50% 55%, rgba(255,205,130,0.55), transparent 72%)',
                          opacity: hot === i ? 1 : 0,
                          transition: 'opacity .35s ease',
                        }}
                      />
                    ))}
                  </>
                )}
                {LAMPS.filter((l) => l.p === p.key).map((l, i) => (
                  <span
                    key={i}
                    className="lb-anim absolute rounded-full"
                    style={{
                      left: l.x,
                      top: l.y,
                      width: l.r * 2.4,
                      height: l.r * 2.4,
                      transform: 'translate(-50%,-50%)',
                      background: 'radial-gradient(circle, rgba(255,196,110,0.55) 0%, rgba(255,160,70,0.2) 38%, transparent 70%)',
                      animation: `lb-lamp ${l.d}s ease-in-out ${-l.o}s infinite`,
                    }}
                  />
                ))}
                {/* dust: small slow motes behind, bigger faster ones in front */}
                {(p.key === 'far' ? motes.far : p.key === 'nearmid' ? motes.near : []).map((m, i) => (
                  <span
                    key={i}
                    className="lb-anim absolute rounded-full"
                    style={{
                      left: m.x,
                      top: m.y,
                      width: m.s,
                      height: m.s,
                      background: '#ffe9bf',
                      boxShadow: '0 0 6px rgba(255,220,150,0.8)',
                      '--dx': `${m.dx}px`,
                      opacity: 0,
                      animation: `lb-mote ${m.d}s linear ${-m.t}s infinite`,
                    }}
                  />
                ))}
              </div>

              {p.key === 'base' && (
                <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ clipPath: 'polygon(520px 0, 1090px 0, 1004px 238px, 606px 238px)' }}>
                  <img
                    ref={chartRef}
                    src={LAY + 'chart.webp'}
                    alt=""
                    draggable="false"
                    className="absolute max-w-none select-none"
                    style={{ left: 640, top: -250, width: 520, height: 520, opacity: 0.07, mixBlendMode: 'screen', transform: 'scaleY(.5) translateY(120px)', transformOrigin: '50% 50%' }}
                  />
                </div>
              )}
              {p.key === 'base' && (
                <div className="pointer-events-none absolute inset-0" aria-hidden="true" ref={reg('base')} style={planeStyle}>
                  {[
                    [708, 566],
                    [849, 566],
                  ].map(([x, y], i) => (
                    <img
                      key={i}
                      src={LAY + `relief-${'ab'[i]}.webp`}
                      alt=""
                      draggable="false"
                      className="absolute max-w-none select-none"
                      style={{
                        left: x,
                        top: y,
                        width: 44,
                        height: 176,
                        opacity: 0.55,
                        mixBlendMode: 'screen',
                        maskImage: 'linear-gradient(transparent, #000 18%, #000 85%, transparent)',
                        WebkitMaskImage: 'linear-gradient(transparent, #000 18%, #000 85%, transparent)',
                      }}
                    />
                  ))}
                </div>
              )}
              {p.key === 'far' && (
                <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true" ref={reg('far')} style={planeStyle}>
                  {BEAMS.map((b, bi) => (
                    <div key={bi} className="absolute" style={{ left: b.x, top: 450, width: b.w + 70, height: 300, clipPath: `polygon(0 0, ${b.w}px 0, ${b.w + 70}px 100%, 70px 100%)` }}>
                      <BirdShadow bird={BIRDS[bi]} dw={86} y={70 + bi * 50} from={-120} to={b.w + 190} dur={34} delay={-bi * 11 - 4} skew={-14} flat={0.95} />
                    </div>
                  ))}
                  <div className="absolute" style={{ left: 380, top: 768, width: 840, height: 110, clipPath: 'polygon(70px 0, 770px 0, 840px 100%, 0 100%)' }}>
                    <BirdShadow bird={BIRDS[3]} dw={250} y={22} from={-300} to={1140} dur={46} delay={-14} skew={-38} flat={0.4} />
                    <BirdShadow bird={BIRDS[4]} dw={190} y={52} from={1140} to={-300} dur={58} delay={-40} skew={-38} flat={0.4} />
                  </div>
                  <img
                    src={LAY + 'dust-a.webp'}
                    alt=""
                    draggable="false"
                    className="lb-anim absolute max-w-none select-none"
                    style={{ left: -60, top: 40, width: 1720, opacity: 0.1, mixBlendMode: 'screen', animation: 'lb-drift 70s ease-in-out infinite alternate' }}
                  />
                </div>
              )}
              {p.key === 'mid' && (
                <div className="pointer-events-none absolute inset-0" aria-hidden="true" ref={reg('mid')} style={planeStyle}>
                  {[
                    { x: 330, y: 722, w: 330, flip: false },
                    { x: 940, y: 722, w: 330, flip: true },
                  ].map((b, i) => (
                    <img
                      key={i}
                      src={LAY + 'bench-a.webp'}
                      alt=""
                      draggable="false"
                      className="absolute max-w-none select-none"
                      style={{ left: b.x, top: b.y, width: b.w, transform: b.flip ? 'scaleX(-1)' : undefined, filter: 'brightness(.8)' }}
                    />
                  ))}
                  {PAGES.map((g, i) => (
                    <img
                      key={i}
                      src={LAY + `sheet-${g.n}.webp`}
                      alt=""
                      draggable="false"
                      className="lb-anim absolute max-w-none select-none"
                      style={{ left: g.x, top: 722, width: g.w, '--px2': `${g.dx}px`, '--rt': `${g.rt}deg`, opacity: 0, animation: `lb-page ${g.d}s ease-out ${-g.t}s infinite` }}
                    />
                  ))}
                </div>
              )}
              {p.key === 'nearmid' && (
                <div className="pointer-events-none absolute inset-0" aria-hidden="true" ref={reg('nearmid')} style={planeStyle}>
                  {[
                    { x: 300, h: 300, f: 'lamp-a', d: 7.5, o: 0 },
                    { x: 1240, h: 250, f: 'lamp-b', d: 9.2, o: 3.1 },
                  ].map((l, i) => (
                    <div
                      key={i}
                      className="lb-anim absolute"
                      style={{ left: l.x, top: -8, height: l.h, width: l.h * (l.f === 'lamp-a' ? 0.278 : 0.346), transformOrigin: '50% 0', animation: `lb-sway ${l.d}s ease-in-out ${-l.o}s infinite` }}
                    >
                      <img src={LAY + l.f + '.webp'} alt="" draggable="false" className="absolute inset-0 h-full w-full max-w-none select-none" />
                      <span
                        className="lb-anim absolute left-1/2 rounded-full"
                        style={{
                          top: '84%',
                          width: 70,
                          height: 70,
                          transform: 'translate(-50%,-50%)',
                          background: 'radial-gradient(circle, rgba(255,190,100,.6), transparent 70%)',
                          mixBlendMode: 'screen',
                          animation: `lb-flame ${2.6 + i}s ease-in-out infinite`,
                        }}
                      />
                    </div>
                  ))}
                  <img
                    src={LAY + 'dust-b.webp'}
                    alt=""
                    draggable="false"
                    className="lb-anim absolute max-w-none select-none"
                    style={{ left: -80, top: 0, width: 1760, opacity: 0.1, mixBlendMode: 'screen', animation: 'lb-drift 46s ease-in-out infinite alternate' }}
                  />
                </div>
              )}
            </div>
          ))}

          {/* doors: tap targets and signs, riding with the back wall */}
          <div ref={reg('base')} className="absolute inset-0" style={planeStyle}>
            {ROOMS.map((r, i) => (
              <button
                key={r.id}
                type="button"
                className="lb-door absolute rounded-[40px_40px_2px_2px]"
                aria-label={`Enter the ${r.name}`}
                style={{
                  left: r.box[0] - (phone ? 6 : 0),
                  top: r.box[1],
                  width: r.box[2] + (phone ? 12 : 0),
                  height: r.box[3],
                  cursor: 'pointer',
                  background: 'transparent',
                  touchAction: 'manipulation',
                }}
                onMouseEnter={() => setHot(i)}
                onMouseLeave={() => setHot(-1)}
                onFocus={() => setHot(i)}
                onBlur={() => setHot(-1)}
                onPointerDown={() => setHot(i)}
                onClick={() => fadeThrough(() => navigate(`/library/${r.id}`))}
              />
            ))}
            {ROOMS.map((r, i) => (
              <Plaque key={r.id} room={r} cx={r.cx} y={548} />
            ))}
          </div>

          <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 58%, transparent 50%, rgba(0,0,0,0.6) 100%)' }} />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">The Library</h1>
        <p className="mt-1 font-serif text-sm italic text-[#efe3c9] md:text-base">Walk the hall. Each door is a room.</p>
      </div>

      <Link
        to="/"
        aria-label="Back to campus"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          fadeThrough(() => navigate('/'))
        }}
        className="absolute top-4 left-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-4 md:px-5 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        <span className="md:hidden">‹ Campus</span>
        <span className="hidden md:inline">Back to campus</span>
      </Link>
    </main>
  )
}

export default function LibraryHall() {
  const [phone, setPhone] = useState(() => typeof window !== 'undefined' && window.innerWidth < 700)
  useEffect(() => {
    const f = () => setPhone(window.innerWidth < 700)
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  return <AtriumHall phone={phone} />
}
