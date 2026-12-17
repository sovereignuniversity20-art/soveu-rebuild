import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, Navigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { CarvedFrame, rng } from './museumArt'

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

const WORKS = [
  { id: 'planet', phi: 0, w: 300, h: 375, src: BASE + 'card-planet.webp', title: 'An eyeball planet', credit: 'Science art by SoveU', station: '/museum/sky' },
  { id: 'galaxy', phi: 17, w: 300, h: 375, src: BASE + 'card-galaxy.webp', title: 'An X-ray galaxy', credit: 'Science art by SoveU', station: '/museum/sky' },
  { id: 'banneker', phi: 33, w: 270, h: 375, src: BASE + 'banneker-portrait.webp', title: 'Imagined Banneker', credit: 'Not a portrait. No portraits exist.', station: '/museum/sky#banneker' },
  {
    id: 'timbuktu',
    phi: 52,
    w: 440,
    h: 246,
    src: BASE + 'timbuktu-scene.webp',
    title: 'A star manual, Timbuktu, 1733',
    credit: 'Illustration, not a photograph. AI-assisted art by SoveU, made with Midjourney.',
    station: '/museum/sky#timbuktu',
    heading: 'The Important Stars Among the Multitude of the Heavens',
    sub: 'Copied in Timbuktu, 1733',
    body: 'Timbuktu was a city of scholar families, and many kept libraries at home. The Mamma Haidara library holds this star manual, copied in 1733 to train scholars in astronomy. It teaches how to use the movement of the stars to work out when the seasons begin.',
    note: 'We link to the scans because the Mamma Haidara library asks for permission before anyone reproduces its manuscripts.',
    scanUrl: null, // Internet Archive scan link goes here once Hero confirms the exact page
  },
  { id: 'ghana', phi: 74, w: 440, h: 246, src: BASE + 'ghana-scene.webp', title: 'The dish at Kuntunse, Ghana', credit: '', station: '/museum/sky#ghana' },
  { id: 'sirius', phi: 92, w: 310, h: 310, src: BASE + 'sirius.webp', title: 'Sirius and its companion', credit: '', station: '/museum/sky#sirius' },
  { id: 'blazar', phi: 109, w: 300, h: 375, src: BASE + 'card-blazar.webp', title: 'A blazar jet', credit: '', station: '/museum/sky#people' },
]
const MAX_THETA = WORKS[WORKS.length - 1].phi
const FRAME_CY = -90 // vertical centre of every frame, relative to eye level

const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

export default function MuseumGallery() {
  const { user, loading } = useAuth()
  const [params] = useSearchParams()
  const allowed = !!user || (import.meta.env.DEV && params.get('preview') === 'scholar')
  const [idx, setIdx] = useState(0)
  const [sel, setSel] = useState(null) // index of the framed work stepped up to
  const [list, setList] = useState(false)
  const [scale, setScale] = useState(1)
  const scene = useRef(null)
  const rig = useRef(null)
  const world = useRef(null)
  const st = useRef({ theta: 0, target: 0, zoom: 0, zoomTarget: 0, px: 0, py: 0, tx: 0, ty: 0, drag: null, moved: false })

  const panels = useMemo(() => {
    const out = []
    for (let a = -60; a <= MAX_THETA + 60; a += STEP) out.push(a)
    return out
  }, [])
  const dust = useMemo(() => {
    const r = rng(23)
    return Array.from({ length: 26 }, () => ({ a: r() * 120 - 5, y: -480 + r() * 760, s: 1.5 + r() * 2.5, d: 14 + r() * 18, t: r() * 20 }))
  }, [])

  const goTo = useCallback((i) => {
    const n = clamp(i, 0, WORKS.length - 1)
    setIdx(n)
    st.current.target = WORKS[n].phi
  }, [])

  const stepUp = useCallback(
    (i) => {
      goTo(i)
      setSel(i)
      st.current.zoomTarget = 1
    },
    [goTo]
  )
  const stepBack = useCallback(() => {
    setSel(null)
    st.current.zoomTarget = 0
  }, [])

  /* Fit the room to the screen. */
  useEffect(() => {
    const el = scene.current
    if (!el) return
    const measure = () => setScale(clamp(Math.min(el.clientWidth / 1250, el.clientHeight / 760), 0.5, 1.15))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [allowed])

  /* The animation loop: walking, stepping up, camera drift, sway. */
  useEffect(() => {
    if (!allowed) return
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const t0 = performance.now()
    const s = st.current
    const tick = (now) => {
      const k = reduce ? 1 : 0.085
      s.theta += (s.target - s.theta) * k
      s.zoom += (s.zoomTarget - s.zoom) * (reduce ? 1 : 0.09)
      s.px += (s.tx - s.px) * 0.06
      s.py += (s.ty - s.py) * 0.06
      const sway = reduce ? 0 : Math.sin((now - t0) / 3600) * 0.35
      const bob = reduce ? 0 : Math.sin((now - t0) / 2300) * 3
      if (world.current) world.current.style.transform = `translateZ(${P - NEAR + R}px) rotateY(${(-s.theta).toFixed(3)}deg)`
      if (rig.current) {
        const dx = (s.px * -46 + sway * 14) * (1 - s.zoom * 0.7)
        const dy = s.py * -18 + bob
        rig.current.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, ${(s.zoom * 520).toFixed(1)}px) rotateY(${(s.px * 2.4 + sway).toFixed(3)}deg) rotateX(${(s.py * -1.4).toFixed(3)}deg)`
      }
      if (scene.current) {
        scene.current.style.setProperty('--sx', (s.px * -16).toFixed(2) + 'px')
        scene.current.style.setProperty('--sy', (s.py * -8).toFixed(2) + 'px')
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [allowed, list])

  /* Walking by hand: drag, wheel, keys. */
  useEffect(() => {
    const el = scene.current
    if (!allowed || !el) return
    const s = st.current
    const pxPerDeg = () => PX_PER_DEG * scale * (P / NEAR) * 0.88
    const down = (e) => {
      if (e.button > 0) return
      s.drag = { x: e.clientX, theta: s.target }
      s.moved = false
    }
    const move = (e) => {
      const r = el.getBoundingClientRect()
      s.tx = ((e.clientX - r.left) / r.width - 0.5) * 2
      s.ty = ((e.clientY - r.top) / r.height - 0.5) * 2
      if (!s.drag) return
      const dx = e.clientX - s.drag.x
      if (Math.abs(dx) > 6) s.moved = true
      if (s.moved) {
        s.target = clamp(s.drag.theta - dx / pxPerDeg(), -4, MAX_THETA + 4)
      }
    }
    const up = () => {
      if (s.drag && s.moved) {
        const near = WORKS.reduce((b, w, i) => (Math.abs(w.phi - s.target) < Math.abs(WORKS[b].phi - s.target) ? i : b), 0)
        setIdx(near)
        s.target = WORKS[near].phi
        if (sel !== null) {
          setSel(null)
          s.zoomTarget = 0
        }
      }
      s.drag = null
    }
    let wheelTimer = 0
    const wheel = (e) => {
      e.preventDefault()
      s.target = clamp(s.target + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * 0.06, -4, MAX_THETA + 4)
      window.clearTimeout(wheelTimer)
      wheelTimer = window.setTimeout(() => {
        const near = WORKS.reduce((b, w, i) => (Math.abs(w.phi - s.target) < Math.abs(WORKS[b].phi - s.target) ? i : b), 0)
        setIdx(near)
        s.target = WORKS[near].phi
      }, 140)
      if (sel !== null) {
        setSel(null)
        s.zoomTarget = 0
      }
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
  }, [allowed, scale, sel, list])

  useEffect(() => {
    const key = (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault()
        goTo(idx + 1)
        if (sel !== null) stepBack()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        goTo(idx - 1)
        if (sel !== null) stepBack()
      } else if (e.key === 'Escape' && sel !== null) stepBack()
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [idx, sel, goTo, stepBack])

  if (loading) return <main className="h-[100svh] bg-[#0b1426]" />
  if (!allowed) return <Navigate to="/museum" replace />

  const cur = sel !== null ? WORKS[sel] : null

  return (
    <main className="relative h-[100svh] w-full overflow-hidden bg-[#070d1b] text-[#f1e6cf]" aria-label="The Melanated Cosmos gallery">
      <style>{`
        @keyframes mg-dust { 0% { opacity: 0; transform: translateY(0) } 15% { opacity: .55 } 85% { opacity: .5 } 100% { opacity: 0; transform: translateY(-90px) } }
        .mg-panel { backface-visibility: hidden }
        .mg-frame-btn { cursor: pointer; background: none; border: 0; padding: 0; display: block }
        .mg-frame-btn:focus-visible { outline: 3px solid #e9bd6a; outline-offset: 6px }
        @media (prefers-reduced-motion: reduce) { .mg-dust { animation: none !important; opacity: .3 } }
      `}</style>

      {!list && (
        <div ref={scene} className="absolute inset-0 touch-pan-y select-none" style={{ perspective: P, perspectiveOrigin: '50% 46%', cursor: 'grab', '--sx': '0px', '--sy': '0px' }}>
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
                        background: `linear-gradient(180deg, #0a1428 0%, #14264a 38%, #172c52 62%, #0c1730 94%), #12223f`,
                      }}
                    >
                      {/* baseboard with a gold rail */}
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

                  {/* dust in the light */}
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

                  {/* works */}
                  {WORKS.map((w, i) => {
                    const top = FRAME_CY - w.h / 2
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
                        {/* shadow thrown on the wall, shifting against the camera */}
                        <div
                          className="absolute"
                          style={{
                            left: -w.w / 2 - 6,
                            top: top + 16,
                            width: w.w + 12,
                            height: w.h + 12,
                            transform: `translateZ(${-R + 22}px) translate(var(--sx), var(--sy))`,
                            background: 'rgba(0,0,0,0.6)',
                            filter: 'blur(16px)',
                          }}
                        />
                        {/* frame thickness: dark backing slabs between wall and face */}
                        {[OFF - 6, OFF - 16, OFF - 26].map((z, n) => (
                          <div
                            key={n}
                            className="absolute"
                            style={{ left: -w.w / 2, top, width: w.w, height: w.h, background: `rgb(${28 - n * 4}, ${16 - n * 2}, ${9 - n})`, transform: `translateZ(${-R + z}px)` }}
                          />
                        ))}
                        <div className="absolute" style={{ left: -w.w / 2, top, width: w.w, height: w.h, transform: `translateZ(${-R + OFF}px)` }}>
                          <button
                            type="button"
                            className="mg-frame-btn"
                            aria-label={`${w.title}. Step up to look closer.`}
                            onClick={() => {
                              if (!st.current.moved) stepUp(i)
                            }}
                          >
                            <CarvedFrame w={w.w} h={w.h} src={w.src} alt={w.title} thickness={w.w > 400 ? 30 : 28} />
                          </button>
                        </div>
                        {/* label plaque */}
                        <div className="absolute pointer-events-none text-center" style={{ left: -w.w / 2, width: w.w, top: top + w.h + 24, transform: `translateZ(${-R + OFF - 4}px)` }}>
                          <div
                            className="mx-auto inline-block rounded-[3px] px-3 py-1.5"
                            style={{ background: 'linear-gradient(#1b1510,#120d09)', border: '1px solid rgba(201,162,75,0.6)', boxShadow: '0 4px 14px rgba(0,0,0,0.5)' }}
                          >
                            <div className="font-serif text-[15px] leading-tight text-[#f1e6cf]">{w.title}</div>
                            {w.credit && <div className="mt-0.5 text-[11px] leading-tight text-[#cdbfa0]">{w.credit}</div>}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          </div>
          {/* vignette so the room falls off into dark */}
          <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 52%, transparent 40%, rgba(0,0,0,0.7) 100%)' }} />
        </div>
      )}

      {list && (
        <div className="absolute inset-0 overflow-y-auto px-4 pb-32 pt-32">
          <ul className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-2">
            {WORKS.map((w) => (
              <li key={w.id} className="rounded-2xl border border-[#c9a24b]/40 bg-[#0e1730] p-4">
                <img src={w.src} alt={w.title} className="mb-3 max-h-64 w-full rounded-lg object-cover" loading="lazy" />
                <h2 className="font-serif text-lg">{w.title}</h2>
                {w.credit && <p className="mt-1 text-sm text-[#cdbfa0]">{w.credit}</p>}
                <Link to={w.station} className="mt-2 inline-block text-sm underline underline-offset-4">
                  Read more at the exhibit
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* chrome */}
      <div className={`pointer-events-none absolute inset-x-0 top-[74px] z-10 text-center transition-opacity ${cur ? 'opacity-0' : ''}`} style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-2xl uppercase tracking-[0.06em] md:text-3xl">The Melanated Cosmos</h1>
        <p className="mt-1 text-sm text-[#efe3c9]">{list ? 'All the works in this room.' : 'Drag, scroll or use the arrow keys to walk the wall.'}</p>
      </div>

      <div className="absolute bottom-5 left-4 z-10 flex gap-2">
        <Link to="/museum" className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 px-5 text-sm backdrop-blur">
          Back to the hall
        </Link>
        <button
          type="button"
          onClick={() => {
            setList((v) => !v)
            stepBack()
          }}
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
            onClick={() => {
              goTo(idx - 1)
              stepBack()
            }}
            disabled={idx === 0}
            aria-label="Previous work"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg backdrop-blur disabled:opacity-35"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => {
              goTo(idx + 1)
              stepBack()
            }}
            disabled={idx === WORKS.length - 1}
            aria-label="Next work"
            className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg backdrop-blur disabled:opacity-35"
          >
            ›
          </button>
        </div>
      )}

      {/* the step-up card */}
      {cur && !list && (
        <aside
          className="absolute inset-x-3 bottom-[72px] z-20 mx-auto max-h-[46svh] max-w-xl overflow-y-auto rounded-2xl border border-[#c9a24b]/60 bg-[#0c0b10]/92 p-4 backdrop-blur md:left-auto md:right-6 md:top-[150px] md:bottom-auto md:mx-0 md:max-h-[60svh] md:w-[380px]"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <h2 className="font-serif text-xl leading-snug">{cur.heading || cur.title}</h2>
            <button type="button" onClick={stepBack} aria-label="Step back" className="inline-flex h-[40px] min-w-[40px] items-center justify-center rounded-full border border-[#c9a24b]/55 text-lg">
              ×
            </button>
          </div>
          {cur.sub && <p className="mt-1 text-sm text-[#cdbfa0]">{cur.sub}</p>}
          {cur.body && <p className="mt-3 text-[15px] leading-relaxed">{cur.body}</p>}
          {cur.credit && <p className="mt-3 text-sm text-[#cdbfa0]">{cur.credit}</p>}
          {cur.scanUrl && (
            <a href={cur.scanUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-sm underline underline-offset-4">
              See the scan at the Internet Archive
            </a>
          )}
          {cur.note && <p className="mt-3 text-sm text-[#cdbfa0]">{cur.note}</p>}
          <Link to={cur.station} className="mt-4 inline-flex min-h-[44px] items-center rounded-full bg-[#e9bd6a] px-5 text-sm font-semibold text-[#1a1208]">
            Read more at the exhibit
          </Link>
        </aside>
      )}
    </main>
  )
}
