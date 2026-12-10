import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import CampusMap from '../campus/CampusMap'
import { TILES } from '../Hub'
import Gate from './Gate'
import Narrative from '../Narrative'
import ApproachesToLearning from '../ApproachesToLearning'
import TierPreview from '../TierPreview'
import CTABanner from '../CTABanner'

import { usePrefersReducedMotion } from '../classroom/MediaBlocks'

/**
 * Arrival (2026-12-10 proof, Hero: "lets overdose on the skeuomorphism ...
 * structure soveu as a parallax site"). One continuous camera move instead
 * of pages: you fall from deep space past the Moon and Mars, Saturn sweeps
 * across the lens as the first threshold, the sky warms, and you come down
 * in front of the gate. Its cedar doors stay shut: the scholar ID card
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

function ScholarId({ admitted = 0, member = false }) {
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
            <p className="text-xs uppercase tracking-[0.14em] text-[#6b4a22]">Scholar identification</p>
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
              Show my scholar ID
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
          <ScholarId />
        </div>
        <Narrative />
        <ApproachesToLearning />
        <TierPreview />
        <CTABanner />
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
    <div>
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

          {/* the gate: seen whole from a distance, it grows as you come down to it;
            signed in, the doors open and the camera pushes through the doorway */}
          <div className="pointer-events-none absolute inset-0" style={{ opacity: gate * gateO }}>
            <Gate
              open={doors}
              className="absolute bottom-0 left-1/2 h-auto will-change-transform"
              style={{ width: 'min(130svh, max(100vw, 111svh))', transform: `translateX(-50%) scale(${lerp(0.42, 1, gate) * push})`, transformOrigin: '50% 61%' }}
            />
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

          {/* your scholar ID */}
          <div
            className="absolute inset-0 flex items-end justify-center px-4 pb-[6svh]"
            style={{ opacity: card, transform: `translate3d(0, ${(1 - card) * 30}vh, 0)`, pointerEvents: card > 0.6 ? 'auto' : 'none' }}
          >
            <ScholarId admitted={stamp} member={member} />
          </div>
        </div>
      </div>
      {/* Signed out, the rest of the home page follows the gate unchanged:
          the story, the approaches to learning and the recommended paths. */}
      {!member && (
        <div className="relative">
          <Narrative />
          <ApproachesToLearning />
          <TierPreview />
          <CTABanner />
        </div>
      )}
    </div>
  )
}
