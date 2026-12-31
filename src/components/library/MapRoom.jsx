import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { supabase } from '../../lib/supabase'
import { BAND, FORMAT, ITEM_SELECT, ItemCard, Viewer, needsCard } from './ReadingRoom'
import LibraryFilter, { EMPTY_FILTER, applyFilter } from './LibraryFilter'

/* The Map Room (Hero, 2026-12-19). The render of the map table is the backdrop; every map in the
 * library is a sheet laid on the table. Tap a sheet to open it. Maps that scholars still argue
 * about wear an "Up for debate" tag and open a context card first. */

const MOTES = Array.from({ length: 22 }, (_, i) => ({
  x: (i * 37 + 11) % 100,
  y: 30 + ((i * 53) % 65),
  s: 2 + (i % 3),
  dx: ((i % 7) - 3) * 14,
  d: 9 + (i % 6) * 2,
  t: -((i * 1.7) % 12),
}))

const thumbOf = (it) => {
  const m = /^site:image\/(.+)$/.exec(it.hosted_path || '')
  return m ? `/media/library/maps/${m[1].split('+')[0]}-t.webp` : null
}

/* A drawn stand-in for maps we link to but do not host: an aged sheet with a grid and a compass rose. */
function LinkedPreview() {
  return (
    <svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden="true">
      <defs>
        <radialGradient id="lp-bg" cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#ead9ac" />
          <stop offset="1" stopColor="#c9b27a" />
        </radialGradient>
      </defs>
      <rect width="200" height="140" fill="url(#lp-bg)" />
      <g stroke="#8a6d35" strokeOpacity="0.35" strokeWidth="0.6" fill="none">
        {[28, 56, 84, 112].map((y) => (
          <path key={y} d={`M0 ${y} Q100 ${y - 6} 200 ${y}`} />
        ))}
        {[40, 80, 120, 160].map((x) => (
          <path key={x} d={`M${x} 0 Q${x + 6} 70 ${x} 140`} />
        ))}
      </g>
      <path
        d="M22 96 C30 70 52 62 70 66 C84 50 108 54 112 70 C130 66 150 78 146 98 C130 112 96 108 80 114 C58 122 28 112 22 96 Z"
        fill="#a98f57"
        fillOpacity="0.45"
        stroke="#6b5632"
        strokeWidth="1"
        strokeDasharray="3 2"
      />
      <g transform="translate(160 38)" fill="#5b4527" fillOpacity="0.8">
        <circle r="15" fill="none" stroke="#5b4527" strokeOpacity="0.7" strokeWidth="0.8" />
        <path d="M0 -15 L3 0 L0 15 L-3 0 Z" />
        <path d="M-15 0 L0 -3 L15 0 L0 3 Z" fillOpacity="0.5" />
      </g>
    </svg>
  )
}

function Sheet({ item, onOpen }) {
  const t = thumbOf(item)
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group block w-[168px] shrink-0 text-left text-[#2a1d0e] transition hover:-translate-y-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e8c879] md:w-[200px]"
      style={{ background: 'linear-gradient(#f3e8cc, #e6d6ad)', boxShadow: '0 6px 18px rgba(0,0,0,0.55)', padding: 8, borderRadius: 3 }}
    >
      <span className="relative block h-[120px] overflow-hidden bg-[#d8c698] md:h-[140px]">
        {t ? <img src={t} alt="" loading="lazy" draggable="false" className="h-full w-full object-cover" /> : <LinkedPreview />}
        {!t && item.hosting_mode === 'linked' && <span className="absolute bottom-1 right-1 rounded bg-[#2a1d0e]/85 px-1.5 py-0.5 text-[11px] font-semibold text-[#f3e8cc]">Linked out</span>}
        {item.content_kind === 'contested' && <span className="absolute left-1 top-1 rounded bg-[#7a2e1f] px-1.5 py-0.5 text-[11px] font-semibold text-[#fbeed0]">Up for debate</span>}
      </span>
      <span className="mt-2 block font-serif text-[15px] font-semibold leading-snug">{item.title}</span>
      <span className="mt-0.5 block text-xs text-[#5b4527]">
        {item.year_label}
        {item.year_label ? '. ' : ''}
        {BAND[item.age_band]}.
      </span>
    </button>
  )
}

export default function MapRoom() {
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const [items, setItems] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [flt, setFlt] = useState(EMPTY_FILTER)
  const [open, setOpen] = useState(null)
  const [view, setView] = useState(null)
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 700)
  const alive = useRef(true)
  const room = useRef(null)
  const rowEl = useRef(null)
  // The scrollbar is hidden on desktop, so the mouse wheel moves the table sideways.
  useEffect(() => {
    const row = rowEl.current
    if (!row) return
    const onWheel = (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || row.scrollWidth <= row.clientWidth) return
      e.preventDefault()
      row.scrollLeft += e.deltaY
    }
    row.addEventListener('wheel', onWheel, { passive: false })
    return () => row.removeEventListener('wheel', onWheel)
  }, [])

  useEffect(() => {
    alive.current = true
    const f = () => setWide(window.innerWidth >= 700)
    window.addEventListener('resize', f)
    const m = document.querySelector('meta[name=viewport]')
    const prev = m?.getAttribute('content')
    m?.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
    const ov = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      alive.current = false
      window.removeEventListener('resize', f)
      if (m && prev) m.setAttribute('content', prev)
      document.body.style.overflow = ov
    }
  }, [])

  /* Depth: layers read --px / --py (-1 to 1). A mouse drives them on desktop; on touch screens the
   * sideways scroll of the sheet row does. Reduced motion leaves everything still. */
  useEffect(() => {
    const el = room.current
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let tx = 0,
      ty = 0,
      cx = 0,
      cy = 0,
      raf = 0
    const tick = () => {
      cx += (tx - cx) * 0.08
      cy += (ty - cy) * 0.08
      el.style.setProperty('--px', cx.toFixed(3))
      el.style.setProperty('--py', cy.toFixed(3))
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.002 ? requestAnimationFrame(tick) : 0
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const move = (e) => {
      if (e.pointerType === 'touch') return
      tx = (e.clientX / window.innerWidth - 0.5) * 2
      ty = (e.clientY / window.innerHeight - 0.5) * 2
      kick()
    }
    const row = rowEl.current
    const scroll = () => {
      const max = row.scrollWidth - row.clientWidth
      tx = max > 0 ? (row.scrollLeft / max - 0.5) * 2 : 0
      kick()
    }
    window.addEventListener('pointermove', move)
    row?.addEventListener('scroll', scroll, { passive: true })
    return () => {
      window.removeEventListener('pointermove', move)
      row?.removeEventListener('scroll', scroll)
      cancelAnimationFrame(raf)
    }
  }, [loaded])

  useEffect(() => {
    let cancelled = false
    supabase
      .from('library_items')
      .select(ITEM_SELECT)
      .eq('format', 'map')
      .order('year_label', { ascending: true })
      .limit(200)
      .then(({ data }) => {
        if (cancelled) return
        setItems(data || [])
        setLoaded(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const shown = useMemo(() => applyFilter(items, flt), [items, flt])
  const back = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    fadeThrough(() => navigate('/library'))
  }
  const onOpen = (it) => (needsCard(it) && !(it.hosting_mode === 'hosted' && (it.hosted_path || '').startsWith('site:image/')) ? setOpen(it) : setView(it))

  return (
    <main ref={room} className="library-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label="Map Room">
      <style>{`
        @keyframes mr-mote { 0% { transform: translate3d(0,0,0); opacity: 0 } 15% { opacity: .75 } 100% { transform: translate3d(var(--dx), -140px, 0); opacity: 0 } }
        @keyframes mr-lamp { 0%,100% { opacity: .85 } 45% { opacity: 1 } 70% { opacity: .78 } }
        @media (prefers-reduced-motion: reduce) { .mr-mote, .mr-lamp { animation: none !important } }
      `}</style>
      {/* far: the room, drawn a little oversize so it can slide */}
      <img
        src={`/media/library/rooms/map${wide ? '-l' : ''}.webp`}
        alt=""
        className="absolute left-[-4%] top-[-4%] h-[108%] w-[108%] max-w-none select-none object-cover"
        draggable="false"
        style={{ transform: 'translate3d(calc(var(--px,0) * -14px), calc(var(--py,0) * -8px), 0)', willChange: 'transform' }}
      />
      {/* middle: lamp light and drifting dust, moving a little more than the room */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ transform: 'translate3d(calc(var(--px,0) * -26px), calc(var(--py,0) * -14px), 0)', willChange: 'transform' }}>
        <div
          className="mr-lamp absolute -left-[10%] -top-[15%] h-[75%] w-[60%] animate-[mr-lamp_6s_ease-in-out_infinite]"
          style={{ background: 'radial-gradient(ellipse at 40% 40%, rgba(255,214,140,0.32), rgba(255,190,100,0.10) 45%, transparent 70%)', mixBlendMode: 'screen' }}
        />
        <div
          className="mr-lamp absolute -right-[10%] top-[10%] h-[60%] w-[45%] animate-[mr-lamp_8s_ease-in-out_infinite]"
          style={{ background: 'radial-gradient(ellipse at 60% 40%, rgba(255,214,140,0.20), transparent 65%)', mixBlendMode: 'screen' }}
        />
        {MOTES.map((m, i) => (
          <span
            key={i}
            className="mr-mote absolute rounded-full"
            style={{
              left: `${m.x}%`,
              top: `${m.y}%`,
              width: m.s,
              height: m.s,
              background: '#ffe3a6',
              filter: 'blur(0.6px)',
              '--dx': `${m.dx}px`,
              animation: `mr-mote ${m.d}s linear ${m.t}s infinite`,
              opacity: 0,
            }}
          />
        ))}
      </div>
      {/* depth objects: hanging lamps (middle), the globe (near) */}
      {[
        { left: '6%', flip: false },
        { left: '74%', flip: true },
      ].map((l, i) => (
        <div
          key={i}
          className="pointer-events-none absolute"
          aria-hidden="true"
          style={{ left: l.left, top: '-6%', width: wide ? '20vw' : '38vw', transform: 'translate3d(calc(var(--px,0) * -34px), calc(var(--py,0) * -10px), 0)', willChange: 'transform' }}
        >
          <img src="/media/library/rooms/layers/lamp.webp" alt="" draggable="false" className="block h-auto w-full max-w-none select-none" style={{ transform: l.flip ? 'scaleX(-1)' : undefined }} />
          <span
            className="mr-lamp absolute left-[8%] top-[78%] h-[40%] w-[84%] animate-[mr-lamp_7s_ease-in-out_infinite]"
            style={{ background: 'radial-gradient(ellipse at 50% 20%, rgba(255,205,120,0.38), transparent 70%)', mixBlendMode: 'screen' }}
          />
        </div>
      ))}
      {/* The globe is the button: label on it, glows when hovered or focused, opens the Community Map page. */}
      <button
        type="button"
        onClick={() => navigate('/community-map')}
        aria-label="Open the Community Globe"
        className="group absolute z-[12] cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-none"
        style={{ right: '-4%', bottom: '-7%', width: wide ? '26vw' : '56vw', transform: 'translate3d(calc(var(--px,0) * -48px), calc(var(--py,0) * -16px), 0)', willChange: 'transform' }}
      >
        <img
          src="/media/library/rooms/layers/globe.webp"
          alt=""
          draggable="false"
          className="block h-auto w-full max-w-none select-none transition-[filter] duration-300 group-hover:[filter:drop-shadow(0_0_22px_rgba(240,178,76,0.85))_brightness(1.12)] group-focus-visible:[filter:drop-shadow(0_0_22px_rgba(240,178,76,0.85))_brightness(1.12)]"
        />
        <span
          className="pointer-events-none absolute left-[51%] top-[38%] flex w-[40%] -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-2xl bg-[#0c0b10]/70 px-2 py-1.5 text-center font-[family-name:var(--font-impact)] text-[clamp(0.85rem,3.4vw,1.3rem)] uppercase leading-tight tracking-[0.08em] text-[#f6e7c3] transition-colors duration-300 group-hover:bg-[#1a1208]/85 group-hover:text-[#f0b24c]"
          style={{ textShadow: '0 1px 8px #000' }}
        >
          <span>Community</span>
          <span>Globe</span>
        </span>
      </button>
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 40%, rgba(0,0,0,0.65) 100%)' }} />
      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">Map Room</h1>
      </div>
      <LibraryFilter
        className="absolute inset-x-0 top-[62px] z-[25]"
        value={flt}
        onChange={setFlt}
        items={items}
        debate
        label="Search the maps"
        count={`${shown.length} ${shown.length === 1 ? 'map' : 'maps'}`}
      />

      <div
        ref={rowEl}
        className="absolute inset-x-0 top-[150px] z-10 flex h-[calc(100%-230px)] items-center overflow-x-auto overflow-y-hidden px-4 md:justify-center [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ touchAction: 'pan-x' }}
      >
        <div className="flex gap-4 py-4" role="list" style={{ transform: 'translate3d(calc(var(--px,0) * 10px), calc(var(--py,0) * 6px), 0)', willChange: 'transform' }}>
          {!loaded && <p className="text-sm">Opening the map table</p>}
          {loaded && items.length === 0 && <p className="rounded bg-black/60 px-4 py-3 text-sm">No maps on the table yet.</p>}
          {loaded && items.length > 0 && shown.length === 0 && <p className="rounded bg-black/60 px-4 py-3 text-sm">No maps match.</p>}
          {shown.map((it, i) => (
            <div key={it.id} role="listitem" style={{ transform: `rotate(${((i % 5) - 2) * 0.9}deg) translateY(${(i % 3) * 5 - 5}px)` }}>
              <Sheet item={it} onOpen={onOpen} />
            </div>
          ))}
        </div>
      </div>

      <img
        src="/media/library/rooms/layers/tube.webp"
        alt=""
        draggable="false"
        className="pointer-events-none absolute z-[11] max-w-none select-none"
        aria-hidden="true"
        style={{ left: '-8%', bottom: '-9%', width: wide ? '34vw' : '78vw', transform: 'translate3d(calc(var(--px,0) * 72px), calc(var(--py,0) * 26px), 0)', willChange: 'transform' }}
      />
      {/* near: dark foreground edges that slide the most, so the table feels deep */}
      <div
        className="pointer-events-none absolute inset-x-[-6%] bottom-[-6%] z-[11] h-[22%]"
        aria-hidden="true"
        style={{ background: 'linear-gradient(to top, rgba(8,5,3,0.85), transparent)', transform: 'translate3d(calc(var(--px,0) * 40px), calc(var(--py,0) * 18px), 0)' }}
      />
      <Link
        to="/library"
        onClick={back}
        aria-label="Back to the atrium"
        className="absolute top-4 left-4 z-[20] inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-5 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        <span className="md:hidden">‹ Atrium</span>
        <span className="hidden md:inline">Back to the atrium</span>
      </Link>

      {open && (
        <ItemCard
          item={open}
          onClose={() => setOpen(null)}
          onRead={() => {
            setView(open)
            setOpen(null)
          }}
        />
      )}
      {view && <Viewer item={view} onClose={() => setView(null)} />}
    </main>
  )
}
