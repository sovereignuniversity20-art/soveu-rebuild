import { Fragment, useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { AISLES, CABINETS, GAMES, SPARE_CABS } from '../../lib/arcadeGames'
import { AISLE, CEIL, clamp, FLOOR, HW, STEP, Wall, WALL_H, WIN } from '../museum/AisleHall'
import GameLoop from './GameLoops'

/* The Arcade: the Museum's walk-down-the-hall, with rows of cabinets standing
 * across it. Every cabinet screen runs its own loop, so there is no single
 * preview panel; tap a machine to play it. Layers, front to back: the gold
 * dust (moves against the walk), the cabinets, the aisle lintels and signs,
 * the walls, and the far hall plate. The sand hall plate is the entrance that
 * lifts away when you arrive. */

const ART = '/media/arcade'
const CW = 150 // a cabinet's width
const PITCH = 172 // from one cabinet to the next
const FIRST = 650

function chunk(a, n) {
  const out = []
  for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n))
  return out
}

export function CabinetPlane({ row, cab, game, x, z, active, onPlay, cw = CW, floor = FLOOR, dim, tscale = 2.6, raf, onHover }) {
  const c = CABINETS[cab]
  const h = Math.round((cw * c.h) / c.w)
  const box = (r) => ({ left: `${r[0] * 100}%`, top: `${r[1] * 100}%`, width: `${r[2] * 100}%`, height: `${r[3] * 100}%` })
  const mw = cw * c.marquee[2]
  const Tag = game ? 'button' : 'div'
  return (
    <Tag
      type={game ? 'button' : undefined}
      role={game ? undefined : 'img'}
      aria-label={game ? `Play ${game.title}` : 'Cabinet. Coming soon.'}
      onClick={game ? () => onPlay(game.slug) : undefined}
      className="ar-cab"
      data-row={row}
      data-dim={dim ? 1 : 0}
      data-x={x}
      data-z={z}
      data-h={h}
      onPointerEnter={onHover ? () => onHover(game) : undefined}
      onPointerLeave={onHover ? () => onHover(null) : undefined}
      onFocus={onHover ? () => onHover(game) : undefined}
      onBlur={onHover ? () => onHover(null) : undefined}
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: cw,
        height: h,
        transform: `translate3d(${x - cw / 2}px, ${floor - h}px, ${-z}px)`,
        opacity: !raf && dim ? 0.26 : undefined,
        transition: raf || dim === undefined ? undefined : 'opacity .35s ease',
        cursor: game ? 'pointer' : 'default',
        display: 'block',
        padding: 0,
        background: 'none',
        border: 0,
      }}
    >
      <span
        aria-hidden="true"
        style={{ position: 'absolute', left: '-8%', right: '-8%', bottom: -12, height: 26, borderRadius: '50%', background: 'radial-gradient(ellipse, rgba(0,0,0,.85), transparent 70%)' }}
      />
      <span className={active ? 'ar-glow' : ''} style={{ position: 'absolute', inset: 0, display: 'block' }}>
        <img src={`${ART}/cab-${cab}.webp`} alt="" draggable="false" width={c.w} height={c.h} style={{ width: '100%', height: '100%', display: 'block', maxWidth: 'none' }} />
        <span style={{ position: 'absolute', overflow: 'hidden', background: '#06080c', display: 'flex', alignItems: 'center', justifyContent: 'center', ...box(c.marquee) }}>
          {game && (
            <span style={{ padding: '0 3%', textAlign: 'center', fontFamily: 'Georgia, serif', lineHeight: 1.05, color: '#f6dc93', fontSize: Math.min(14, (mw * tscale) / game.title.length) }}>
              {game.title}
            </span>
          )}
        </span>
        <span className="ar-screen" style={{ position: 'absolute', overflow: 'hidden', background: '#05070b', boxShadow: 'inset 0 0 22px rgba(0,0,0,.85)', ...box(c.screen) }}>
          {game && <GameLoop slug={game.slug} />}
        </span>
      </span>
    </Tag>
  )
}

export default function ArcadeHall({ onPlay }) {
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const { user } = useAuth()
  const stage = useRef(null)
  const scene = useRef(null)
  const slider = useRef(null)
  const bar = useRef(null)
  const motes = useRef(null)
  const target = useRef(0)
  const cur = useRef(0)
  const [hint, setHint] = useState(true)
  const [flash, setFlash] = useState(null)
  const [vh, setVh] = useState(() => window.innerHeight)
  const [vw, setVw] = useState(() => window.innerWidth)

  useEffect(() => {
    const m = document.querySelector('meta[name=viewport]')
    const prev = m?.getAttribute('content')
    m?.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
    const ob = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onR = () => (setVh(window.innerHeight), setVw(window.innerWidth))
    window.addEventListener('resize', onR)
    return () => {
      if (m && prev) m.setAttribute('content', prev)
      document.body.style.overflow = ob
      window.removeEventListener('resize', onR)
    }
  }, [])

  const phone = vw < 700
  const perRow = phone ? 2 : 4
  const rows = []
  for (const a of AISLES) {
    chunk(a.games.map((s) => GAMES.find((g) => g.slug === s)).filter(Boolean), perRow).forEach((games, k) => rows.push({ aisle: a, games, cab: a.cab, band: a.band, sign: k === 0 ? a.name : null }))
  }
  chunk(SPARE_CABS, perRow).forEach((cabs, k) => rows.push({ spare: true, cabs, band: 'narrow', sign: k === 0 ? 'Coming soon' : null }))

  const persp = Math.round(Math.max(vh * 1.15, vw * 0.64))
  const rowW = perRow * PITCH - (PITCH - CW)
  const scale = (phone ? 0.94 : 0.72) * (vw / rowW)
  const T = Math.round(persp - persp / clamp(scale, 0.7, 1.7)) // where a row rests, in front of the screen plane
  // rows sit one eye-distance apart (plus a little), so a row you have walked past is behind the eye and gone
  const ROWGAP = Math.ceil(persp / clamp(scale, 0.7, 1.7)) + 300
  rows.forEach((r, i) => (r.z = FIRST + i * ROWGAP))
  const restAt = (r) => Math.max(0, r.z + T)
  const CAM_MAX = restAt(rows[rows.length - 1])
  const L = rows[rows.length - 1].z + 1300
  const back = Math.round(clamp(persp * (1 - (2 * HW) / vw) + 40, 480, persp - STEP - 60))
  const camMax = useRef(CAM_MAX)
  const rowEls = useRef([])
  const zs = useRef([])
  const Tr = useRef(0)
  zs.current = rows.map((r) => r.z)
  Tr.current = T
  useEffect(() => {
    rowEls.current = rows.map((_, i) => Array.from(scene.current.querySelectorAll(`[data-row="${i}"]`)))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows.length, phone])
  camMax.current = CAM_MAX

  const go = useCallback((v) => {
    target.current = clamp(v, 0, camMax.current)
    setHint(false)
  }, [])
  const nudge = useCallback((d) => go(target.current + d), [go])

  useEffect(() => {
    let raf
    let last = performance.now()
    const tick = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      const diff = target.current - cur.current
      cur.current += diff * (1 - Math.pow(0.0009, dt))
      if (Math.abs(diff) < 0.05) cur.current = target.current
      if (scene.current) scene.current.style.transform = `translateZ(${cur.current.toFixed(2)}px)`
      if (slider.current) slider.current.style.transform = `translateZ(${-Math.floor(cur.current / STEP) * STEP}px)`
      for (let i = 0; i < rowEls.current.length; i++) {
        const d = zs.current[i] - cur.current + Tr.current
        const o = d <= 0 ? 1 : clamp(1 - (d - 120) / 240, 0, 1)
        for (const el of rowEls.current[i]) el.style.opacity = o.toFixed(3)
      }
      if (bar.current) bar.current.style.width = `${(cur.current / camMax.current) * 100}%`
      if (motes.current) motes.current.style.backgroundPosition = `50% ${(cur.current * 0.05) % 1000}px`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const rowIndex = (slug) => rows.findIndex((r) => r.games?.some((g) => g.slug === slug))
  const stopsRef = useRef([])
  stopsRef.current = rows.map(restAt)

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const onWheel = (e) => {
      e.preventDefault()
      go(target.current + (e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY) * 1.1)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    const nextStop = (dir) => {
      const s = stopsRef.current
      const c = target.current
      if (dir > 0) return s.find((v) => v > c + 8) ?? s[s.length - 1]
      return [...s].reverse().find((v) => v < c - 8) ?? 0
    }
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') (e.preventDefault(), nudge(180))
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') (e.preventDefault(), nudge(-180))
      else if (e.key === 'PageUp' || e.key === 'ArrowRight') (e.preventDefault(), go(nextStop(1)))
      else if (e.key === 'PageDown' || e.key === 'ArrowLeft') (e.preventDefault(), go(nextStop(-1)))
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(camMax.current)
    }
    window.addEventListener('keydown', onKey)
    let drag = null
    const down = (e) => (drag = { y: e.clientY, t: target.current, moved: false })
    const move = (e) => {
      if (e.pointerType === 'mouse' && stage.current && !drag) {
        const dx = e.clientX / window.innerWidth - 0.5
        const dy = e.clientY / window.innerHeight - 0.5
        stage.current.style.perspectiveOrigin = `${50 + dx * 5}% ${47 + dy * 4}%`
      }
      if (!drag) return
      const dy = e.clientY - drag.y
      if (Math.abs(dy) > 8) drag.moved = true
      if (drag.moved) go(drag.t - dy * 1.6)
    }
    const up = () => {
      if (drag?.moved) {
        const swallow = (ev) => ev.stopPropagation()
        window.addEventListener('click', swallow, { capture: true, once: true })
        setTimeout(() => window.removeEventListener('click', swallow, true), 60)
      }
      drag = null
    }
    el.addEventListener('pointerdown', down)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('wheel', onWheel)
      window.removeEventListener('keydown', onKey)
      el.removeEventListener('pointerdown', down)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [go, nudge])

  useEffect(() => {
    const t = setTimeout(() => setHint(false), 30000)
    return () => clearTimeout(t)
  }, [])

  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const needle = q.trim().toLowerCase()
  const results = GAMES.filter((g) => !needle || `${g.title} ${g.blurb}`.toLowerCase().includes(needle))
  const pick = (g) => {
    setQ('')
    setFocus(false)
    const i = rowIndex(g.slug)
    if (i >= 0) go(restAt(rows[i]))
    setFlash(g.slug)
    setTimeout(() => setFlash(null), 2600)
  }

  return (
    <main className="museum-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label="The Arcade">
      <style>{`
        @keyframes ah-lamp { 0%,100% { opacity: .8 } 20% { opacity: 1 } 45% { opacity: .86 } 70% { opacity: .98 } }
        @keyframes ar-drift { from { transform: translate3d(-2%, 0, 0) } to { transform: translate3d(2%, -2%, 0) } }
        @keyframes ar-pulse { 0%,100% { transform: translateY(0); opacity: .9 } 50% { transform: translateY(-6px); opacity: 1 } }
        @keyframes ar-intro { 0% { opacity: 1; transform: scale(1) } 55% { opacity: 1 } 100% { opacity: 0; transform: scale(1.22) } }
        @keyframes ar-glow { 0%,100% { filter: drop-shadow(0 0 12px rgba(232,195,106,.5)) } 50% { filter: drop-shadow(0 0 30px rgba(232,195,106,.95)) } }
        .ar-glow { animation: ar-glow 1.1s ease-in-out infinite }
        .ar-cab { transition: filter .25s ease }
        .ar-cab:hover, .ar-cab:focus-visible { filter: brightness(1.18) }
        .ar-cab:focus-visible { outline: 3px solid #e9bd6a; outline-offset: 6px }
        @media (prefers-reduced-motion: reduce) { .ar-intro, .ar-motes, .ar-pulse, .ar-glow { animation: none !important } .ar-intro { display: none } }
      `}</style>

      <div ref={stage} className="absolute inset-0 select-none" style={{ perspective: persp, perspectiveOrigin: '50% 47%', touchAction: 'none' }}>
        <div ref={scene} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
          <div ref={slider} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformStyle: 'preserve-3d' }}>
            <div
              style={{
                position: 'absolute',
                left: -HW,
                top: FLOOR,
                width: HW * 2,
                height: WIN,
                transformOrigin: '0 0',
                transform: `translateZ(${back}px) rotateX(-90deg)`,
                backgroundImage: [
                  'repeating-linear-gradient(0deg, rgba(0,0,0,0.4) 0 2px, transparent 2px 200px)',
                  'repeating-linear-gradient(90deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 170px)',
                  'linear-gradient(90deg, #26180d, #4a3217 50%, #26180d)',
                ].join(','),
              }}
            >
              <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(0,0,0,0) 0, rgba(5,3,2,0.35) 60%, rgba(5,3,2,0.92) 100%)' }} />
            </div>
            <div
              style={{
                position: 'absolute',
                left: -HW,
                top: CEIL,
                width: HW * 2,
                height: WIN,
                transformOrigin: '0 0',
                transform: `translateZ(${back}px) rotateX(-90deg)`,
                backgroundImage: ['repeating-linear-gradient(0deg, #1c120a 0 30px, rgba(201,162,75,0.9) 30px 33px, transparent 33px 200px)', `url(${AISLE}/stars.webp)`].join(','),
                backgroundSize: 'auto, 680px 680px',
                backgroundColor: '#0a0610',
              }}
            >
              <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(0,0,0,0) 0, rgba(5,3,2,0.2) 50%, rgba(5,3,2,0.8) 100%)' }} />
            </div>
            <Wall side="L" back={back} />
            <Wall side="R" back={back} />
          </div>

          {/* the far hall plate */}
          <div style={{ position: 'absolute', left: -HW, top: CEIL, width: HW * 2, height: WALL_H, transform: `translateZ(${-L}px)`, background: '#0c0705', overflow: 'hidden' }}>
            <img
              src={`${ART}/hall-dark.webp`}
              alt=""
              draggable="false"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                height: '125%',
                transform: 'translate(-50%,-50%)',
                maxWidth: 'none',
                WebkitMaskImage: 'radial-gradient(ellipse 50% 56% at 50% 52%, #000 50%, transparent 100%)',
                maskImage: 'radial-gradient(ellipse 50% 56% at 50% 52%, #000 50%, transparent 100%)',
              }}
            />
          </div>

          {rows.map((r, i) => {
            const items = r.spare ? r.cabs : r.games
            const n = items.length
            return (
              <Fragment key={r.z}>
                {/* light pool on the floor under the row */}
                <div
                  data-row={i}
                  style={{
                    position: 'absolute',
                    left: -HW,
                    top: FLOOR - 1,
                    width: HW * 2,
                    height: 520,
                    transformOrigin: '0 0',
                    transform: `translateZ(${-r.z + 260}px) rotateX(-90deg)`,
                    background: 'radial-gradient(ellipse, rgba(255,190,100,0.42), transparent 66%)',
                    pointerEvents: 'none',
                  }}
                />
                {/* the lintel across the hall: the aisle's own band over a narrow gold trim */}
                <div
                  data-row={i}
                  style={{
                    position: 'absolute',
                    left: -HW,
                    top: CEIL,
                    width: HW * 2,
                    height: 30,
                    transform: `translateZ(${-r.z - 40}px)`,
                    backgroundImage: `url(${ART}/band-${r.band}.webp)`,
                    backgroundSize: 'auto 100%',
                    backgroundRepeat: 'repeat-x',
                    boxShadow: '0 6px 16px rgba(0,0,0,.6)',
                  }}
                />
                <div
                  data-row={i}
                  style={{
                    position: 'absolute',
                    left: -HW,
                    top: CEIL + 30,
                    width: HW * 2,
                    height: 8,
                    transform: `translateZ(${-r.z - 40}px)`,
                    backgroundImage: `url(${ART}/band-narrow.webp)`,
                    backgroundSize: 'auto 100%',
                    backgroundRepeat: 'repeat-x',
                  }}
                />
                {r.sign && (
                  <div data-row={i} style={{ position: 'absolute', left: -170, top: CEIL + 40, width: 340, height: 118, transform: `translateZ(${-r.z - 20}px)`, overflow: 'hidden' }}>
                    <img src={`${ART}/sign.webp`} alt="" draggable="false" style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', maxWidth: 'none' }} />
                    <div
                      style={{
                        position: 'absolute',
                        left: '6%',
                        right: '6%',
                        bottom: '4%',
                        height: '28%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontFamily: 'var(--font-impact)',
                        textTransform: 'uppercase',
                        letterSpacing: '.06em',
                        fontSize: 19,
                        color: '#f6dc93',
                        textShadow: '0 1px 8px #000',
                      }}
                    >
                      {r.sign}
                    </div>
                  </div>
                )}
                {items.map((it, k) => {
                  const x = (k - (n - 1) / 2) * PITCH
                  return r.spare ? (
                    <CabinetPlane key={it} row={i} cab={it} x={x} z={r.z} />
                  ) : (
                    <CabinetPlane key={it.slug} row={i} cab={r.cab} game={it} x={x} z={r.z} active={flash === it.slug} onPlay={onPlay} />
                  )
                })}
              </Fragment>
            )
          })}
        </div>
      </div>

      {/* gold dust slides against the walk */}
      <div
        ref={motes}
        className="ar-motes pointer-events-none absolute inset-[-3%]"
        aria-hidden="true"
        style={{ backgroundImage: `url(${ART}/motes.webp)`, backgroundSize: 'cover', opacity: 0.45, animation: 'ar-drift 14s ease-in-out infinite alternate' }}
      />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 52%, transparent 52%, rgba(0,0,0,0.7) 100%)' }} />

      {/* the entrance plate lifts away */}
      <div
        className="ar-intro pointer-events-none absolute inset-0 z-20"
        aria-hidden="true"
        style={{ backgroundImage: `url(${ART}/hall-sand.webp)`, backgroundSize: 'cover', backgroundPosition: 'center', animation: 'ar-intro 2.8s ease-out forwards' }}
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
        <span className="md:hidden">‹ Campus</span>
        <span className="hidden md:inline">Back to campus</span>
      </Link>

      <div className="absolute inset-x-0 z-10 flex flex-col items-center gap-2 px-3" style={{ bottom: 18 }}>
        {hint && (
          <div role="dialog" aria-label="How to move around the arcade" className="mb-2 w-full max-w-sm rounded-2xl border border-[#c9a24b]/60 bg-[#0c0b10]/92 p-4 text-center backdrop-blur">
            <p className="font-serif text-lg font-semibold text-[#f6e9cd]">Welcome to the Arcade</p>
            <ul className="mt-2 space-y-1 text-left text-sm leading-snug text-[#f1e3c6]/90">
              <li>
                <b>Walk down the hall:</b> swipe up, scroll down, or tap the up arrow at the bottom. Swipe down, scroll up or tap the down arrow to walk back.
              </li>
              <li>
                <b>Jump to a shelf:</b> tap Strategy, Cards and Tiles, Mind or Adventure below.
              </li>
              <li>
                <b>Play:</b> tap a game screen. Use the search bar to find a game by name.
              </li>
            </ul>
            <button type="button" onClick={() => setHint(false)} className="mt-3 min-h-[44px] rounded-full bg-[#e9bd6a] px-6 text-sm font-semibold text-[#120b07]">
              Got it
            </button>
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-1.5">
          {AISLES.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => go(restAt(rows[rows.findIndex((r) => r.aisle === a)]))}
              className="rounded-full border border-[#c9a24b]/45 bg-[#0c0b10]/80 px-3 py-1 text-xs backdrop-blur hover:border-[#e9bd6a]"
            >
              {a.name}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 p-1.5 backdrop-blur">
          <button type="button" aria-label="Walk back" onClick={() => nudge(-260)} className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full text-xl hover:bg-white/10">
            ↓
          </button>
          <div className="flex flex-col items-center gap-1.5 px-1">
            <div className="relative h-[6px] w-[200px] overflow-hidden rounded-full bg-white/15 md:w-[240px]" aria-hidden="true">
              <div ref={bar} className="h-full rounded-full bg-[#e9bd6a]" style={{ width: 0 }} />
            </div>
            <div className="relative">
              {(q || focus) && (
                <ul
                  role="listbox"
                  aria-label="Games"
                  className="absolute bottom-full left-1/2 mb-2 w-[300px] -translate-x-1/2 overflow-hidden rounded-2xl border border-[#c9a24b]/55 bg-[#0c0b10]/95 py-1 text-left backdrop-blur"
                >
                  {results.length === 0 && <li className="px-4 py-2 text-sm text-[#d8cbb0]">No game matches.</li>}
                  {results.map((g) => (
                    <li key={g.slug} role="option" aria-selected="false">
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(g)} className="w-full px-4 py-2 text-left text-sm hover:bg-white/10">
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
                onFocus={() => (setFocus(true), setHint(false))}
                onBlur={() => setFocus(false)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && results[0]) pick(results[0])
                  if (e.key === 'Escape') (setQ(''), e.currentTarget.blur())
                }}
                placeholder="Search"
                aria-label="Search games"
                className="h-[34px] w-[200px] rounded-full border border-white/20 bg-black/40 px-4 text-sm placeholder:text-[#bfb299] focus:border-[#e9bd6a] focus:outline-none md:w-[240px]"
              />
            </div>
          </div>
          <button type="button" aria-label="Walk forward" onClick={() => nudge(260)} className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full text-xl hover:bg-white/10">
            ↑
          </button>
        </div>
        {!user && null}
      </div>
    </main>
  )
}
