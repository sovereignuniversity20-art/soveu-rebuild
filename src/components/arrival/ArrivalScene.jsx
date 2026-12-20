import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import NavArrow from '../ui/NavArrow'

import { useAuth } from '../../lib/AuthContext'
import CampusMap, { CampusCredits } from '../campus/CampusMap'
import DesignInspiration from '../campus/DesignInspiration'
import Nav from '../Nav'
import { TILES } from '../Hub'
import Gate, { DOOR_ORIGIN } from './Gate'
import ScholarId from './ScholarId'
import Narrative from '../Narrative'
import ApproachesToLearning from '../ApproachesToLearning'
import TierPreview from '../TierPreview'
import CTABanner from '../CTABanner'

import { usePrefersReducedMotion } from '../classroom/MediaBlocks'

/**
 * Arrival (2026-12-10 proof, Hero: "lets overdose on the skeuomorphism ...
 * structure soveu as a parallax site"). One continuous camera move instead
 * of pages: you fall from deep space past the Moon and Mars, Saturn sweeps
 * across the lens, you drop through a gold-lit cloud bank, a palm frond
 * brushes past, and you come down in front of the gate. Its cedar doors stay
 * shut: the scholar ID waits outside. The campus is never shown here (Hero,
 * 2026-12-10: only signed-in scholars see it); signed in, the ID is stamped,
 * the doors open and you walk through the light onto campus.
 *
 * Performance (2026-12-10, Hero: "the scroll is laggy"): scroll progress is
 * no longer React state. One requestAnimationFrame loop reads the scroll
 * position and writes transform and opacity straight onto each layer, so
 * nothing re-renders while you scroll. Stars are drawn on one viewport-sized
 * canvas instead of two layers three screens tall, layers that are fully
 * transparent are hidden so the browser skips them, and the gate is a few
 * images instead of a vector drawing that had to be redrawn as it scaled.
 * Scrolling stays the browser's own; nothing hijacks speed or direction.
 * With reduced motion, the same content is a plain stacked page.
 */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const ease = (t) => t * t * (3 - 2 * t)
/** 0 to 1 as p moves from a to b, eased. */
const seg = (p, a, b) => ease(clamp((p - a) / (b - a)))
const lerp = (a, b, t) => a + (b - a) * t

function seeded(seed) {
  let s = seed
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
}
// x in %, y in % of one screen (0 to 300: three screens of sky), size in px.
const starField = (seed, n, size) => {
  const r = seeded(seed)
  return Array.from({ length: n }, () => ({ x: r() * 100, y: r() * 300, s: size[0] + r() * size[1], o: 0.35 + r() * 0.65 }))
}
const FAR = starField(11, 90, [0.8, 1.2])
const NEAR = starField(29, 40, [1.4, 2.2])

/** Sets an element's transform and opacity, and hides it when invisible. */
function put(el, transform, opacity = 1) {
  if (!el) return
  const s = el.style
  if (transform !== null) s.transform = transform
  s.opacity = opacity
  s.visibility = opacity <= 0.001 ? 'hidden' : 'visible'
}

/**
 * Every source the Arrival scene and the campus are built from (2026-12-11,
 * Hero: "the gate relief is the only thing mentioned ... include all of
 * them"). The gate relief wording was approved by Hero 2026-12-10.
 */
function ArrivalCredits() {
  const link = 'underline underline-offset-2 hover:text-[var(--color-paper)]'
  return (
    <div className="bg-[#05040c] px-4 pb-8 pt-6">
      <DesignInspiration>
        <p>
          Gate reliefs: Shrine of Taharqa, Kawa (modern-day Sudan), now in the Ashmolean Museum. Photos by Anthony Huan,{' '}
          <a href="https://creativecommons.org/licenses/by-sa/2.0/" className={link} target="_blank" rel="noopener noreferrer">
            CC BY-SA 2.0
          </a>
          .
        </p>
        <p className="mt-2">Planets: NASA photos of Saturn (Cassini), Mars (Viking 1) and the Moon (Lunar Reconnaissance Orbiter), public domain.</p>
        <CampusCredits />
      </DesignInspiration>
    </div>
  )
}

export default function ArrivalScene() {
  const still = usePrefersReducedMotion()
  const { user } = useAuth()
  // ?as=scholar previews the signed-in walk-through without signing in (dev only).
  const asParam = new URLSearchParams(useLocation().search).get('as')
  const member = !!user || (import.meta.env.DEV && asParam === 'scholar')

  const box = useRef(null)
  const L = {
    stars: useRef(null),
    moon: useRef(null),
    mars: useRef(null),
    title: useRef(null),
    haze: useRef(null),
    saturn: useRef(null),
    cloudBack: useRef(null),
    cloudFront: useRef(null),
    gateWrap: useRef(null),
    gate: useRef(null),
    doorL: useRef(null),
    doorR: useRef(null),
    light: useRef(null),
    palm: useRef(null),
    flash: useRef(null),
    campus: useRef(null),
    campusInner: useRef(null),
    header: useRef(null),
    card: useRef(null),
    stamp: useRef(null),
    cue: useRef(null),
  }

  useEffect(() => {
    if (still) return
    let raf = 0
    let lastP = -1
    const canvas = L.stars.current
    const ctx = canvas?.getContext('2d')
    let cw = 0
    let ch = 0
    let dpr = 1

    const size = () => {
      if (!canvas) return
      // Skip if nothing changed: phones fire resize as the toolbar hides
      // while you scroll, and resizing a canvas wipes and reallocates it.
      if (canvas.clientWidth === cw && Math.abs(canvas.clientHeight - ch) < 2) return
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      cw = canvas.clientWidth
      ch = canvas.clientHeight
      canvas.width = Math.round(cw * dpr)
      canvas.height = Math.round(ch * dpr)
      lastP = -1
    }

    // Decode every layer image up front, so nothing stalls the first time it
    // scrolls into view (2026-12-10, Hero: "scrolling down is still very
    // choppy"; the first pass down was where big images were decoded).
    box.current?.querySelectorAll('img').forEach((img) => {
      img.decode?.().catch(() => {})
    })

    const drawStars = (p) => {
      if (!ctx) return
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, cw, ch)
      ctx.fillStyle = '#f3ead8'
      for (const [stars, speed] of [
        [FAR, 0.54],
        [NEAR, 1.5],
      ]) {
        const off = p * speed * ch
        for (const s of stars) {
          const y = (s.y / 100) * ch - off
          if (y < -6 || y > ch + 6) continue
          const x = (s.x / 100) * cw
          ctx.globalAlpha = s.o * 0.25
          ctx.beginPath()
          ctx.arc(x, y, s.s * 1.8, 0, 6.2832)
          ctx.fill()
          ctx.globalAlpha = s.o
          ctx.beginPath()
          ctx.arc(x, y, s.s * 0.6, 0, 6.2832)
          ctx.fill()
        }
      }
      ctx.globalAlpha = 1
    }

    // `put` either writes styles directly (fallback) or, while sampling,
    // records them as animation keyframes (see `build` below).
    const apply = (p, put, live = true) => {
      put(L.moon.current, `translate3d(0, ${-p * 60}vh, 0)`)
      put(L.mars.current, `translate3d(0, ${-p * 140}vh, 0)`)

      if (!member) {
        // Signed out: the scene ends at the closed gate with the ID card.
        const title = 1 - seg(p, 0.04, 0.14)
        put(L.title.current, `translate3d(0, ${-p * 120}vh, 0)`, title)
        // A scroll cue takes over as the title leaves and stays until the ID
        // card arrives (2026-12-12, Hero: visitors could get stuck "not knowing
        // what to do before login prompt appears").
        put(L.cue.current, null, seg(p, 0.08, 0.14) * (1 - seg(p, 0.8, 0.86)))
        const sat = clamp((p - 0.1) / 0.32)
        put(L.saturn.current, `translate3d(-50%, ${lerp(70, -80, sat)}vh, 0) translateY(-50%) scale(${lerp(0.5, 5.5, ease(sat))}) rotate(-8deg)`, sat > 0 && sat < 1 ? 1 : 0)
        put(L.haze.current, null, seg(p, 0.26, 0.4))
        // dropping through the cloud bank
        const c = clamp((p - 0.3) / 0.28)
        put(L.cloudBack.current, `translate3d(-50%, ${lerp(60, -90, c)}vh, 0) scale(${lerp(1.1, 1.8, c)})`, c > 0 && c < 1 ? Math.sin(c * Math.PI) * 0.9 : 0)
        put(L.cloudFront.current, `translate3d(-50%, ${lerp(110, -160, c)}vh, 0) scale(${lerp(2, 3.6, c)}) scaleX(-1)`, c > 0 && c < 1 ? Math.sin(c * Math.PI) : 0)
        const gate = seg(p, 0.45, 0.8)
        put(L.gateWrap.current, null, gate)
        put(L.gate.current, `translateX(-50%) scale(${lerp(0.42, 1, gate)})`)
        // a palm frond brushes past the lens as you arrive
        const f = clamp((p - 0.52) / 0.2)
        put(L.palm.current, `translate3d(${lerp(-40, -10, f)}vw, ${lerp(70, -110, f)}vh, 0) rotate(${lerp(-28, -6, f)}deg)`, f > 0 && f < 1 ? 1 : 0)
        const card = seg(p, 0.84, 0.97)
        put(L.card.current, `translate3d(0, ${(1 - card) * 30}vh, 0)`, card)
        if (live && L.card.current) L.card.current.style.pointerEvents = card > 0.6 ? 'auto' : 'none'
        return
      }

      // Signed in: the ID is stamped, the doors open, and you walk through the
      // light onto campus (the only place the campus is ever shown).
      // scroll cue: shows at the start, fades as soon as you scroll
      // (2026-12-11, Hero: "we need an arrow or scroll text to guide the user")
      // The scroll cue stays put the whole way down and only fades as the
      // campus arrives (2026-12-11, Hero: "Have it stay on screen until they
      // get to the bottom so users aren't confused about navigation").
      put(L.cue.current, null, 1 - seg(p, 0.72, 0.8))
      const stamp = seg(p, 0.06, 0.16)
      put(L.stamp.current, `translate(-50%, -50%) rotate(-14deg) scale(${1.6 - 0.6 * stamp})`, stamp * 0.9)
      const card = 1 - seg(p, 0.2, 0.3)
      put(L.card.current, `translate3d(0, ${(1 - card) * 30}vh, 0)`, card)
      if (live && L.card.current) L.card.current.style.pointerEvents = card > 0.6 ? 'auto' : 'none'
      const doors = seg(p, 0.28, 0.45)
      const swing = 1 - doors * 0.9
      put(L.doorL.current, `scaleX(${swing})`)
      put(L.doorR.current, `scaleX(${-swing})`)
      put(L.light.current, null, doors)
      const push = lerp(1, 13, seg(p, 0.45, 0.72) ** 1.6)
      put(L.gate.current, `translateX(-50%) scale(${push})`)
      put(L.gateWrap.current, null, 1 - seg(p, 0.66, 0.74))
      const f = clamp((p - 0.36) / 0.2)
      put(L.palm.current, `translate3d(${lerp(-40, -10, f)}vw, ${lerp(70, -110, f)}vh, 0) rotate(${lerp(-28, -6, f)}deg)`, f > 0 && f < 1 ? 1 : 0)
      put(L.flash.current, null, seg(p, 0.58, 0.68) * (1 - seg(p, 0.72, 0.84)))
      const campus = seg(p, 0.68, 0.84)
      put(L.campus.current, null, campus)
      if (live && L.campus.current) L.campus.current.style.pointerEvents = campus > 0.9 ? 'auto' : 'none'
      put(L.header.current, null, campus)
      if (live && L.header.current) L.header.current.style.pointerEvents = campus > 0.9 ? 'auto' : 'none'
      put(L.campusInner.current, `scale(${lerp(1.5, 1, seg(p, 0.68, 0.94))})`)
    }

    // Every layer's whole path is handed to the browser up front as one
    // paused animation, and scrolling only moves the playhead (2026-12-10,
    // Hero: "scrolling up is seamless", down "still very choppy"). Safari
    // redraws a layer each time a script makes it bigger, which only
    // happens on the way down (the gate, Saturn and the clouds grow); with
    // the whole animation known in advance it draws each layer once, at its
    // largest size. Layers are never hidden, only faded, so nothing has to
    // be drawn for the first time mid-scroll.
    const SAMPLES = 160
    const anims = []
    const build = () => {
      const frames = new Map()
      const collect =
        (p) =>
        (el, transform, opacity = 1) => {
          if (!el) return
          const f = { offset: p, opacity }
          if (transform !== null) f.transform = transform
          if (!frames.has(el)) frames.set(el, [])
          frames.get(el).push(f)
        }
      for (let i = 0; i <= SAMPLES; i++) apply(i / SAMPLES, collect(i / SAMPLES), false)
      for (const [el, kf] of frames) {
        el.style.visibility = 'visible'
        const a = el.animate(kf, { duration: 1000, fill: 'both', easing: 'linear' })
        a.pause()
        anims.push(a)
      }
    }
    const canAnimate = typeof Element !== 'undefined' && typeof Element.prototype.animate === 'function'
    if (canAnimate) build()

    const read = () => {
      raf = 0
      const el = box.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const total = r.height - window.innerHeight
      const p = clamp(-r.top / (total || 1))
      if (Math.abs(p - lastP) < 0.0002) return
      lastP = p
      drawStars(p)
      if (canAnimate) {
        for (const a of anims) a.currentTime = p * 1000
        apply(p, () => {}, true) // pointer events only
      } else apply(p, put)
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    const onResize = () => {
      size()
      on()
    }
    size()
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      anims.forEach((a) => a.cancel())
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', onResize)
      cancelAnimationFrame(raf)
    }
    // L holds stable refs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still, member])

  // Signed out, the page ends at the scholar ID banner (2026-12-20, Hero:
  // "they have to stop at the scholar id/enroll/look around banner. The rest
  // of the screen only appears when they select look around"). The story and
  // everything under it mount only after "Look around first".
  const [revealed, setRevealed] = useState(false)
  const [pendingScroll, setPendingScroll] = useState(false)
  useEffect(() => {
    if (!pendingScroll) return
    const story = document.getElementById('story')
    if (story) story.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' })
    setPendingScroll(false)
  }, [pendingScroll, still])
  const lookAround = (e) => {
    e.preventDefault()
    setRevealed(true)
    setPendingScroll(true)
  }
  const showRest = !member && revealed
  // Lets the global footer stay out of sight while the gate is the end of the page.
  const gateClosed = !member && !revealed
  useEffect(() => {
    if (!gateClosed) return
    document.documentElement.dataset.gate = 'closed'
    return () => {
      delete document.documentElement.dataset.gate
    }
  }, [gateClosed])

  if (still) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <h1 className="font-display text-5xl text-[var(--color-paper)]">Sovereign University</h1>
        <div className="mt-12">
          <ScholarId member={member} onLookAround={lookAround} />
        </div>
        {showRest && (
          <>
            <Narrative />
            <ApproachesToLearning />
            <TierPreview />
            <CTABanner />
          </>
        )}
        <ArrivalCredits />
      </div>
    )
  }

  const hidden = { opacity: 0 }

  return (
    <div>
      <div ref={box} className="relative" style={{ height: member ? '440vh' : '640vh' }}>
        <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#05040c]">
          {/* deep space: two depths of stars drawn on one canvas */}
          <canvas ref={L.stars} className="absolute inset-0 h-full w-full" aria-hidden="true" />

          {/* the Moon, far and slow; Mars, nearer and faster */}
          <img ref={L.moon} src="/media/campus/planets/moon.webp" alt="" aria-hidden="true" className="absolute right-[8%] top-[12%] w-[16vmin] will-change-transform" />
          <img ref={L.mars} src="/media/campus/planets/mars.webp" alt="" aria-hidden="true" className="absolute left-[10%] top-[58%] w-[10vmin] will-change-transform" />

          {/* the title, the first thing you see */}
          {!member && (
            <div ref={L.title} className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center will-change-transform">
              <h1 className="font-display text-[clamp(2.6rem,9vw,6rem)] leading-none text-[var(--color-paper)]">Sovereign University</h1>
              <p className="mt-4 text-sm uppercase tracking-[0.2em] text-[var(--color-gold)]">Scroll to arrive</p>
              <NavArrow dir="down" size="md" decorative className="mt-4" />
            </div>
          )}

          {/* atmosphere: the sky warms as you come down to the gate */}
          <div
            ref={L.haze}
            className="absolute inset-0"
            style={{ ...(member ? {} : hidden), background: 'radial-gradient(ellipse at 50% 120%, rgba(212,165,116,0.35), rgba(30,27,75,0.55) 45%, transparent 75%)' }}
            aria-hidden="true"
          />

          {!member && (
            <>
              {/* Saturn sweeps across the lens: the first threshold */}
              <img ref={L.saturn} src="/media/campus/planets/saturn.webp" alt="" aria-hidden="true" className="absolute left-1/2 top-1/2 w-[40vmin] will-change-transform" style={hidden} />
              {/* the gold-lit cloud bank you drop through */}
              <img ref={L.cloudBack} src="/media/arrival/cloud-bank-alpha.webp" alt="" aria-hidden="true" className="absolute left-1/2 top-1/2 w-[110vmax] will-change-transform" style={hidden} />
            </>
          )}

          {/* ground glow under the gate */}
          <div className="absolute inset-x-0 bottom-0 h-[22svh]" style={{ background: 'linear-gradient(180deg, transparent, rgba(61,41,20,0.55) 55%, #120c06)' }} aria-hidden="true" />

          {/* the gate: seen whole from a distance, it grows as you come down to
              it; signed in, the doors open and the camera pushes through */}
          <div ref={L.gateWrap} className="pointer-events-none absolute inset-0" style={member ? undefined : hidden}>
            <Gate
              refs={{ root: L.gate, doorL: L.doorL, doorR: L.doorR, light: L.light }}
              className="absolute bottom-[3svh] left-1/2 will-change-transform"
              style={{ width: 'max(100vw, 118svh)', transformOrigin: DOOR_ORIGIN, transform: 'translateX(-50%)' }}
            />
          </div>

          {!member && (
            <img ref={L.cloudFront} src="/media/arrival/cloud-bank-alpha.webp" alt="" aria-hidden="true" className="absolute left-1/2 top-1/2 w-[110vmax] will-change-transform" style={hidden} />
          )}

          {/* a palm frond passing close to the lens */}
          <img
            ref={L.palm}
            src="/media/arrival/palm-frond-1200.webp"
            alt=""
            aria-hidden="true"
            className="absolute bottom-0 left-0 w-[95vmax] origin-bottom-left will-change-transform"
            style={hidden}
          />

          {/* signed in only: through the light and onto campus */}
          {member && (
            <>
              <div ref={L.flash} className="absolute inset-0" style={{ ...hidden, background: 'radial-gradient(circle at 50% 55%, #fff6df, #e8c879 55%, #8a6a3e)' }} aria-hidden="true" />
              <div ref={L.campus} className="absolute inset-0 flex flex-col items-center justify-center" style={{ ...hidden, pointerEvents: 'none' }}>
                <p className="text-sm text-[var(--color-titanium)]">Select a Destination</p>
                <div ref={L.campusInner} className="w-[min(100vw,64rem)] will-change-transform">
                  <CampusMap tiles={TILES} bare />
                </div>
              </div>
              {/* the site header returns with the campus (2026-12-11, Hero:
                  "theres no hamburger menu or header"); the page's own
                  header has scrolled far above by now */}
              <div ref={L.header} className="absolute inset-x-0 top-0 z-20" style={{ ...hidden, pointerEvents: 'none' }}>
                <Nav />
              </div>
            </>
          )}

          {
            <div ref={L.cue} className="pointer-events-none absolute inset-x-0 top-[12svh] z-10 flex flex-col items-center text-center" aria-hidden="true" style={member ? undefined : hidden}>
              {/* a dark pill keeps it readable over the gate and the light */}
              <p className="rounded-full bg-[#05040c]/70 px-4 py-1.5 text-sm uppercase tracking-[0.2em] text-[var(--color-gold)] backdrop-blur-sm [text-shadow:0_1px_8px_rgba(0,0,0,0.8)]">
                {member ? 'Scroll to arrive' : 'Keep scrolling'}
              </p>
              <NavArrow dir="down" size="md" decorative className="mt-3" />
            </div>
          }
          {/* your scholar ID */}
          <div ref={L.card} className="absolute inset-0 flex items-end justify-center px-4 pb-[5svh] will-change-transform" style={member ? undefined : { ...hidden, pointerEvents: 'none' }}>
            {/* a dark wash so the buttons read against the lit gate */}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[38svh]" style={{ background: 'linear-gradient(180deg, transparent, rgba(5,4,12,0.88) 55%)' }} aria-hidden="true" />
            <div className="relative w-full">
              <ScholarId member={member} stampRef={L.stamp} onLookAround={lookAround} />
            </div>
          </div>
        </div>
      </div>
      {/* Signed out, the rest of the home page follows the gate unchanged:
          the story, the approaches to learning and the recommended paths. */}
      {showRest && (
        <div className="relative">
          <Narrative />
          <ApproachesToLearning />
          <TierPreview />
          <CTABanner />
        </div>
      )}
      <ArrivalCredits />
    </div>
  )
}
