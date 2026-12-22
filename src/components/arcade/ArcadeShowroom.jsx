import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { AISLES, GAMES } from '../../lib/arcadeGames'
import { AISLE, clamp } from '../museum/AisleHall'
import { CabinetPlane } from './ArcadeHall'

/* The Arcade on a wide screen: a stone hall with rows of machines down it. At rest
 * you see the row in front of you large and the next row set between its machines,
 * smaller; walk forward (scroll, drag, arrows, or the aisle buttons) and the next
 * row comes up close. Rows farther on spread out as they recede so each row always
 * sits in the gaps of the one before it, and no machine hides another. A screen
 * shows a still frame until you hover its machine, then it plays. */

const ART = '/media/arcade'
const FLOOR = 320
const CEIL = -560
const WH = FLOOR - CEIL
const STEP = 256 // the floor and wall patterns repeat every STEP, so the moving window of room can jump by STEP without a seam
const WIN = 4200
const PER = 5 // machines in a row, at most
const Z0 = 130 // a resting row is this far in front of the screen plane
const GAP = 430 // from one row to the next
const FMAX = 1.6

const chunk = (a, n) => Array.from({ length: Math.ceil(a.length / n) }, (_, i) => a.slice(i * n, i * n + n))
const fadeAt = (rel) => {
  if (rel <= -0.55) return 0
  if (rel < 0) return (rel + 0.55) / 0.55
  if (rel < 1) return 1 - rel * 0.15
  if (rel < 2) return 0.85 - (rel - 1) * 0.55
  if (rel < 2.6) return 0.3 * (1 - (rel - 2) / 0.6)
  return 0
}

export default function ArcadeShowroom({ onPlay }) {
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const stage = useRef(null)
  const scene = useRef(null)
  const slider = useRef(null)
  const bar = useRef(null)
  const lbls = useRef(null)
  const target = useRef(0)
  const cur = useRef(0)
  const [vw, setVw] = useState(() => window.innerWidth)
  const [vh, setVh] = useState(() => window.innerHeight)
  const [pick, setPick] = useState(null)
  const [flash, setFlash] = useState(null)
  const [hover, setHover] = useState(null)
  const [hint, setHint] = useState(true)
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)

  useEffect(() => {
    const ob = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onR = () => (setVw(window.innerWidth), setVh(window.innerHeight))
    window.addEventListener('resize', onR)
    return () => {
      document.body.style.overflow = ob
      window.removeEventListener('resize', onR)
    }
  }, [])

  // one row per run of up to PER games in an aisle; a row whose count is odd/even like the one before it is shifted half a step
  const rows = []
  for (const a of AISLES) {
    const gs = a.games.map((slug) => GAMES.find((g) => g.slug === slug)).filter(Boolean)
    chunk(gs, PER).forEach((games) => rows.push({ aisle: a, games }))
  }
  rows.forEach((r, i) => {
    const n = r.games.length
    r.shift = i > 0 && n % 2 === rows[i - 1].games.length % 2 ? 0.5 : 0
    r.z = Z0 + i * GAP
  })
  const N = rows.length
  const persp = Math.round(Math.max(vh * 1.1, vw * 0.7))
  const sc0 = persp / (persp + Z0)
  const screenW = Math.min(vw * 0.1, vh * 0.16)
  const screenPitch = screenW * 1.85
  const CW = screenW / sc0
  const P0 = screenPitch / sc0
  const RW = Math.round(2.6 * P0 * FMAX + 260)
  const CAM_MAX = (N - 1) * GAP
  const L = Z0 + (N - 1) * GAP + 1500
  const near = persp - 90
  const VP = 0.27
  const baseY0 = VP * vh + (vh / 2 - VP * vh + FLOOR) * sc0
  const camMax = useRef(CAM_MAX)
  camMax.current = CAM_MAX
  const geo = useRef({})
  geo.current = { persp, FMAX }

  const go = useCallback((v) => {
    target.current = clamp(v, 0, camMax.current)
    setHint(false)
  }, [])
  const snap = useCallback(() => {
    target.current = clamp(Math.round(target.current / GAP) * GAP, 0, camMax.current)
  }, [])

  useEffect(() => {
    let raf
    let last = performance.now()
    const dimf = new WeakMap()
    const tick = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      const diff = target.current - cur.current
      cur.current += diff * (1 - Math.pow(0.0009, dt))
      if (Math.abs(diff) < 0.05) cur.current = target.current
      const c = cur.current
      if (scene.current) {
        scene.current.style.transform = `translateZ(${c.toFixed(2)}px)`
        const { persp: P } = geo.current
        for (const el of scene.current.querySelectorAll('.ar-cab')) {
          const z = +el.dataset.z
          const rel = (z - c - Z0) / GAP
          const f = clamp((P + z - c) / (P + Z0), 0.2, FMAX)
          el.style.transform = `translate3d(${(+el.dataset.x * f - el.offsetWidth / 2).toFixed(1)}px, ${FLOOR - +el.dataset.h}px, ${-z}px)`
          const want = el.dataset.dim === '1' ? 0.26 : 1
          const d0 = dimf.get(el) ?? want
          const d1 = d0 + (want - d0) * Math.min(1, dt * 7)
          dimf.set(el, d1)
          const o = fadeAt(rel) * d1
          el.style.opacity = o.toFixed(3)
          el.style.visibility = o < 0.02 ? 'hidden' : 'visible'
        }
      }
      if (lbls.current) {
        for (const el of lbls.current.querySelectorAll('[data-lbl]')) {
          const rel = (+el.dataset.lbl - c - Z0) / GAP
          el.style.opacity = Math.max(0, 1 - Math.abs(rel) * 2.2).toFixed(3)
        }
      }
      if (slider.current) slider.current.style.transform = `translateZ(${-Math.floor(c / STEP) * STEP}px)`
      if (bar.current) bar.current.style.width = `${CAM_MAX ? (c / camMax.current) * 100 : 100}%`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [CAM_MAX])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    let idle
    const later = () => {
      clearTimeout(idle)
      idle = setTimeout(snap, 220)
    }
    const onWheel = (e) => {
      e.preventDefault()
      go(target.current + (e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY) * 1.1)
      later()
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    const step = (d) => go(Math.round(target.current / GAP) * GAP + d * GAP)
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === 'PageUp') (e.preventDefault(), step(1))
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S' || e.key === 'PageDown') (e.preventDefault(), step(-1))
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(camMax.current)
    }
    window.addEventListener('keydown', onKey)
    let drag = null
    const down = (e) => (drag = { y: e.clientY, t: target.current, moved: false })
    const move = (e) => {
      if (e.pointerType === 'mouse' && !drag) {
        const dx = e.clientX / window.innerWidth - 0.5
        const dy = e.clientY / window.innerHeight - 0.5
        el.style.perspectiveOrigin = `${50 + dx * 3}% ${VP * 100 + dy * 2}%`
      }
      if (!drag) return
      const dy = e.clientY - drag.y
      if (Math.abs(dy) > 8) drag.moved = true
      if (drag.moved) go(drag.t - dy * 1.4)
    }
    const up = () => {
      if (drag?.moved) {
        const swallow = (ev) => ev.stopPropagation()
        window.addEventListener('click', swallow, { capture: true, once: true })
        setTimeout(() => window.removeEventListener('click', swallow, true), 60)
        snap()
      }
      drag = null
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      clearTimeout(idle)
      el.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [go, snap])

  useEffect(() => {
    const t = setTimeout(() => setHint(false), 9000)
    return () => clearTimeout(t)
  }, [])

  const rowOf = (pred) => rows.findIndex(pred)
  const needle = q.trim().toLowerCase()
  const results = GAMES.filter((g) => !needle || `${g.title} ${g.blurb}`.toLowerCase().includes(needle))
  const choose = (g) => {
    setQ('')
    setFocus(false)
    setPick(null)
    const i = rowOf((r) => r.games.some((x) => x.slug === g.slug))
    if (i >= 0) go(i * GAP)
    setFlash(g.slug)
    setTimeout(() => setFlash(null), 2600)
  }
  const chooseAisle = (a) => {
    if (pick === a.id) return setPick(null)
    setPick(a.id)
    const i = rowOf((r) => r.aisle.id === a.id)
    if (i >= 0) go(i * GAP)
  }
  const dimmed = (m, aisleId) => !!((pick && pick !== aisleId) || (flash && flash !== m.slug))

  return (
    <main className="museum-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label="The Arcade">
      <style>{`
        @keyframes ar-intro { 0% { opacity: 1; transform: scale(1) } 55% { opacity: 1 } 100% { opacity: 0; transform: scale(1.12) } }
        @keyframes ar-glow { 0%,100% { filter: drop-shadow(0 0 10px rgba(232,195,106,.45)) } 50% { filter: drop-shadow(0 0 26px rgba(232,195,106,.9)) } }
        @keyframes ar-pulse { 0%,100% { transform: translateY(0); opacity: .9 } 50% { transform: translateY(-6px); opacity: 1 } }
        .ar-glow { animation: ar-glow 1.1s ease-in-out infinite }
        .ar-cab { transition: filter .25s ease }
        .ar-cab:hover, .ar-cab:focus-visible { filter: brightness(1.2) }
        .ar-cab:focus-visible { outline: 3px solid #e9bd6a; outline-offset: 6px }
        .ar-screen * { animation-play-state: paused !important }
        .ar-cab:hover .ar-screen *, .ar-cab:focus-visible .ar-screen *, .ar-glow .ar-screen * { animation-play-state: running !important }
        @media (prefers-reduced-motion: reduce) { .ar-intro, .ar-glow, .ar-pulse { animation: none !important } .ar-intro { display: none } }
      `}</style>

      <div ref={stage} className="absolute inset-0 select-none" style={{ perspective: persp, perspectiveOrigin: `50% ${VP * 100}%`, touchAction: 'none' }}>
        <div ref={scene} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
          <div ref={slider} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformStyle: 'preserve-3d' }}>
            <div
              style={{
                position: 'absolute',
                left: -RW,
                top: FLOOR,
                width: RW * 2,
                height: WIN,
                transformOrigin: '0 0',
                transform: `translateZ(${near}px) rotateX(-90deg)`,
                backgroundImage: [
                  `repeating-linear-gradient(0deg, rgba(0,0,0,0.5) 0 2px, transparent 2px ${STEP}px)`,
                  `repeating-linear-gradient(90deg, rgba(0,0,0,0.35) 0 2px, transparent 2px ${STEP}px)`,
                  'linear-gradient(90deg, #120c07, #261a0f 50%, #120c07)',
                ].join(','),
              }}
            >
              <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(0,0,0,0) 0, rgba(5,3,2,.4) 60%, rgba(5,3,2,.95) 100%)' }} />
            </div>
            <div
              style={{
                position: 'absolute',
                left: -RW,
                top: CEIL,
                width: RW * 2,
                height: WIN,
                transformOrigin: '0 0',
                transform: `translateZ(${near}px) rotateX(-90deg)`,
                backgroundColor: '#070508',
                backgroundImage: `repeating-linear-gradient(0deg, #0e0a08 0 30px, rgba(201,162,75,.5) 30px 32px, transparent 32px ${STEP}px)`,
              }}
            />
            {[-1, 1].map((side) => (
              <div
                key={side}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  width: WIN,
                  height: WH,
                  transformOrigin: '0 0',
                  transform: side < 0 ? `translate3d(${-RW}px, ${CEIL}px, ${near}px) rotateY(90deg)` : `translate3d(${RW}px, ${CEIL}px, ${near - WIN}px) rotateY(-90deg)`,
                  backgroundColor: '#5a4128',
                  backgroundImage: `url(${AISLE}/stone.webp)`,
                  backgroundSize: `${STEP}px ${STEP}px`,
                }}
              >
                <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(6,3,2,.8), rgba(6,3,2,.62) 40%, rgba(6,3,2,.66))' }} />
                <span style={{ position: 'absolute', inset: 0, background: `linear-gradient(${side < 0 ? 90 : 270}deg, rgba(0,0,0,0) 0, rgba(5,3,2,.25) 35%, rgba(5,3,2,.95) 100%)` }} />
                <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: 'rgba(201,162,75,.55)' }} />
              </div>
            ))}
          </div>

          {/* the far end of the hall */}
          <div style={{ position: 'absolute', left: -RW, top: CEIL, width: RW * 2, height: WH, transform: `translateZ(${-L}px)`, background: '#0a0605', overflow: 'hidden' }}>
            <img
              src={`${ART}/hall-dark.webp`}
              alt=""
              draggable="false"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                height: '115%',
                transform: 'translate(-50%,-50%)',
                maxWidth: 'none',
                opacity: 0.8,
                WebkitMaskImage: 'radial-gradient(ellipse 50% 56% at 50% 52%, #000 40%, transparent 100%)',
                maskImage: 'radial-gradient(ellipse 50% 56% at 50% 52%, #000 40%, transparent 100%)',
              }}
            />
          </div>

          {rows.map((r, i) => {
            const n = r.games.length
            return (
              <div key={`${r.aisle.id}-${i}`} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformStyle: 'preserve-3d' }}>
                {r.games.map((g, k) => (
                  <CabinetPlane
                    key={g.slug}
                    row={i}
                    cab={r.aisle.cab}
                    game={g}
                    x={(k - (n - 1) / 2 + r.shift) * P0}
                    z={r.z}
                    cw={CW}
                    floor={FLOOR}
                    tscale={1.9}
                    raf
                    dim={dimmed(g, r.aisle.id)}
                    active={flash === g.slug}
                    onPlay={onPlay}
                    onHover={setHover}
                  />
                ))}
              </div>
            )
          })}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 48%, transparent 50%, rgba(0,0,0,0.72) 100%)' }} />

      {/* the name of each aisle, under its row while you stand at it */}
      <div ref={lbls}>
        {rows.map((r, i) => {
          const n = r.games.length
          return (
            <div
              key={`l${r.aisle.id}-${i}`}
              data-lbl={r.z}
              className="pointer-events-none absolute z-[5] text-center"
              style={{ left: vw / 2 + r.shift * screenPitch - 150, width: 300, top: baseY0 + 16, opacity: 0, textShadow: '0 2px 10px #000' }}
            >
              <div className="font-[family-name:var(--font-impact)] text-base uppercase tracking-[0.12em] text-[#f6dc93]">{r.aisle.name}</div>
              <div
                className="mx-auto mt-1 h-px"
                style={{ width: Math.max(80, (n - 1) * screenPitch + screenW), background: 'linear-gradient(90deg, transparent, rgba(201,162,75,.7), transparent)' }}
              />
            </div>
          )
        })}
      </div>

      <div
        className="ar-intro pointer-events-none absolute inset-0 z-20"
        aria-hidden="true"
        style={{ backgroundImage: `url(${ART}/hall-sand.webp)`, backgroundSize: 'cover', backgroundPosition: 'center', animation: 'ar-intro 2.2s ease-out forwards' }}
      />

      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">Arcade</h1>
      </div>

      <Link
        to="/"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          fadeThrough(() => navigate('/'))
        }}
        className="absolute left-4 top-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-4 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        Back to campus
      </Link>

      <div className="absolute inset-x-0 z-10 flex flex-col items-center gap-3 px-3" style={{ bottom: 20 }}>
        {hint && !hover && (
          <p className="ar-pulse rounded-full border border-[#c9a24b]/60 bg-[#0c0b10]/85 px-4 py-2 text-center text-sm backdrop-blur" style={{ animation: 'ar-pulse 1.8s ease-in-out infinite' }}>
            Scroll, drag, or press the up arrow to walk forward
          </p>
        )}
        {hover && (
          <p className="rounded-full border border-[#e9bd6a]/70 bg-[#0c0b10]/90 px-5 py-2 text-center text-base backdrop-blur">
            <span className="font-serif">{hover.title}</span>
          </p>
        )}
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            aria-label="Walk back"
            disabled={false}
            onClick={() => go(Math.round(target.current / GAP) * GAP - GAP)}
            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#c9a24b]/45 bg-[#0c0b10]/80 text-lg backdrop-blur hover:border-[#e9bd6a]"
          >
            ↓
          </button>
          <button
            type="button"
            onClick={() => setPick(null)}
            aria-pressed={!pick}
            className={`rounded-full border px-4 py-1.5 text-sm backdrop-blur ${!pick ? 'border-[#e9bd6a] bg-[#e9bd6a]/20' : 'border-[#c9a24b]/45 bg-[#0c0b10]/80 hover:border-[#e9bd6a]'}`}
          >
            All
          </button>
          {AISLES.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => chooseAisle(a)}
              aria-pressed={pick === a.id}
              className={`rounded-full border px-4 py-1.5 text-sm backdrop-blur ${pick === a.id ? 'border-[#e9bd6a] bg-[#e9bd6a]/20' : 'border-[#c9a24b]/45 bg-[#0c0b10]/80 hover:border-[#e9bd6a]'}`}
            >
              {a.name}
            </button>
          ))}
          <button
            type="button"
            aria-label="Walk forward"
            onClick={() => go(Math.round(target.current / GAP) * GAP + GAP)}
            className="inline-flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#c9a24b]/45 bg-[#0c0b10]/80 text-lg backdrop-blur hover:border-[#e9bd6a]"
          >
            ↑
          </button>
          <div className="relative ml-2">
            {(q || focus) && (
              <ul
                role="listbox"
                aria-label="Games"
                className="absolute bottom-full right-0 mb-2 w-[260px] overflow-hidden rounded-2xl border border-[#c9a24b]/55 bg-[#0c0b10]/95 py-1 text-left backdrop-blur"
              >
                {results.length === 0 && <li className="px-4 py-2 text-sm text-[#d8cbb0]">No game matches.</li>}
                {results.map((g) => (
                  <li key={g.slug} role="option" aria-selected="false">
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => choose(g)} className="w-full px-4 py-2 text-left text-sm hover:bg-white/10">
                      {g.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setFocus(true)}
              onBlur={() => setFocus(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results[0]) choose(results[0])
                if (e.key === 'Escape') (setQ(''), e.currentTarget.blur())
              }}
              placeholder="Search"
              aria-label="Search games"
              className="h-[36px] w-[200px] rounded-full border border-white/20 bg-black/50 px-4 text-sm placeholder:text-[#bfb299] focus:border-[#e9bd6a] focus:outline-none"
            />
          </div>
        </div>
        <div className="relative h-[4px] w-[240px] overflow-hidden rounded-full bg-white/15" aria-hidden="true">
          <div ref={bar} className="h-full rounded-full bg-[#e9bd6a]" style={{ width: 0 }} />
        </div>
      </div>
    </main>
  )
}
