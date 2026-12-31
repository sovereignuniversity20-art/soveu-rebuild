import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { fetchClasses, splitClassTitle } from '../../lib/classroom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { roomThemeFor } from './room/roomThemes'

const BACK_BURNER = new Set(['soveu-odyssey-ai-ar-vr'])
import NavArrow from '../ui/NavArrow'

/**
 * The class hallway (rebuilt 2026-12-12, Hero: the old floating doors looked
 * weak next to the campus and classrooms). This is the corridor inside the
 * Djenne Classrooms building, picking up from the doorway's lamplight.
 *
 * Layers, back to front:
 *   sky     a strip of night sky above the open roof, slowest
 *   wall    mud brick with niches; the doors and lamps are set into it
 *   beams   the woven palm wood lattice overhead, nearest and fastest
 *
 * One door design for every class (Hero's art). Each door carries its
 * class's Adinkra symbol on the bronze boss and the class color in the
 * window above it, both from roomThemes.js, and a brass nameplate in real
 * text above the frame so it stays readable and searchable.
 *
 * Scholars swipe or scroll sideways and each door snaps to the center. On
 * a mouse, the sky and beams also lean a little toward the pointer. Reduced
 * motion turns all of that off.
 */

const HALL = '/media/hallway'

// Measured on door.webp (900 x 1189): the lit window and the bronze boss,
// as fractions of the door image.
const WINDOW = { left: 36.1, top: 17.2, width: 27.4, height: 7.3 }
const BOSS = { cx: 50.5, cy: 42.4, d: 13.5 }

const FALLBACK_GLOW = '#e8c874'

// Where the floor meets the wall in wall.webp, as a fraction of its height.
const WALL_TOP = 30 // % of the hall where the wall starts (sky above it)
const WALL_FLOOR = 0.83
const FLOOR = WALL_TOP + (100 - WALL_TOP) * WALL_FLOOR // % from the top

function makeStars(count, seed) {
  let s = seed
  const rand = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  return Array.from({ length: count }).map(() => ({
    left: rand() * 140 - 20,
    top: rand() * 92 + 2,
    size: rand() < 0.15 ? 3 : 2,
    duration: 4 + rand() * 5,
    delay: -rand() * 9,
  }))
}

// Which end of the hall the scholar is at, by the door nearest the center.
function hallEdges(scroller) {
  const doors = scroller.querySelectorAll('[data-door]')
  if (!doors.length) return { atStart: true, atEnd: true }
  const mid = scroller.scrollLeft + scroller.clientWidth / 2
  const center = (d) => d.offsetLeft + d.offsetWidth / 2
  const first = center(doors[0])
  const last = center(doors[doors.length - 1])
  return { atStart: mid <= first + 12 || scroller.scrollLeft < 8, atEnd: mid >= last - 12 || scroller.scrollLeft > scroller.scrollWidth - scroller.clientWidth - 8 }
}

function prefersStill() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
}

export default function ClassroomDoors() {
  const navigate = useNavigate()
  const { thresholdThrough } = useBlackFade()
  const [classes, setClasses] = useState(null)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  const [enteringSlug, setEnteringSlug] = useState(null)
  // Where the walk is: arrows hide at the ends, and the swipe hint goes once the scholar has walked.
  const [edges, setEdges] = useState({ atStart: true, atEnd: false })
  const [walked, setWalked] = useState(false)
  // Side padding that lets the first and last doors reach the center of the screen.
  const [pad, setPad] = useState(null)
  const [q, setQ] = useState('')

  const scrollerRef = useRef(null)
  const skyRef = useRef(null)
  const beamsRef = useRef(null)

  const stars = useMemo(() => makeStars(46, 7), [])

  // Search: every word typed must appear in the class title, subject or name.
  const shown = useMemo(() => {
    if (!classes) return null
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    if (!words.length) return classes
    return classes.filter((k) => {
      const { subject, name } = splitClassTitle(k.title)
      const hay = `${k.title} ${subject || ''} ${name || ''}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    })
  }, [classes, q])

  useEffect(() => {
    let active = true
    setError(null)
    fetchClasses()
      .then((data) => {
        // Classes on the back burner (2026-12-31, Hero): kept in the database, not shown as doors yet.
        if (active) setClasses(data.filter((k) => !BACK_BURNER.has(k.slug)))
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [attempt])

  // Parallax: the wall moves with the doors; the sky trails behind and the
  // beams run ahead, so the hall has depth as scholars walk it.
  useEffect(() => {
    if (prefersStill()) {
      const scroller = scrollerRef.current
      const onScroll = () => {
        setEdges(hallEdges(scroller))
        setWalked(true)
      }
      scroller?.addEventListener('scroll', onScroll, { passive: true })
      return () => scroller?.removeEventListener('scroll', onScroll)
    }
    const scroller = scrollerRef.current
    let lean = 0
    let frame = 0
    const paint = () => {
      frame = 0
      if (scroller) {
        setEdges(hallEdges(scroller))
      }
      const x = scroller ? scroller.scrollLeft : 0
      if (skyRef.current) skyRef.current.style.transform = `translate3d(${-x * 0.18 + lean * 10}px,0,0)`
      if (beamsRef.current) beamsRef.current.style.backgroundPosition = `${-x * 1.45 - lean * 26}px 0`
    }
    const queue = (e) => {
      if (e?.type === 'scroll' && userMoved) setWalked(true)
      if (!frame) frame = requestAnimationFrame(paint)
    }
    // Only a scholar's own swipe hides the hint, not the opening centering.
    let userMoved = false
    const mark = () => (userMoved = true)
    scroller?.addEventListener('pointerdown', mark, { passive: true })
    scroller?.addEventListener('wheel', mark, { passive: true })
    const onPointer = (e) => {
      if (e.pointerType !== 'mouse') return
      lean = (e.clientX / window.innerWidth - 0.5) * -2
      queue()
    }
    scroller?.addEventListener('scroll', queue, { passive: true })
    window.addEventListener('pointermove', onPointer, { passive: true })
    paint()
    return () => {
      scroller?.removeEventListener('scroll', queue)
      scroller?.removeEventListener('pointerdown', mark)
      scroller?.removeEventListener('wheel', mark)
      window.removeEventListener('pointermove', onPointer)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [classes])

  // Start the hall with the first door centered, not hard against the left.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!classes || !scroller) return
    const first = scroller.querySelector('[data-door]')
    if (first && scroller.scrollWidth > scroller.clientWidth) {
      scroller.scrollLeft = first.offsetLeft + first.offsetWidth / 2 - scroller.clientWidth / 2
    }
    setEdges(hallEdges(scroller))
  }, [classes, shown])

  // 2026-12-15 (Hero: "the arrow navigation doesn't work in the classroom
  // hallway"). The hall's end padding was a fixed share of the screen, so the
  // first click skipped a door and the last doors could never reach the
  // center, which made the arrow vanish early. The padding now follows the
  // door width so every door can be centered.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || !classes) return
    const measure = () => {
      const door = scroller.querySelector('[data-door]')
      if (door) setPad(Math.max(0, Math.round((scroller.clientWidth - door.offsetWidth) / 2)))
    }
    measure()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    ro?.observe(scroller)
    window.addEventListener('resize', measure)
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [classes, shown])

  // The keyboard's left and right arrows walk the hall too.
  useEffect(() => {
    if (!classes) return
    const onKey = (e) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return
      const t = e.target
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      e.preventDefault()
      setWalked(true)
      step(e.key === 'ArrowRight' ? 1 : -1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [classes])

  // Walk one door left or right (arrow buttons, keyboard arrows and the mouse wheel).
  function step(dir) {
    const scroller = scrollerRef.current
    if (!scroller) return
    const doors = [...scroller.querySelectorAll('[data-door]')]
    const mid = scroller.scrollLeft + scroller.clientWidth / 2
    const centers = doors.map((d) => d.offsetLeft + d.offsetWidth / 2)
    let i = centers.reduce((best, c, k) => (Math.abs(c - mid) < Math.abs(centers[best] - mid) ? k : best), 0)
    i = Math.max(0, Math.min(doors.length - 1, i + dir))
    scroller.scrollTo({ left: centers[i] - scroller.clientWidth / 2, behavior: prefersStill() ? 'auto' : 'smooth' })
  }

  // A mouse wheel scrolls up and down; in the hall it walks sideways instead.
  useEffect(() => {
    const scroller = scrollerRef.current
    if (!scroller || !classes) return
    let rest = 0
    const onWheel = (e) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || scroller.scrollWidth <= scroller.clientWidth) return
      e.preventDefault()
      const now = Date.now()
      if (now < rest || Math.abs(e.deltaY) < 4) return
      rest = now + 450
      step(e.deltaY > 0 ? 1 : -1)
    }
    scroller.addEventListener('wheel', onWheel, { passive: false })
    return () => scroller.removeEventListener('wheel', onWheel)
  }, [classes])

  function handleDoorClick(klass) {
    setEnteringSlug(klass.slug)
    // 2026-12-12 (Hero): classrooms open like the campus buildings do. The
    // view glides into the class's door and its own light fills the screen
    // (full the first time each visit, quick after that).
    const tint = roomThemeFor(klass.slug)?.palette?.glow
    thresholdThrough(
      {
        key: `class-${klass.slug}`,
        src: '/media/hallway/door.webp',
        fx: BOSS.cx / 100,
        fy: BOSS.cy / 100,
        tint,
        symbol: roomThemeFor(klass.slug)?.symbol,
        symbolFrac: (BOSS.d * 0.7) / 100,
        aspect: 900 / 1189,
      },
      () => navigate(`/classroom/${klass.slug}`)
    )
  }

  return (
    <div className="relative h-[calc(100vh-96px)] min-h-[560px] w-full overflow-hidden bg-[#07060d]">
      <style>{`
        @keyframes hall-twinkle { 0%, 100% { opacity: 0.25; } 50% { opacity: 1; } }
        @keyframes hall-flame { 0%, 100% { opacity: 0.85; transform: scale(1); } 40% { opacity: 1; transform: scale(1.06); } 70% { opacity: 0.78; transform: scale(0.97); } }
        @keyframes hall-window { 0%, 100% { opacity: 0.8; } 50% { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .hall-anim { animation: none !important; }
        }
      `}</style>

      {/* Sky: the strip of night above the open roof. */}
      <div className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden" style={{ height: `${WALL_TOP + 2}%`, background: 'linear-gradient(#05061a, #0d1030 70%, #1b1a35)' }}>
        <div ref={skyRef} className="absolute inset-0 will-change-transform">
          {stars.map((t, i) => (
            <span
              key={i}
              className="hall-anim absolute rounded-full"
              style={{
                left: `${t.left}%`,
                top: `${t.top}%`,
                width: t.size,
                height: t.size,
                background: '#fdf4e0',
                boxShadow: '0 0 4px 1px rgba(253,244,224,0.7)',
                animation: `hall-twinkle ${t.duration}s ease-in-out ${t.delay}s infinite`,
              }}
            />
          ))}
        </div>
      </div>

      {/* The hall itself scrolls sideways; the wall is painted on the moving row so the doors stay set into it. */}
      <div
        ref={scrollerRef}
        className="absolute inset-0 snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label="Classroom doors"
        role="region"
      >
        <div
          className="relative h-full w-max min-w-full"
          style={{
            backgroundImage: `url(${HALL}/wall.webp)`,
            backgroundRepeat: 'repeat-x',
            backgroundSize: `auto ${100 - WALL_TOP}%`,
            backgroundPosition: '0 100%',
          }}
        >
          {classes && (
            <div
              className="relative flex items-end gap-[14vw] px-[24vw] md:gap-[7vw] md:px-[12vw]"
              style={{ height: `${FLOOR + 0.8}%`, ...(pad != null ? { paddingLeft: pad, paddingRight: pad } : null) }}
            >
              {shown.map((klass, i) => (
                <HallBay key={klass.id} klass={klass} first={i === 0} entering={enteringSlug === klass.slug} onEnter={() => handleDoorClick(klass)} />
              ))}
              <Lamp />
            </div>
          )}
        </div>
      </div>

      {/* Lamplight pooling on the floor and the hall falling into shadow at the ends. */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: `radial-gradient(ellipse 70% 40% at 50% ${FLOOR}%, rgba(255,170,80,0.16), transparent 70%), linear-gradient(to right, rgba(5,4,10,0.85), transparent 18%, transparent 82%, rgba(5,4,10,0.85))`,
        }}
      />

      {/* Beams: the woven palm wood lattice overhead, nearest to the eye. */}
      <div
        ref={beamsRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[11%] md:h-[12%]"
        style={{
          backgroundImage: `url(${HALL}/beams.webp)`,
          backgroundRepeat: 'repeat-x',
          backgroundSize: 'auto 100%',
          filter: 'brightness(0.62) saturate(0.9) drop-shadow(0 10px 12px rgba(0,0,0,0.6))',
        }}
      />

      <div className="pointer-events-none absolute inset-x-0 z-10 text-center" style={{ top: '13%' }}>
        <h1
          className="mx-auto max-w-4xl px-4 text-[clamp(1.4rem,3.4vw,2.5rem)] font-medium leading-tight text-[var(--color-paper)]"
          style={{ textShadow: '0 2px 18px rgba(0,0,0,0.9), 0 0 30px rgba(232,200,116,0.25)' }}
        >
          Knowledge is the
          <br className="md:hidden" /> Doorway into Destiny
        </h1>
        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-[var(--color-titanium)] md:text-sm" style={{ textShadow: '0 1px 8px rgba(0,0,0,0.9)' }}>
          Choose a path
        </p>
      </div>

      {shown && shown.length > 1 && (
        <>
          <NavArrow
            dir="left"
            size="lg"
            label="Previous door"
            onClick={() => {
              setWalked(true)
              step(-1)
            }}
            disabled={edges.atStart}
            className="absolute left-3 top-[60%] z-10 -translate-y-1/2 md:left-6"
          />
          <NavArrow
            dir="right"
            size="lg"
            label="Next door"
            onClick={() => {
              setWalked(true)
              step(1)
            }}
            disabled={edges.atEnd}
            className="absolute right-3 top-[60%] z-10 -translate-y-1/2 md:right-6"
          />
          {!walked && (
            <p className="pointer-events-none absolute inset-x-0 bottom-[calc(4.2vh+76px)] z-10 text-center">
              <span className="rounded-full bg-black/65 px-4 py-1.5 text-sm text-[var(--color-paper)] backdrop-blur-sm">
                <span className="md:hidden">Swipe to walk the hall</span>
                <span className="hidden md:inline">Use the arrows or your arrow keys to walk the hall</span>
              </span>
            </p>
          )}
        </>
      )}

      {classes && classes.length > 1 && (
        <form
          role="search"
          className="absolute inset-x-0 bottom-[4.2vh] z-20 mx-auto flex w-[min(92vw,420px)] flex-col items-center gap-1"
          onSubmit={(e) => {
            e.preventDefault()
            if (shown.length === 1) handleDoorClick(shown[0])
          }}
        >
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            aria-label="Search"
            placeholder="Search"
            enterKeyHint="search"
            autoComplete="off"
            className="min-h-[44px] w-full rounded-full border border-[var(--color-gold)]/55 bg-[#0c0b10]/85 px-5 text-[16px] text-[var(--color-paper)] outline-none backdrop-blur placeholder:text-[var(--color-titanium)] focus:border-[var(--color-gold)]"
          />
          {q.trim() && (
            <p className="rounded-full bg-black/65 px-3 py-0.5 text-xs text-[var(--color-paper)]" aria-live="polite">
              {shown.length === 0 ? 'No classes match.' : `${shown.length} of ${classes.length} classes`}
            </p>
          )}
        </form>
      )}

      {error && (
        <div className="absolute inset-x-0 top-[45%] z-10 mx-auto w-fit rounded-md bg-black/70 px-6 py-4 text-center">
          <p className="text-sm text-red-300">Couldn't load classes: {error}</p>
          <button
            type="button"
            onClick={() => setAttempt((n) => n + 1)}
            className="mt-4 rounded-full border border-[var(--color-gold)]/60 px-5 py-2 text-sm font-semibold text-[var(--color-gold)] hover:border-[var(--color-gold)]"
          >
            Try again
          </button>
        </div>
      )}

      {!classes && !error && (
        <p className="absolute inset-x-0 top-[50%] z-10 text-center text-sm text-[var(--color-paper)]" style={{ textShadow: '0 1px 8px #000' }}>
          Loading classes...
        </p>
      )}

      <p className="pointer-events-none absolute bottom-[1vh] z-10 w-full text-center text-[11px] tracking-[0.08em] text-[var(--color-titanium)]/60">Click a door to enter that classroom.</p>
    </div>
  )
}

// A wall lamp set into the hall, with a breathing flame glow.
function Lamp() {
  return (
    <div aria-hidden="true" className="pointer-events-none relative shrink-0 self-end" style={{ height: '26%', aspectRatio: '360 / 522', transform: 'translateY(-118%)' }}>
      <span
        className="hall-anim absolute left-1/2 top-[22%] h-[140%] w-[260%] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(255,190,100,0.35), rgba(255,150,60,0.12) 40%, transparent 70%)', animation: 'hall-flame 3.2s ease-in-out infinite' }}
      />
      <img src={`${HALL}/lamp.webp`} alt="" className="relative h-full w-full" style={{ filter: 'drop-shadow(0 6px 10px rgba(0,0,0,0.55))' }} />
    </div>
  )
}

// One stretch of hall: a lamp, then a door with its nameplate.
function HallBay({ klass, first, entering, onEnter }) {
  const theme = roomThemeFor(klass.slug)
  const glow = theme?.palette?.glow || FALLBACK_GLOW
  const { subject, name } = splitClassTitle(klass.title)
  // Every class now previews for everyone signed in (2026-12-12), so doors no longer carry a tier label.
  const tier = null

  return (
    <>
      {!first && <Lamp />}
      <button
        type="button"
        data-door
        onClick={onEnter}
        className="group relative shrink-0 snap-center outline-none transition-transform duration-500 ease-out focus-visible:[&_.hall-plate]:ring-2 focus-visible:[&_.hall-plate]:ring-[var(--color-gold)]"
        style={{ height: 'min(58%, 112vw)', aspectRatio: '900 / 1189', transform: entering ? 'scale(1.05)' : undefined }}
      >
        <span className="sr-only">Enter </span>

        {/* Brass nameplate above the frame. */}
        <span
          className="hall-plate absolute bottom-[100%] left-1/2 mb-[3%] w-[86%] -translate-x-1/2 rounded-[3px] px-2 py-1.5 text-center"
          style={{
            background: 'linear-gradient(#d8b46a, #a77d3a 55%, #8a6328)',
            boxShadow: 'inset 0 1px 0 rgba(255,240,200,0.6), inset 0 -1px 0 rgba(60,35,10,0.6), 0 4px 10px rgba(0,0,0,0.55)',
          }}
        >
          {subject && (
            <span className="block font-semibold uppercase leading-tight tracking-[0.14em] text-[#3a230c]" style={{ fontSize: 'clamp(8px, 1.15vh, 11px)' }}>
              {subject}
              <span className="sr-only">: </span>
            </span>
          )}
          <span className="block font-serif leading-tight text-[#24150a]" style={{ fontSize: 'clamp(10px, 1.7vh, 15px)', textShadow: '0 1px 0 rgba(255,235,190,0.45)' }}>
            {name}
          </span>
          {tier && (
            <span className="mt-0.5 block uppercase tracking-wide text-[#4a2e10]" style={{ fontSize: 'clamp(7px, 1vh, 9px)' }}>
              {tier}
            </span>
          )}
        </span>

        {/* The class color glowing out onto the wall around the door. */}
        <span
          className="pointer-events-none absolute left-1/2 top-[20%] h-[30%] w-[90%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 blur-2xl transition-opacity duration-500 group-hover:opacity-70"
          style={{ background: glow }}
        />

        <img src={`${HALL}/door.webp`} alt="" draggable="false" className="relative h-full w-full select-none" style={{ filter: 'drop-shadow(0 12px 18px rgba(0,0,0,0.6))' }} />

        {/* The window above the doors, lit in the class color. */}
        <span
          className="pointer-events-none absolute"
          style={{ left: `${WINDOW.left}%`, top: `${WINDOW.top}%`, width: `${WINDOW.width}%`, height: `${WINDOW.height}%`, background: glow, mixBlendMode: 'multiply' }}
        />
        <span
          className="hall-anim pointer-events-none absolute"
          style={{
            left: `${WINDOW.left}%`,
            top: `${WINDOW.top}%`,
            width: `${WINDOW.width}%`,
            height: `${WINDOW.height}%`,
            boxShadow: `0 0 18px 4px ${glow}`,
            opacity: 0.8,
            animation: 'hall-window 5s ease-in-out infinite',
          }}
        />

        {/* The class's Adinkra symbol worked into the bronze boss. */}
        {theme?.symbol && (
          <span
            className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-[filter] duration-500 group-hover:[filter:drop-shadow(0_0_6px_var(--hall-glow))_!important]"
            style={{
              '--hall-glow': glow,
              left: `${BOSS.cx}%`,
              top: `${BOSS.cy}%`,
              width: `${BOSS.d * 0.7}%`,
              aspectRatio: '1',
              background: '#24130a',
              filter: 'drop-shadow(0 1px 0 rgba(255,225,170,0.55))',
              WebkitMask: `url(${theme.symbol}) center / contain no-repeat`,
              mask: `url(${theme.symbol}) center / contain no-repeat`,
            }}
          />
        )}
      </button>
    </>
  )
}
