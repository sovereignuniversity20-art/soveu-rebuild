import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { CarvedFrame, rng } from './museumArt'
import SkyDeck from './SkyDeck'
import AlmanacBook from './AlmanacBook'

/* The Melanated Cosmos gallery: a curved navy room you walk along.
 * It is real 3D (CSS perspective), not a flat picture:
 *   - the wall is a ring of narrow panels, so it bends away from you
 *   - each frame hangs about 36px in front of the wall, with a shadow and a
 *     pool of warm light on the wall behind it, so it reads as off the wall
 *   - dragging, scrolling or the arrow keys walk you along the wall, and the
 *     camera drifts a little with your pointer so the depth shows
 * Scholars only. A visitor is sent back to the hallway. */

const BASE = '/media/museum/sky/'
const P = 1100 // perspective
const R = 1800 // wall radius
const NEAR = 950 // camera to the wall in front of you
const STEP = 2 // degrees per wall panel
const EYE_TOP = -560
const EYE_BOT = 330
const OFF = 36 // how far a frame stands off the wall
const PX_PER_DEG = (R * Math.PI) / 180 // wall pixels per degree

/* Everything on the wall, in the order of the story, left to right.
 * kind: intro (the Begin here panel), frame, disc (a round mounted artifact),
 * table (the almanac you can turn the pages of). A frame opens that stop
 * on its own; the Begin here panel opens the whole story with its transitions. */
const WORKS = [
  { id: 'intro', kind: 'intro', phi: 0, w: 280, h: 360, title: 'Begin here', credit: 'The whole story, in order', open: { mode: 'story', station: 'intro' } },
  {
    id: 'banneker',
    kind: 'frame',
    phi: 19,
    w: 270,
    h: 375,
    src: BASE + 'banneker-portrait.webp',
    title: 'Imagined Banneker',
    credit: 'Not a portrait. No portraits exist.',
    open: { mode: 'entry', station: 'banneker' },
  },
  { id: 'almanac', kind: 'table', phi: 38, w: 340, h: 200, title: 'Banneker’s almanac, 1792', credit: 'Real pages. Turn them.', open: { book: true } },
  {
    id: 'zodiac',
    kind: 'disc',
    phi: 57,
    w: 330,
    h: 330,
    src: BASE + 'zodiac-ring.webp',
    title: 'The Dendera zodiac',
    credit: 'Engraving, Description de l’Egypte, 1822',
    open: { mode: 'entry', station: 'dendera' },
  },
  {
    id: 'timbuktu',
    kind: 'frame',
    phi: 78,
    w: 440,
    h: 246,
    src: BASE + 'timbuktu-scene.webp',
    title: 'A star manual, Timbuktu, 1733',
    credit: 'Illustration, not a photograph. AI-assisted art by SoveU.',
    open: { mode: 'entry', station: 'timbuktu' },
  },
  { id: 'ghana', kind: 'frame', phi: 99, w: 440, h: 246, src: BASE + 'ghana-scene.webp', title: 'The dish at Kuntunse, Ghana', credit: '', open: { mode: 'entry', station: 'ghana' } },
  { id: 'sirius', kind: 'frame', phi: 117, w: 310, h: 310, src: BASE + 'sirius.webp', title: 'Sirius and its companion', credit: '', open: { mode: 'entry', station: 'sirius' } },
  {
    id: 'nommo-raised',
    kind: 'frame',
    phi: 135,
    w: 270,
    h: 360,
    src: BASE + 'dogon-nommo-raised.webp',
    title: 'Nommo figure with raised arms',
    credit: 'Mopti Region, Mali. The Metropolitan Museum of Art.',
    open: { mode: 'entry', station: 'sirius' },
  },
  {
    id: 'satimbe',
    kind: 'frame',
    phi: 153,
    w: 250,
    h: 375,
    src: BASE + 'dogon-satimbe.webp',
    title: 'Face mask with female figure (satimbe)',
    credit: 'Dogon-style, Mali. The Cleveland Museum of Art.',
    open: { mode: 'entry', station: 'sirius' },
  },
  {
    id: 'imina-na',
    kind: 'frame',
    phi: 171,
    w: 110,
    h: 420,
    src: BASE + 'dogon-imina-na.webp',
    title: 'Imina Na (Great Mask)',
    credit: 'Bandiagara Escarpment, Mali. The Metropolitan Museum of Art.',
    open: { mode: 'entry', station: 'sirius' },
  },
  {
    id: 'nommo-female',
    kind: 'frame',
    phi: 189,
    w: 190,
    h: 410,
    src: BASE + 'dogon-nommo-female.webp',
    title: 'Standing female figure of a Nommo',
    credit: 'Southern Cliff, Mali. Brooklyn Museum.',
    open: { mode: 'entry', station: 'sirius' },
  },
  { id: 'planet', kind: 'frame', phi: 207, w: 300, h: 375, src: BASE + 'card-planet.webp', title: 'An eyeball planet', credit: 'Science art by SoveU', open: { mode: 'entry', station: 'people' } },
  { id: 'galaxy', kind: 'frame', phi: 224, w: 300, h: 375, src: BASE + 'card-galaxy.webp', title: 'An X-ray galaxy', credit: 'Science art by SoveU', open: { mode: 'entry', station: 'people' } },
  { id: 'blazar', kind: 'frame', phi: 241, w: 300, h: 375, src: BASE + 'card-blazar.webp', title: 'A blazar jet', credit: 'Science art by SoveU', open: { mode: 'entry', station: 'people' } },
]
const MAX_THETA = WORKS[WORKS.length - 1].phi
const FRAME_CY = -90 // vertical centre of every frame, relative to eye level

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export default function MuseumGallery() {
  const { user, loading } = useAuth()
  const [params] = useSearchParams()
  // Everyone can walk the room. Signed-out visitors get a preview of the first stop; a free Origins account opens the rest.
  const member = !!user || (import.meta.env.DEV && params.get('preview') === 'scholar')
  const allowed = true
  const [gate, setGate] = useState(false)
  const [idx, setIdx] = useState(0)
  const [deck, setDeck] = useState(null) // { mode, station } while a slideshow is open
  const [book, setBook] = useState(false)
  const [list, setList] = useState(false)
  const [scale, setScale] = useState(1)
  const scene = useRef(null)
  const rig = useRef(null)
  const world = useRef(null)
  const st = useRef({ theta: 0, target: 0, zoom: 0, zoomTarget: 0, drag: null, moved: false })
  const busy = !!deck || book

  const panels = useMemo(() => {
    const out = []
    for (let a = -60; a <= MAX_THETA + 60; a += STEP) out.push(a)
    return out
  }, [])
  const dust = useMemo(() => {
    const r = rng(23)
    return Array.from({ length: 30 }, () => ({ a: r() * (MAX_THETA + 10) - 5, y: -480 + r() * 760, s: 1.5 + r() * 2.5, d: 14 + r() * 18, t: r() * 20 }))
  }, [])

  const goTo = useCallback((i) => {
    const n = clamp(i, 0, WORKS.length - 1)
    setIdx(n)
    st.current.target = WORKS[n].phi
  }, [])

  /* Step up to a work, then open it. */
  const activate = useCallback(
    (i) => {
      if (busy) return
      goTo(i)
      if (!member && i !== 0) {
        setGate(true)
        return
      }
      st.current.zoomTarget = 1
      window.setTimeout(() => {
        const o = !member ? { mode: 'preview' } : WORKS[i].open
        if (o.book) setBook(true)
        else setDeck(o)
      }, 650)
    },
    [busy, goTo, member]
  )
  const closeAll = useCallback(() => {
    setDeck(null)
    setBook(false)
    st.current.zoomTarget = 0
  }, [])

  useEffect(() => {
    const el = scene.current
    if (!el) return
    const measure = () => setScale(clamp(Math.min(el.clientWidth / 1250, el.clientHeight / 760), 0.5, 1.15))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [allowed, list])

  /* The room is locked. The only camera movement is walking along the wall and
   * a slow push in and out (the z axis). No sideways or up and down shake. */
  useEffect(() => {
    if (!allowed) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const t0 = performance.now()
    const s = st.current
    const tick = (now) => {
      s.theta += (s.target - s.theta) * (reduce ? 1 : 0.085)
      s.zoom += (s.zoomTarget - s.zoom) * (reduce ? 1 : 0.09)
      const bob = reduce ? 0 : Math.sin((now - t0) / 4300) * 14
      if (world.current) world.current.style.transform = `translateZ(${P - NEAR + R}px) rotateY(${(-s.theta).toFixed(3)}deg)`
      if (rig.current) rig.current.style.transform = `translate3d(0, 0, ${(s.zoom * 560 + bob).toFixed(1)}px)`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [allowed, list])

  /* Walking by hand. Drag or swipe from left to right to walk forward. */
  useEffect(() => {
    const el = scene.current
    if (!allowed || !el || list) return
    const s = st.current
    const pxPerDeg = () => PX_PER_DEG * scale * (P / NEAR) * 0.88
    const snap = () => {
      const near = WORKS.reduce((b, w, i) => (Math.abs(w.phi - s.target) < Math.abs(WORKS[b].phi - s.target) ? i : b), 0)
      setIdx(near)
      s.target = WORKS[near].phi
    }
    const down = (e) => {
      if (e.button > 0) return
      s.drag = { x: e.clientX, theta: s.target }
      s.moved = false
    }
    const move = (e) => {
      if (!s.drag) return
      const dx = e.clientX - s.drag.x
      if (Math.abs(dx) > 6) s.moved = true
      if (s.moved) s.target = clamp(s.drag.theta + dx / pxPerDeg(), -4, MAX_THETA + 4)
    }
    const up = () => {
      if (s.drag && s.moved) snap()
      s.drag = null
      window.setTimeout(() => (s.moved = false), 0)
    }
    let wheelTimer = 0
    const wheel = (e) => {
      e.preventDefault()
      s.target = clamp(s.target + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.06, -4, MAX_THETA + 4)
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
  }, [allowed, scale, list])

  useEffect(() => {
    if (busy) return
    const key = (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        goTo(idx + 1)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goTo(idx - 1)
      } else if (e.key === 'Enter' && !list && document.activeElement === document.body) activate(idx)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [idx, goTo, busy, activate, list])

  if (loading) return <main className="h-[100svh] bg-[#0b1426]" />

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
    <main className="relative h-[100svh] w-full overflow-hidden bg-[#070d1b] text-[#f1e6cf]" aria-label="The Melanated Cosmos gallery">
      <style>{`
        @keyframes mg-dust { 0% { opacity: 0; transform: translateY(0) } 15% { opacity: .55 } 85% { opacity: .5 } 100% { opacity: 0; transform: translateY(-90px) } }
        @keyframes mg-glow { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
        .mg-panel { backface-visibility: hidden }
        .mg-frame-btn { cursor: pointer; background: none; border: 0; padding: 0; display: block }
        .mg-frame-btn:focus-visible { outline: 3px solid #e9bd6a; outline-offset: 6px }
        @media (prefers-reduced-motion: reduce) { .mg-dust, .mg-glow { animation: none !important; opacity: .4 } }
      `}</style>

      {!list && (
        <div ref={scene} className="absolute inset-0 touch-pan-y select-none" style={{ perspective: P, perspectiveOrigin: '50% 46%', cursor: 'grab' }}>
          <div className="absolute left-1/2 h-0 w-0" style={{ top: 'calc(50% + 46px)', transformStyle: 'preserve-3d' }}>
            <div style={{ transformStyle: 'preserve-3d', transform: `scale(${scale})` }}>
              <div ref={rig} style={{ transformStyle: 'preserve-3d' }}>
                <div ref={world} style={{ transformStyle: 'preserve-3d' }}>
                  {/* the wall, a ring of narrow panels */}
                  {panels.map((a) => (
                    <div
                      key={a}
                      className="mg-panel absolute"
                      style={{
                        left: -32.5,
                        top: EYE_TOP,
                        width: 65,
                        height: EYE_BOT - EYE_TOP,
                        transform: `rotateY(${a}deg) translateZ(${-R}px)`,
                        background: 'linear-gradient(180deg, #0a1428 0%, #14264a 38%, #172c52 62%, #0c1730 94%), #12223f',
                      }}
                    >
                      <div className="absolute inset-x-0 bottom-0 h-[34px]" style={{ background: 'linear-gradient(#3a2415, #24150c)', borderTop: '2px solid #c9a24b' }} />
                      <div className="absolute inset-x-0 top-0 h-[10px]" style={{ background: 'linear-gradient(#caa04a, #8a6a2c)' }} />
                    </div>
                  ))}

                  {/* floor and ceiling */}
                  <div
                    className="absolute"
                    style={{
                      left: -R,
                      top: -R,
                      width: R * 2,
                      height: R * 2,
                      transform: `translateY(${EYE_BOT}px) rotateX(90deg)`,
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, #4a2f1c 0%, #33200f 45%, #1a0f07 72%, #080402 100%)',
                    }}
                  />
                  <div
                    className="absolute"
                    style={{
                      left: -R,
                      top: -R,
                      width: R * 2,
                      height: R * 2,
                      transform: `translateY(${EYE_TOP}px) rotateX(90deg)`,
                      borderRadius: '50%',
                      background: 'radial-gradient(circle, #0a1020 30%, #060a14 100%)',
                    }}
                  />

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
                        transform: `rotateY(${d.a}deg) translateZ(${-(R - 260)}px)`,
                        animation: `mg-dust ${d.d}s linear ${-d.t}s infinite`,
                      }}
                    />
                  ))}

                  {WORKS.map((w, i) => {
                    const top = FRAME_CY - w.h / 2
                    const onClick = () => {
                      if (!st.current.moved) activate(i)
                    }
                    return (
                      <div key={w.id} className="absolute" style={{ left: 0, top: 0, transformStyle: 'preserve-3d', transform: `rotateY(${w.phi}deg)` }}>
                        {/* warm pool of light on the wall behind */}
                        <div
                          className="absolute"
                          style={{
                            left: -w.w * 0.65,
                            top: top - 90,
                            width: w.w * 1.3,
                            height: w.h + 260,
                            transform: `translateZ(${-R + 50}px)`,
                            background: 'radial-gradient(ellipse at 50% 40%, rgba(255,205,130,0.34), rgba(255,170,90,0.1) 50%, transparent 72%)',
                          }}
                        />

                        {w.kind !== 'table' && (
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
                                filter: 'blur(16px)',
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
                              <button type="button" className="mg-frame-btn" aria-label={`${w.title}. Open.`} onClick={onClick} style={{ borderRadius: w.kind === 'disc' ? '50%' : 0 }}>
                                {w.kind === 'frame' && <CarvedFrame w={w.w} h={w.h} src={w.src} alt={w.title} thickness={w.w > 400 ? 30 : 28} />}
                                {w.kind === 'intro' && (
                                  <div className="relative">
                                    <CarvedFrame w={w.w} h={w.h} src={BASE + 'sky-night.webp'} alt="" thickness={28} />
                                    <div className="absolute inset-[34px] flex flex-col items-center justify-center bg-[#05070f]/55 px-3 text-center">
                                      <span className="font-serif text-[15px] italic text-[#e7b95a]">Start here</span>
                                      <span className="mt-1 font-serif text-[28px] font-semibold leading-[1.05] text-[#f6ecd6]">The Melanated Cosmos</span>
                                      <span className="mt-3 text-[12px] leading-snug text-[#f1e6cf]/85">Six stops. One story. Tap to begin.</span>
                                    </div>
                                  </div>
                                )}
                                {w.kind === 'disc' && (
                                  <div
                                    className="relative overflow-hidden rounded-full"
                                    style={{
                                      width: w.w,
                                      height: w.h,
                                      background: 'radial-gradient(circle, #1a1410 0%, #0a0806 100%)',
                                      boxShadow: '0 0 0 12px #3a2315, 0 0 0 14px #caa04a, 0 0 0 26px #24150c, inset 0 0 40px rgba(0,0,0,0.8)',
                                    }}
                                  >
                                    <img
                                      src={w.src}
                                      alt="The Dendera zodiac, a round carved ceiling with a ring of figures around a central disc."
                                      draggable={false}
                                      className="h-full w-full select-none object-cover"
                                      style={{ mixBlendMode: 'screen', opacity: 0.95 }}
                                    />
                                  </div>
                                )}
                              </button>
                            </div>
                            {label(w, top + w.h + (w.kind === 'disc' ? 44 : 24), -R + OFF - 4)}
                          </>
                        )}

                        {w.kind === 'table' && (
                          <>
                            {/* a table standing in the room, with the almanac lying open on it */}
                            {(() => {
                              const zt = -(R - 120)
                              const topY = EYE_BOT - 290
                              return (
                                <>
                                  <div
                                    className="absolute"
                                    style={{
                                      left: -w.w / 2,
                                      top: topY - w.h / 2,
                                      width: w.w,
                                      height: w.h,
                                      background: 'linear-gradient(135deg, #5a3720, #3a2112)',
                                      border: '2px solid #caa04a',
                                      borderRadius: 6,
                                      boxShadow: '0 0 60px rgba(0,0,0,0.7)',
                                      transform: `translateZ(${zt}px) rotateX(90deg)`,
                                    }}
                                  />
                                  {[
                                    [-1, -1],
                                    [1, -1],
                                    [-1, 1],
                                    [1, 1],
                                  ].map(([sx, sz], n) => (
                                    <div
                                      key={n}
                                      className="absolute"
                                      style={{
                                        left: sx * (w.w / 2 - 16) - 7,
                                        top: topY,
                                        width: 14,
                                        height: 150,
                                        background: 'linear-gradient(90deg,#2a170c,#4a2d1a)',
                                        transform: `translateZ(${zt + sz * (w.h / 2 - 16)}px)`,
                                      }}
                                    />
                                  ))}
                                  <button
                                    type="button"
                                    className="mg-frame-btn absolute"
                                    aria-label="Banneker’s almanac on the table. Turn the pages."
                                    onClick={onClick}
                                    style={{ left: -120, top: topY - 205, width: 240, height: 190, transform: `translateZ(${zt}px) rotateX(-58deg)`, transformOrigin: '50% 100%' }}
                                  >
                                    <span className="absolute inset-0 rounded-sm" style={{ background: '#d9cfb4', boxShadow: '0 0 0 4px #3a2315' }} />
                                    <img
                                      src="/media/museum/banneker/page-1.webp"
                                      alt=""
                                      draggable={false}
                                      className="absolute left-1/2 top-[4%] h-[92%] w-[40%] -translate-x-[103%] rounded-sm object-cover object-top"
                                    />
                                    <img src="/media/museum/banneker/page-4.webp" alt="" draggable={false} className="absolute left-1/2 top-[4%] h-[92%] w-[40%] rounded-sm object-cover object-top" />
                                    <span className="mg-glow absolute -inset-3 rounded-md" style={{ boxShadow: '0 0 40px 10px rgba(240,178,76,0.55)', animation: 'mg-glow 3s ease-in-out infinite' }} />
                                  </button>
                                  {label(w, topY + 40, zt + w.h / 2 + 6)}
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
          </div>
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 52%, transparent 40%, rgba(0,0,0,0.7) 100%)' }} />
        </div>
      )}

      {list && (
        <div className="absolute inset-0 overflow-y-auto px-4 pb-32 pt-32">
          <ul className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
            {WORKS.map((w, i) => (
              <li key={w.id} className="rounded-2xl border border-[#c9a24b]/40 bg-[#0e1730] p-4">
                {w.src && <img src={w.src} alt={w.title} className="mb-3 max-h-64 w-full rounded-lg object-cover" loading="lazy" />}
                <h2 className="font-serif text-lg">{w.title}</h2>
                {w.credit && <p className="mt-1 text-sm text-[#cdbfa0]">{w.credit}</p>}
                <button type="button" onClick={() => activate(i)} className="mt-2 inline-block text-sm underline underline-offset-4">
                  Open
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-[74px] z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-2xl uppercase tracking-[0.06em] md:text-3xl">The Melanated Cosmos</h1>
        <p className="mt-1 text-sm text-[#efe3c9]">{list ? 'All the works in this room.' : 'Swipe left to right, scroll or use the arrow keys to walk the wall. Tap a work to open it.'}</p>
      </div>

      <div className="absolute bottom-5 left-4 z-10 flex gap-2">
        <Link to="/museum" className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 px-5 text-sm backdrop-blur">
          Back to the hall
        </Link>
        <button
          type="button"
          onClick={() => setList((v) => !v)}
          className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 px-5 text-sm backdrop-blur"
          aria-pressed={list}
        >
          {list ? 'Walk the room' : 'List view'}
        </button>
      </div>

      {!list && (
        <div className="absolute bottom-5 right-4 z-10 flex gap-2">
          <button
            type="button"
            onClick={() => goTo(idx - 1)}
            disabled={idx === 0}
            aria-label="Previous work"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg backdrop-blur disabled:opacity-35"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => goTo(idx + 1)}
            disabled={idx === WORKS.length - 1}
            aria-label="Next work"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg backdrop-blur disabled:opacity-35"
          >
            ›
          </button>
        </div>
      )}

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
      {book && <AlmanacBook onClose={closeAll} />}
    </main>
  )
}
