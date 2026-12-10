import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import CampusMap from '../campus/CampusMap'
import { TILES } from '../Hub'

import { usePrefersReducedMotion } from '../classroom/MediaBlocks'

/**
 * Arrival (2026-12-10 proof, Hero: "lets overdose on the skeuomorphism ...
 * structure soveu as a parallax site"). One continuous camera move instead
 * of pages: you fall from deep space past the Moon and Mars, Saturn sweeps
 * across the lens as the first threshold, the sky warms, and you come down
 * in front of the gate. Its cedar doors stay shut: the student ID card
 * waits outside. The campus itself is never shown here (Hero, 2026-12-10:
 * only signed-in scholars see it); showing your ID opens the doors.
 *
 * Built from transparent layers that move at different speeds as the page
 * scrolls (the farther the layer, the slower it moves). Scrolling stays the
 * browser's own: the page is tall and the scene is pinned while you scroll
 * through it, so nothing hijacks speed or direction. Only transform and
 * opacity change (GPU friendly). With reduced motion, the same content is a
 * plain stacked page. All words are real text.
 *
 * Layers for the next pass come from one locked prompt and camera template
 * (docs/arrival-layer-template.md); a later version renders them from 3D
 * models.
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)
/** 0 to 1 as p moves from a to b, eased. */
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)))
const lerp = (a, b, t) => a + (b - a) * t

function useScrollProgress(ref) {
  const [p, setP] = useState(0)
  useEffect(() => {
    let raf = 0
    const read = () => {
      raf = 0
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      setP(clamp(-r.top / (total || 1)))
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [ref])
  return p
}

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}
const starField = (seed, n, size) => {
  const r = seeded(seed)
  return Array.from({ length: n }, () => ({ x: r() * 100, y: r() * 300, s: size[0] + r() * size[1], o: 0.35 + r() * 0.65 }))
}
const FAR = starField(11, 90, [0.8, 1.2])
const NEAR = starField(29, 40, [1.4, 2.2])

function Stars({ stars, y }) {
  return (
    <div className="absolute inset-x-0 top-0 h-[300%] will-change-transform" style={{ transform: `translate3d(0, ${y}%, 0)` }} aria-hidden="true">
      {stars.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-[#f3ead8]"
          style={{ left: `${s.x}%`, top: `${s.y / 3}%`, width: s.s, height: s.s, opacity: s.o, boxShadow: `0 0 ${s.s * 3}px rgba(243,234,216,0.6)` }}
        />
      ))}
    </div>
  )
}

/** One gate pylon: a battered stone tower with a cavetto cornice, after the pylons of Kemet. */
function Pylon({ side }) {
  const flip = side === 'right'
  return (
    <svg viewBox="0 0 300 640" className="h-full w-auto" style={{ transform: flip ? 'scaleX(-1)' : undefined }} aria-hidden="true">
      <defs>
        <linearGradient id={`stone-${side}`} x1="0" x2="1">
          <stop offset="0" stopColor="#5a4126" />
          <stop offset="0.55" stopColor="#a5814f" />
          <stop offset="1" stopColor="#7c5c35" />
        </linearGradient>
        <linearGradient id={`cornice-${side}`} y1="0" y2="1">
          <stop offset="0" stopColor="#3d2914" />
          <stop offset="1" stopColor="#8a6a3e" />
        </linearGradient>
        <pattern id={`courses-${side}`} width="300" height="26" patternUnits="userSpaceOnUse">
          <path d="M0 25.5 H300" stroke="#2a1c0d" strokeOpacity="0.35" strokeWidth="1" />
          <path d="M70 0 V26 M190 13 V26" stroke="#2a1c0d" strokeOpacity="0.18" strokeWidth="1" />
        </pattern>
      </defs>
      {/* battered (sloping) tower */}
      <path d="M40 80 L300 80 L300 640 L0 640 Z" fill={`url(#stone-${side})`} />
      <path d="M40 80 L300 80 L300 640 L0 640 Z" fill={`url(#courses-${side})`} />
      {/* torus moulding up the outer edge and under the cornice */}
      <path d="M40 80 L0 640" stroke="#d4a574" strokeOpacity="0.55" strokeWidth="6" />
      <rect x="36" y="74" width="268" height="10" fill="#d4a574" fillOpacity="0.6" />
      {/* cavetto cornice */}
      <path d="M28 74 Q60 30 20 14 L300 14 L300 74 Z" fill={`url(#cornice-${side})`} />
      <path d="M20 14 L300 14" stroke="#d4a574" strokeWidth="3" />
      {/* recessed flagpole niches */}
      <rect x="196" y="110" width="22" height="500" fill="#2a1c0d" fillOpacity="0.45" />
      <rect x="244" y="110" width="22" height="500" fill="#2a1c0d" fillOpacity="0.45" />
      {/* a carved gold band of chevrons */}
      <path d="M60 300 L300 300 M56 330 L300 330" stroke="#d4a574" strokeOpacity="0.5" strokeWidth="2" />
      <path
        d="M60 315 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10 l14 -10 l14 10"
        fill="none"
        stroke="#d4a574"
        strokeOpacity="0.7"
        strokeWidth="2"
      />
    </svg>
  )
}

function Door({ side }) {
  return (
    <svg viewBox="0 0 120 400" className="h-full w-full" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id={`cedar-${side}`} x1="0" x2="1">
          <stop offset="0" stopColor="#3b2212" />
          <stop offset="0.5" stopColor="#6b3e1f" />
          <stop offset="1" stopColor="#3b2212" />
        </linearGradient>
      </defs>
      <rect width="120" height="400" fill={`url(#cedar-${side})`} />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <g key={i}>
          <rect x="0" y={18 + i * 48} width="120" height="4" fill="#b8862f" fillOpacity="0.8" />
          {[14, 42, 70, 98].map((x) => (
            <circle key={x} cx={x + 4} cy={20 + i * 48} r="3.2" fill="#e8c879" />
          ))}
        </g>
      ))}
      <rect x={side === 'left' ? 112 : 0} width="8" height="400" fill="#1d1008" />
    </svg>
  )
}

function StudentId({ admitted = 0, member = false }) {
  return (
    <div
      className="relative mx-auto w-[min(92vw,26rem)] rotate-[-1.5deg] rounded-[14px] p-[2px] shadow-[0_30px_80px_rgba(0,0,0,0.6)]"
      style={{ background: 'linear-gradient(135deg,#e8c879,#8a6a3e 45%,#e8c879)' }}
    >
      <div className="rounded-[12px] bg-[#f4ecdc] p-5 text-[#2a1c0d]" style={{ backgroundImage: 'repeating-linear-gradient(115deg, rgba(61,41,20,0.035) 0 2px, transparent 2px 9px)' }}>
        <div className="flex items-center gap-3 border-b border-[#3d2914]/25 pb-3">
          <img src="/media/campus/buildings/soveu-logo.webp" alt="" className="h-11 w-11 rounded-full bg-[#1e1b4b] object-contain p-1" />
          <div>
            <p className="font-display text-lg leading-tight">Sovereign University</p>
            <p className="text-xs uppercase tracking-[0.14em] text-[#6b4a22]">Student identification</p>
          </div>
        </div>
        <div className="mt-4 flex gap-4">
          <div className="flex h-24 w-20 shrink-0 items-end justify-center overflow-hidden rounded-sm bg-[#d9cbb0]" aria-hidden="true">
            <svg viewBox="0 0 80 96" className="h-full w-full">
              <circle cx="40" cy="38" r="17" fill="#8c5a3c" />
              <path d="M10 96 Q12 64 40 62 Q68 64 70 96 Z" fill="#3d2914" />
            </svg>
          </div>
          <div className="flex-1 space-y-2 text-sm">
            <p>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6b4a22]">Scholar</span>
              <span className="block h-4 border-b border-dashed border-[#3d2914]/40" />
            </p>
            <p>
              <span className="block text-[10px] uppercase tracking-[0.14em] text-[#6b4a22]">Path</span>
              <span className="mt-1 flex gap-1.5">
                <span className="rounded-full bg-[#5d6a4a] px-2 py-0.5 text-[10px] font-semibold text-[#f4ecdc]">Origins</span>
                <span className="rounded-full bg-[#8c5a3c] px-2 py-0.5 text-[10px] font-semibold text-[#f4ecdc]">Rooted</span>
                <span className="rounded-full bg-[#1e1b4b] px-2 py-0.5 text-[10px] font-semibold text-[#f4ecdc]">Vanguard</span>
              </span>
            </p>
          </div>
          <div className="absolute right-6 top-[4.6rem] h-14 w-14 rounded-full border-2 border-[#b8862f]/70 bg-[radial-gradient(circle,#e8c879,#b8862f)] opacity-80" aria-hidden="true" />
          {admitted > 0 && (
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 rounded-md border-4 border-[#8a2b1d] px-4 py-1 font-impact text-3xl uppercase tracking-[0.12em] text-[#8a2b1d]"
              style={{ opacity: admitted * 0.85, transform: `translate(-50%, -50%) rotate(-14deg) scale(${1.6 - 0.6 * admitted})` }}
            >
              Admitted
            </div>
          )}
        </div>
        {!admitted && !member && (
          <div className="mt-5 grid gap-2">
            <Link to="/login" className="rounded-sm bg-[#1e1b4b] px-4 py-3 text-center text-base font-semibold text-[#f4ecdc]">
              Show my student ID
            </Link>
            <Link to="/signup" className="rounded-sm border border-[#3d2914]/40 px-4 py-3 text-center text-base font-semibold">
              Apply for admission
            </Link>
            <Link to="/paths" className="pt-1 text-center text-sm text-[#6b4a22] underline underline-offset-4">
              Look around first
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}

export default function ArrivalScene() {
  const still = usePrefersReducedMotion()
  const ref = useRef(null)
  const p = useScrollProgress(ref)
  const { user } = useAuth()
  // ?as=scholar previews the signed-in walk-through without signing in (dev only).
  const asParam = new URLSearchParams(useLocation().search).get('as')
  const member = !!user || (import.meta.env.DEV && asParam === 'scholar')

  if (still) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h1 className="font-display text-5xl text-[var(--color-paper)]">Sovereign University</h1>
        <div className="mt-12">
          <StudentId />
        </div>
      </div>
    )
  }

  // The timeline: every layer reads the same scroll progress p (0 to 1).
  const title = 1 - seg(p, 0.04, 0.14)
  const saturnT = clamp((p - 0.1) / 0.32) // its pass across the lens
  const saturnScale = lerp(0.5, 5.5, ease(saturnT))
  const saturnY = lerp(70, -80, saturnT)
  const haze = seg(p, 0.26, 0.4)
  // Signed out: the scene ends at the closed gate with the ID card.
  // Signed in: the ID is stamped, the doors open, and you walk through onto
  // campus (the only place the campus is ever shown).
  let gate = seg(p, 0.45, 0.8)
  let doors = 0
  let card = seg(p, 0.84, 0.97)
  let stamp = 0
  let push = 1
  let gateO = 1
  let campusO = 0
  let campusScale = 1
  if (member) {
    gate = 1
    stamp = seg(p, 0.06, 0.16)
    card = 1 - seg(p, 0.2, 0.3)
    doors = seg(p, 0.28, 0.45)
    push = lerp(1, 4, seg(p, 0.45, 0.7))
    gateO = 1 - seg(p, 0.6, 0.72)
    campusO = seg(p, 0.62, 0.8)
    campusScale = lerp(1.5, 1, seg(p, 0.62, 0.92))
  }

  return (
    <div ref={ref} className="relative" style={{ height: member ? '420vh' : '640vh' }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#05040c]">
        {/* deep space, two star depths */}
        <Stars stars={FAR} y={-p * 18} />
        <Stars stars={NEAR} y={-p * 50} />

        {/* the Moon, far and slow */}
        <img
          src="/media/campus/planets/moon.webp"
          alt=""
          aria-hidden="true"
          className="absolute right-[8%] w-[16vmin] will-change-transform"
          style={{ top: '12%', transform: `translate3d(0, ${-p * 60}vh, 0)` }}
        />
        {/* Mars, nearer and faster */}
        <img
          src="/media/campus/planets/mars.webp"
          alt=""
          aria-hidden="true"
          className="absolute left-[10%] w-[10vmin] will-change-transform"
          style={{ top: '58%', transform: `translate3d(0, ${-p * 140}vh, 0)` }}
        />

        {/* the title, the first thing you see */}
        {!member && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center" style={{ opacity: title, transform: `translate3d(0, ${-p * 120}vh, 0)` }}>
            <h1 className="font-display text-[clamp(2.6rem,9vw,6rem)] leading-none text-[var(--color-paper)]">Sovereign University</h1>
            <p className="mt-4 text-sm uppercase tracking-[0.2em] text-[var(--color-gold)]">Scroll to arrive</p>
            <svg viewBox="0 0 24 24" className="mt-3 h-6 w-6 animate-bounce text-[var(--color-gold)]" aria-hidden="true">
              <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </div>
        )}

        {/* atmosphere: the sky warms as you come down to the gate */}
        <div
          className="absolute inset-0"
          style={{ opacity: member ? 1 : haze, background: 'radial-gradient(ellipse at 50% 120%, rgba(212,165,116,0.35), rgba(30,27,75,0.55) 45%, transparent 75%)' }}
          aria-hidden="true"
        />

        {/* Saturn sweeps across the lens: the first threshold */}
        {!member && (
          <img
            src="/media/campus/planets/saturn.webp"
            alt=""
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 w-[40vmin] will-change-transform"
            style={{ transform: `translate3d(-50%, ${saturnY}vh, 0) translateY(-50%) scale(${saturnScale}) rotate(-8deg)`, opacity: saturnT > 0 && saturnT < 1 ? 1 : 0 }}
          />
        )}

        {/* the gate, all its layers together, so walking through can push the camera into it */}
        <div className="absolute inset-0 will-change-transform" style={{ opacity: gateO, transform: `scale(${push})`, transformOrigin: '50% 58%' }}>
          {/* the gate: light through the doorway, two cedar doors, two pylons */}
          <div className="absolute inset-0" style={{ opacity: gate }} aria-hidden="true">
            <div
              className="absolute left-1/2 top-[14%] h-[86%] w-[min(42vw,15rem)] -translate-x-1/2 overflow-hidden"
              style={{ background: 'radial-gradient(ellipse at 50% 60%, #fff4d6, #e8c879 40%, #8a6a3e 100%)' }}
            >
              <div className="absolute inset-y-0 left-0 w-1/2 will-change-transform" style={{ transform: `translate3d(${-doors * 100}%, 0, 0)` }}>
                <Door side="left" />
              </div>
              <div className="absolute inset-y-0 right-0 w-1/2 will-change-transform" style={{ transform: `translate3d(${doors * 100}%, 0, 0)` }}>
                <Door side="right" />
              </div>
            </div>
            {/* lintel with the seal */}
            <div
              className="absolute left-1/2 top-[7%] flex h-[9%] w-[min(54vw,20rem)] -translate-x-1/2 items-center justify-center bg-gradient-to-b from-[#3d2914] to-[#7c5c35]"
              style={{ transform: `translate3d(-50%, ${(1 - gate) * -40}vh, 0)` }}
            >
              <img src="/media/campus/buildings/soveu-logo.webp" alt="" className="h-[80%] w-auto object-contain" />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 top-[6%] will-change-transform" style={{ transform: `translate3d(${lerp(-110, 0, gate) - doors * 30}%, 0, 0)`, right: '50%' }} aria-hidden="true">
            <div className="absolute inset-y-0 right-[min(21vw,7.5rem)] flex justify-end">
              <Pylon side="left" />
            </div>
          </div>
          <div className="absolute bottom-0 right-0 top-[6%] will-change-transform" style={{ transform: `translate3d(${lerp(110, 0, gate) + doors * 30}%, 0, 0)`, left: '50%' }} aria-hidden="true">
            <div className="absolute inset-y-0 left-[min(21vw,7.5rem)] flex">
              <Pylon side="right" />
            </div>
          </div>
        </div>

        {/* signed in only: through the doors and onto campus */}
        {member && campusO > 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ opacity: campusO, pointerEvents: campusO > 0.9 ? 'auto' : 'none' }}>
            <p className="text-sm text-[var(--color-titanium)]">Select a Destination</p>
            <div className="w-[min(100vw,64rem)] will-change-transform" style={{ transform: `scale(${campusScale})` }}>
              <CampusMap tiles={TILES} bare />
            </div>
          </div>
        )}

        {/* your student ID */}
        <div
          className="absolute inset-0 flex items-center justify-center px-4"
          style={{ opacity: card, transform: `translate3d(0, ${(1 - card) * 30}vh, 0)`, pointerEvents: card > 0.6 ? 'auto' : 'none' }}
        >
          <StudentId admitted={stamp} member={member} />
        </div>
      </div>
    </div>
  )
}
