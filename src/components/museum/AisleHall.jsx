import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../lib/AuthContext'
import { useBlackFade } from '../../lib/BlackFadeContext'

/* The Museum hallway on a computer: a real walk down a long stone aisle.
 * The walls, floor and ceiling are flat planes in 3D, so the doors on both
 * sides sit flush in the wall and grow as you move forward, exactly like a
 * hall you are walking down. Scroll, drag, the up and down arrow keys, or the
 * buttons move you; the chips jump to a pair of doors.
 * Units are pixels in the hall's own space. The camera is at x 0, y 0 and the
 * scene slides toward it by `cam`. */

export const AISLE = '/media/museum/aisle'
export const HW = 340 // half the width of the hall
export const FLOOR = 170 // floor, below the eye
export const CEIL = -330 // ceiling, above the eye
export const WALL_H = FLOOR - CEIL
const L = 2400 // length of the hall
export const STEP = 200 // the wall pattern repeats every STEP, so the moving window of wall can jump by STEP without a seam
export const WIN = 3200 // length of that moving window of wall, floor and ceiling
const DOOR_H = 300
const STOP_GAP = 340 // how far ahead of you the doors rest when you stop at them
const CAM_MAX = 1500

const CHIP = {
  E: { bg: '#e9bd6a', fg: '#1a1208' },
  T: { bg: '#a9bddb', fg: '#0d1624' },
  A: { bg: '#d99a8f', fg: '#240d09' },
}

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v))

function SignBody({ door, state }) {
  const c = CHIP[door.rating]
  return (
    <div
      className="rounded-[5px] border px-3 py-2 text-center"
      style={{ background: 'linear-gradient(#1b1510, #120d09)', borderColor: 'rgba(201,162,75,0.7)', boxShadow: 'inset 0 0 0 1px rgba(0,0,0,0.5)' }}
    >
      <div className="flex items-center justify-center gap-1.5">
        <span className="inline-flex h-[22px] w-[22px] items-center justify-center rounded-full text-[12px] font-semibold" style={{ background: c.bg, color: c.fg }}>
          {door.rating}
        </span>
        <span className="text-[12px] text-[#e6dac0]">{door.ratingWord}</span>
      </div>
      <div className="mt-1 font-[family-name:var(--font-impact)] text-[19px] uppercase leading-[1.1] tracking-[0.03em]">{door.name}</div>
      <div className="mt-1 text-[12px] text-[#d8cbb0]">{state}</div>
    </div>
  )
}

/* One long wall. `side` is 'L' or 'R'; the wall is built running away from you, so local x is distance. */
export function Wall({ side, back }) {
  const left = side === 'L'
  const lamps = []
  for (let i = 0; i * STEP < WIN; i++) lamps.push((back % STEP) + i * STEP)
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: WIN,
        height: WALL_H,
        transformOrigin: '0 0',
        transform: left ? `translate3d(${-HW}px, ${CEIL}px, ${back}px) rotateY(90deg)` : `translate3d(${HW}px, ${CEIL}px, ${back - WIN}px) rotateY(-90deg)`,
        backgroundColor: '#7a5a38',
        backgroundImage: `url(${AISLE}/stone.webp)`,
        backgroundSize: '256px 256px',
      }}
    >
      {/* the lapis frieze up top and the amber band at the foot */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: 50,
          backgroundImage: `url(${AISLE}/band-lapis.webp)`,
          backgroundSize: 'auto 100%',
          backgroundRepeat: 'repeat-x',
          boxShadow: '0 4px 0 #c9a24b, 0 10px 18px rgba(0,0,0,0.5)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 44,
          backgroundImage: `url(${AISLE}/band-amber.webp)`,
          backgroundSize: 'auto 100%',
          backgroundRepeat: 'repeat-x',
          boxShadow: '0 -3px 0 #c9a24b, 0 -8px 16px rgba(0,0,0,0.45)',
        }}
      />
      {/* ribs every STEP units */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage: 'repeating-linear-gradient(90deg, transparent 0 84px, rgba(0,0,0,0.55) 84px 89px, rgba(255,222,170,0.2) 89px 111px, rgba(0,0,0,0.5) 111px 116px, transparent 116px 200px)',
          backgroundPosition: `${(back % STEP) - 100}px 0`,
        }}
      />
      {/* ambient shade: darker toward the ceiling and the floor */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(10,5,2,0.66), rgba(10,5,2,0.4) 30%, rgba(10,5,2,0.32) 62%, rgba(10,5,2,0.58))' }} />
      {/* fog: the far end of the hall falls into shadow */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: left
            ? 'linear-gradient(90deg, rgba(0,0,0,0.0) 0, rgba(6,3,2,0.1) 40%, rgba(6,3,2,0.85) 100%)'
            : 'linear-gradient(270deg, rgba(0,0,0,0.0) 0, rgba(6,3,2,0.1) 40%, rgba(6,3,2,0.85) 100%)',
        }}
      />
      {/* wall lamps */}
      {lamps.map((x) => (
        <div key={x} style={{ position: 'absolute', left: x, top: 130, width: 0, height: 0 }}>
          <span
            style={{
              position: 'absolute',
              left: -150,
              top: -190,
              width: 300,
              height: 380,
              borderRadius: '50%',
              background: 'radial-gradient(ellipse, rgba(255,196,110,0.8), rgba(255,150,50,0.34) 42%, transparent 70%)',
              animation: `ah-lamp ${3 + (x % 5) * 0.45}s ease-in-out ${-(x % 7)}s infinite`,
            }}
          />
          <span
            style={{
              position: 'absolute',
              left: -5,
              top: -14,
              width: 10,
              height: 28,
              borderRadius: '4px 4px 6px 6px',
              background: 'linear-gradient(90deg,#7a5a22,#e9c577,#7a5a22)',
              boxShadow: '0 0 10px #ffc060',
            }}
          />
        </div>
      ))}
    </div>
  )
}

function Door({ door, side, z, open, onOpen, label, innerRef }) {
  const dh = DOOR_H
  const dw = Math.round(dh * door.imgRatio)
  const fw = dw + 28
  const fh = dh + 22
  const left = side === 'L'
  const clickable = !!onOpen
  const Tag = clickable ? 'button' : 'div'
  return (
    <Tag
      type={clickable ? 'button' : undefined}
      role={clickable ? undefined : 'img'}
      aria-label={label}
      ref={innerRef}
      onClick={onOpen}
      className="ah-door"
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        width: fw,
        height: fh,
        transformOrigin: '0 0',
        transform: left ? `translate3d(${-HW + 3}px, ${FLOOR - dh}px, ${-z + fw / 2}px) rotateY(90deg)` : `translate3d(${HW - 3}px, ${FLOOR - dh}px, ${-z - fw / 2}px) rotateY(-90deg)`,
        padding: 11,
        background: 'linear-gradient(#3a2a1b, #1d130b)',
        border: '3px solid #c9a24b',
        borderRadius: '90px 90px 2px 2px / 40px 40px 2px 2px',
        boxShadow: '0 0 0 6px rgba(0,0,0,0.35), 0 0 36px rgba(255,170,70,' + (open ? 0.55 : 0.18) + ')',
        cursor: clickable ? 'pointer' : 'default',
        display: 'block',
        overflow: 'hidden',
      }}
    >
      <img
        src={door.img}
        alt=""
        draggable="false"
        style={{ width: '100%', height: '100%', objectFit: 'fill', display: 'block', borderRadius: '80px 80px 0 0 / 34px 34px 0 0', filter: open ? undefined : 'brightness(0.9) saturate(0.95)' }}
      />
    </Tag>
  )
}

export default function AisleHall({ doors }) {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const [params] = useSearchParams()
  const scholar = !!user || (import.meta.env.DEV && params.get('preview') === 'scholar')
  const stage = useRef(null)
  const scene = useRef(null)
  const bar = useRef(null)
  const signs = useRef({})
  const doorEls = useRef({})
  const hits = useRef({})
  const slider = useRef(null)
  const target = useRef(0)
  const cur = useRef(0)
  const [near, setNear] = useState(0)
  const [hint, setHint] = useState(true)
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

  const stops = [
    { z: 700, ids: ['cosmos', 'medicine'] },
    { z: 1500, ids: ['medieval', 'kush'] },
  ]
  const restAt = (s) => clamp(s.z - STOP_GAP, 0, CAM_MAX)
  const byId = Object.fromEntries(doors.map((d) => [d.id, d]))
  const side = { cosmos: 'L', medicine: 'R', medieval: 'L', kush: 'R' }

  const go = useCallback((v) => {
    target.current = clamp(v, 0, CAM_MAX)
    setHint(false)
  }, [])
  const nudge = useCallback((d) => go(target.current + d), [go])

  /* the walk: the scene eases toward where you asked to be */
  useEffect(() => {
    let raf
    let last = performance.now()
    let shown = -1
    const tick = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      const diff = target.current - cur.current
      cur.current += diff * (1 - Math.pow(0.0009, dt))
      if (Math.abs(diff) < 0.05) cur.current = target.current
      if (scene.current) scene.current.style.transform = `translateZ(${cur.current.toFixed(2)}px)`
      for (const st of stops) {
        const dist = st.z - cur.current
        const o = clamp((1150 - dist) / 350, 0, 1) * clamp((dist + 400) / 300, 0, 1)
        for (const id of st.ids) if (signs.current[id]) signs.current[id].style.opacity = o.toFixed(3)
      }
      for (const id of Object.keys(doorEls.current)) {
        const el = doorEls.current[id]
        const h = hits.current[id]
        if (!el || !h) continue
        const r = el.getBoundingClientRect()
        const x0 = Math.max(r.left, 0)
        const x1 = Math.min(r.right, window.innerWidth)
        const y0 = Math.max(r.top, 0)
        const y1 = Math.min(r.bottom, window.innerHeight)
        const big = r.width > 6000 || r.height > 6000
        if (x1 - x0 < 8 || y1 - y0 < 8 || big) {
          h.style.display = 'none'
        } else {
          h.style.display = 'block'
          h.style.left = x0 + 'px'
          h.style.top = y0 + 'px'
          h.style.width = x1 - x0 + 'px'
          h.style.height = y1 - y0 + 'px'
        }
      }
      if (slider.current) slider.current.style.transform = `translateZ(${-Math.floor(cur.current / STEP) * STEP}px)`
      if (bar.current) bar.current.style.width = `${(cur.current / CAM_MAX) * 100}%`
      const n = cur.current > (restAt(stops[0]) + restAt(stops[1])) / 2 ? 1 : 0
      if (n !== shown) {
        shown = n
        setNear(n)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const onWheel = (e) => {
      e.preventDefault()
      const dy = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY
      go(target.current + dy * 1.1)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    const onKey = (e) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') (e.preventDefault(), nudge(180))
      else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') (e.preventDefault(), nudge(-180))
      else if (e.key === 'PageUp' || e.key === 'ArrowRight') (e.preventDefault(), go(restAt(stops[near === 0 ? 1 : 1])))
      else if (e.key === 'PageDown' || e.key === 'ArrowLeft') (e.preventDefault(), go(restAt(stops[0])))
      else if (e.key === 'Home') go(0)
      else if (e.key === 'End') go(CAM_MAX)
    }
    window.addEventListener('keydown', onKey)
    // drag to walk (touch screens wider than a phone, and a mouse)
    let drag = null
    const down = (e) => {
      drag = { y: e.clientY, t: target.current, moved: false }
    }
    const move = (e) => {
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [near])

  useEffect(() => {
    const t = setTimeout(() => setHint(false), 9000)
    return () => clearTimeout(t)
  }, [])

  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const results = doors.filter((d) => !q.trim() || d.name.toLowerCase().includes(q.trim().toLowerCase()) || (d.short || '').toLowerCase().includes(q.trim().toLowerCase()))
  const pick = (d) => {
    setQ('')
    setFocus(false)
    if (d.to) return openDoor(d.id)
    const st = stops.find((x) => x.ids.includes(d.id))
    if (st) go(restAt(st))
  }
  const openDoor = (id) => fadeThrough(() => navigate(byId[id]?.to || '/museum'))
  const openCosmos = () => openDoor('cosmos')
  const stateOf = (d) => (d.to ? (scholar ? `${d.minutes || 5} minutes. Open now` : 'Preview open. Free account for the full tour') : 'Coming soon')
  const persp = Math.round(Math.max(vh * 1.15, vw * 0.64))
  // the near end of the wall must be off screen yet short of the camera plane, even after it jumps ahead by STEP
  const back = Math.round(clamp(persp * (1 - (2 * HW) / vw) + 40, 480, persp - STEP - 60))

  return (
    <main className="museum-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label="The Museum hallway">
      <style>{`
        @keyframes ah-lamp { 0%,100% { opacity: .8 } 20% { opacity: 1 } 45% { opacity: .86 } 70% { opacity: .98 } }
        @keyframes ah-drift { from { transform: translate3d(-2%, 0, 0) } to { transform: translate3d(2%, -2%, 0) } }
        @keyframes ah-pulse { 0%,100% { transform: translateY(0); opacity: .9 } 50% { transform: translateY(-6px); opacity: 1 } }
        .ah-door { transition: filter .3s ease }
        .ah-door:hover, .ah-door:focus-visible { filter: brightness(1.2) }
        .ah-door:focus-visible { outline: 3px solid #e9bd6a; outline-offset: 4px }
        @media (prefers-reduced-motion: reduce) { .ah-door, .ah-motes, .ah-pulse { animation: none !important } }
      `}</style>

      <div ref={stage} className="absolute inset-0 select-none" style={{ perspective: persp, perspectiveOrigin: '50% 47%', touchAction: 'none' }}>
        <div ref={scene} className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: 'preserve-3d', willChange: 'transform' }}>
          <div ref={slider} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformStyle: 'preserve-3d' }}>
            {/* floor */}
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
                  'linear-gradient(90deg, transparent 21%, rgba(233,189,106,0.7) 21.6%, rgba(233,189,106,0.7) 22.4%, transparent 23%, transparent 77%, rgba(233,189,106,0.7) 77.6%, rgba(233,189,106,0.7) 78.4%, transparent 79%)',
                  'repeating-linear-gradient(0deg, rgba(0,0,0,0.4) 0 2px, transparent 2px 200px)',
                  'repeating-linear-gradient(90deg, rgba(0,0,0,0.25) 0 2px, transparent 2px 170px)',
                  'linear-gradient(90deg, #26180d, #4a3217 50%, #26180d)',
                ].join(','),
              }}
            >
              <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(0,0,0,0) 0, rgba(5,3,2,0.35) 60%, rgba(5,3,2,0.92) 100%)' }} />
            </div>

            {/* ceiling */}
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

          {/* the far end */}
          <div style={{ position: 'absolute', left: -HW, top: CEIL, width: HW * 2, height: WALL_H, transform: `translateZ(${-L}px)`, background: '#0c0705', overflow: 'hidden' }}>
            <span
              style={{
                position: 'absolute',
                left: '50%',
                top: '58%',
                width: 700,
                height: 700,
                transform: 'translate(-50%,-50%)',
                background: 'radial-gradient(circle, rgba(255,190,100,0.55), transparent 62%)',
              }}
            />
            <img
              src={`${AISLE}/end.webp`}
              alt=""
              draggable="false"
              style={{
                position: 'absolute',
                left: '50%',
                bottom: 0,
                height: '96%',
                transform: 'translateX(-50%)',
                maxWidth: 'none',
                WebkitMaskImage: 'radial-gradient(ellipse 52% 62% at 50% 56%, #000 55%, transparent 100%)',
                maskImage: 'radial-gradient(ellipse 52% 62% at 50% 56%, #000 55%, transparent 100%)',
              }}
            />
          </div>

          {/* light pools on the floor at each pair of doors */}
          {stops.map((st) => (
            <div
              key={'pool' + st.z}
              style={{
                position: 'absolute',
                left: -HW,
                top: FLOOR - 1,
                width: HW * 2,
                height: 640,
                transformOrigin: '0 0',
                transform: `translateZ(${-st.z + 320}px) rotateX(-90deg)`,
                background: 'radial-gradient(ellipse, rgba(255,190,100,0.5), transparent 68%)',
                pointerEvents: 'none',
              }}
            />
          ))}

          {/* the doors, set flush in the walls */}
          {['cosmos', 'medieval'].map((id, i) => {
            const d = byId[id]
            return d ? (
              <Door
                key={id}
                door={d}
                side="L"
                z={stops[i].z}
                open={!!d.to}
                innerRef={(el) => (doorEls.current[id] = el)}
                onOpen={d.to ? () => openDoor(id) : undefined}
                label={d.to ? `Enter ${d.name}` : `${d.name}. Coming soon.`}
              />
            ) : null
          })}
          {['medicine', 'kush'].map((id, i) => {
            const d = byId[id]
            return d ? (
              <Door
                key={id}
                door={d}
                side="R"
                z={stops[i].z}
                open={!!d.to}
                innerRef={(el) => (doorEls.current[id] = el)}
                onOpen={d.to ? () => openDoor(id) : undefined}
                label={d.to ? `Enter ${d.name}` : `${d.name}. Coming soon.`}
              />
            ) : null
          })}

          {/* hanging signs that face you */}
          {stops.flatMap((s) =>
            s.ids.map((id) => {
              const d = byId[id]
              if (!d) return null
              const x = side[id] === 'L' ? -HW + 170 : HW - 170
              return (
                <div
                  key={id}
                  ref={(el) => (signs.current[id] = el)}
                  style={{
                    opacity: 0,
                    position: 'absolute',
                    left: x - 120,
                    top: CEIL,
                    width: 240,
                    transform: `translateZ(${-s.z + 40}px)`,
                    pointerEvents: d.to ? 'auto' : 'none',
                    cursor: d.to ? 'pointer' : 'default',
                  }}
                  onClick={d.to ? () => openDoor(id) : undefined}
                >
                  <span style={{ position: 'absolute', left: 30, top: 0, width: 2, height: 64, background: '#8a7340' }} />
                  <span style={{ position: 'absolute', right: 30, top: 0, width: 2, height: 64, background: '#8a7340' }} />
                  <div style={{ position: 'absolute', left: 0, right: 0, top: 62, boxShadow: '0 8px 24px rgba(0,0,0,0.6)' }}>
                    <SignBody door={d} state={stateOf(d)} />
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* click targets in screen space: an active door can be opened from anywhere you can see any part of it */}
      {doors
        .filter((d) => d.to)
        .map((d) => (
          <button
            key={'hit' + d.id}
            type="button"
            ref={(el) => (hits.current[d.id] = el)}
            onClick={() => openDoor(d.id)}
            aria-label={`Enter ${d.name}`}
            className="absolute z-[5] cursor-pointer bg-transparent outline-none focus-visible:ring-4 focus-visible:ring-[#e9bd6a]"
            style={{ display: 'none', touchAction: 'none' }}
          />
        ))}

      {/* drifting gold dust and a vignette, in screen space */}
      <div
        className="ah-motes pointer-events-none absolute inset-[-3%]"
        aria-hidden="true"
        style={{ backgroundImage: `url(${AISLE}/motes.webp)`, backgroundSize: 'cover', opacity: 0.15, animation: 'ah-drift 14s ease-in-out infinite alternate' }}
      />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 52%, transparent 52%, rgba(0,0,0,0.7) 100%)' }} />

      {/* title */}
      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">The Museum</h1>
        <p className="mt-1 font-serif text-sm italic text-[#efe3c9] md:text-base">Walk the hall. Each door is a room.</p>
      </div>

      <Link
        to="/"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          fadeThrough(() => navigate('/'))
        }}
        className="absolute left-4 top-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-5 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        Back to campus
      </Link>

      {/* walking controls */}
      <div className="absolute inset-x-0 z-10 flex flex-col items-center gap-2 px-4" style={{ bottom: !scholar && !loading ? 104 : 22 }}>
        {hint && (
          <p className="ah-pulse rounded-full border border-[#c9a24b]/60 bg-[#0c0b10]/85 px-4 py-2 text-sm backdrop-blur" style={{ animation: 'ah-pulse 1.8s ease-in-out infinite' }}>
            Scroll, drag, or press the up arrow to walk forward
          </p>
        )}
        <div className="flex items-center gap-2 rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 p-1.5 backdrop-blur">
          <button type="button" aria-label="Walk back" onClick={() => nudge(-260)} className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full text-xl hover:bg-white/10">
            ↓
          </button>
          <div className="flex flex-col items-center gap-1.5 px-1">
            <div className="relative h-[6px] w-[240px] overflow-hidden rounded-full bg-white/15" aria-hidden="true">
              <div ref={bar} className="h-full rounded-full bg-[#e9bd6a]" style={{ width: 0 }} />
            </div>
            <div className="relative">
              {(q || focus) && (
                <ul
                  role="listbox"
                  aria-label="Doors"
                  className="absolute bottom-full left-1/2 mb-2 w-[320px] -translate-x-1/2 overflow-hidden rounded-2xl border border-[#c9a24b]/55 bg-[#0c0b10]/95 py-1 text-left backdrop-blur"
                >
                  {results.length === 0 && <li className="px-4 py-2 text-sm text-[#d8cbb0]">No door matches.</li>}
                  {results.map((d) => (
                    <li key={d.id} role="option" aria-selected="false">
                      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(d)} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm hover:bg-white/10">
                        <span
                          className="inline-flex h-[20px] w-[20px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold"
                          style={{ background: CHIP[d.rating].bg, color: CHIP[d.rating].fg }}
                        >
                          {d.rating}
                        </span>
                        <span className="flex-1">{d.name}</span>
                        <span className="text-xs text-[#d8cbb0]">{d.to ? 'Enter' : 'Coming soon'}</span>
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
                placeholder="Search the doors"
                aria-label="Search the doors"
                className="h-[34px] w-[240px] rounded-full border border-white/20 bg-black/40 px-4 text-sm placeholder:text-[#bfb299] focus:border-[#e9bd6a] focus:outline-none"
              />
            </div>
          </div>
          <button type="button" aria-label="Walk forward" onClick={() => nudge(260)} className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full text-xl hover:bg-white/10">
            ↑
          </button>
        </div>
        <button
          type="button"
          onClick={() => openDoor(near === 1 ? 'kush' : 'cosmos')}
          className="inline-flex min-h-[44px] items-center rounded-full bg-[#e9bd6a] px-5 text-sm font-semibold text-[#1a1208] shadow-lg"
        >
          {near === 1 ? 'Enter Nubia and Kush' : 'Enter The Melanated Cosmos'}
        </button>
      </div>

      {!scholar && !loading && (
        <div className="absolute inset-x-3 bottom-5 z-10 mx-auto flex max-w-[760px] flex-col items-center gap-2 rounded-3xl border border-[#c9a24b]/55 bg-[#0c0b10]/90 px-4 py-3 text-center text-[15px] backdrop-blur md:flex-row md:justify-center md:gap-4 md:rounded-full md:text-left">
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
    </main>
  )
}
