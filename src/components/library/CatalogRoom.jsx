import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { supabase } from '../../lib/supabase'
import { BAND, FORMAT, ITEM_SELECT, ItemCard, Viewer, needsCard } from './ReadingRoom'

/* The Card Catalog (Hero, 2026-12-18). The render of the cabinet sits in a 960x540 stage.
 * The painted labels are covered with blank plates that carry a letter. Tap a plate and the
 * drawer opens with its index cards. A search box filters every card in the catalog. */

const W = 960
const H = 540
const COLS = [168, 240, 311, 380, 447, 523, 591, 659, 726, 794]
const ROWS = [245, 291, 338, 385, 432]
const PLATES = ROWS.flatMap((y) => COLS.map((x) => ({ x, y })))
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

function sortKey(t) {
  return (t || '')
    .replace(/^(the|a|an)\s+/i, '')
    .trim()
    .toUpperCase()
}
function drawerOf(t) {
  const c = sortKey(t).charAt(0)
  return LETTERS.includes(c) ? c : null
}
const makersOf = (it) =>
  (it.library_item_creators || [])
    .map((c) => c.library_creators?.name)
    .filter(Boolean)
    .join(', ')

function Card({ item, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="block w-full rounded-[3px] border border-[#b79b62]/70 px-4 py-3 text-left text-[#2a1d0e] transition hover:-translate-y-0.5 hover:shadow-[0_6px_16px_rgba(0,0,0,0.45)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#e8c879]"
      style={{ background: 'linear-gradient(#f3e8cc, #e9dbb8)', boxShadow: '0 2px 5px rgba(0,0,0,0.4)' }}
    >
      <span className="block border-b border-[#b34a3a]/40 pb-1 font-serif text-[17px] font-semibold leading-snug">{item.title}</span>
      <span className="mt-1.5 block text-[13px]">
        {makersOf(item)}
        {makersOf(item) && item.year_label ? ', ' : ''}
        {item.year_label}
      </span>
      <span className="mt-0.5 block text-xs text-[#5b4527]">
        {FORMAT[item.format] || item.format}. {BAND[item.age_band]}.
      </span>
    </button>
  )
}

/* The room's small life, drawn over the photograph in its 960 x 540 space: each lamp
 * swells and settles on its own beat, dust drifts through the lamplight, and a moth
 * circles the globe. All of it is decoration and stands still for reduced motion. */
const MOTES = Array.from({ length: 18 }, (_, i) => ({
  x: 150 + ((i * 97) % 640),
  y: 70 + ((i * 53) % 190),
  d: 9 + ((i * 7) % 9),
  dl: -((i * 3.1) % 12),
  r: 0.9 + (i % 3) * 0.5,
}))

function CatalogLife() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <style>{`
        @keyframes cl-swell { 0%,100% { opacity: .15 } 45% { opacity: .95 } 70% { opacity: .55 } }
        @keyframes cl-dull { 0%,100% { opacity: .5 } 45% { opacity: 0 } 70% { opacity: .22 } }
        @keyframes cl-swell2 { 0%,100% { opacity: .3 } 50% { opacity: 1 } }
        @keyframes cl-dull2 { 0%,100% { opacity: .35 } 50% { opacity: 0 } }
        @keyframes cl-mote { 0% { transform: translate(0,0); opacity: 0 } 15% { opacity: .75 } 85% { opacity: .55 } 100% { transform: translate(14px,-34px); opacity: 0 } }
        @keyframes cl-orbit { to { offset-distance: 100% } }
        @keyframes cl-flap { 0%,100% { transform: scaleX(1) } 50% { transform: scaleX(.35) } }
        @media (prefers-reduced-motion: reduce) { .cl-a { animation: none !important } .cl-moth { display: none } }
      `}</style>
      {/* the brass lamp: a dark veil that lifts as the glow comes up */}
      <div
        className="cl-a absolute"
        style={{
          left: 281 - 70,
          top: 92 - 55,
          width: 140,
          height: 110,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(18,9,2,.9), rgba(18,9,2,0) 70%)',
          animation: 'cl-dull 7s ease-in-out infinite',
        }}
      />
      <div
        className="cl-a absolute"
        style={{
          left: 281 - 130,
          top: 92 - 90,
          width: 260,
          height: 220,
          borderRadius: '50%',
          mixBlendMode: 'screen',
          background: 'radial-gradient(ellipse, rgba(255,205,120,.7), rgba(255,160,60,.24) 45%, rgba(255,140,40,0) 72%)',
          animation: 'cl-swell 7s ease-in-out infinite',
        }}
      />
      <div
        className="cl-a absolute"
        style={{
          left: 281 - 240,
          top: 92 - 120,
          width: 480,
          height: 330,
          borderRadius: '50%',
          mixBlendMode: 'screen',
          background: 'radial-gradient(ellipse, rgba(255,170,80,.2), rgba(255,150,60,0) 68%)',
          animation: 'cl-swell 7s ease-in-out infinite',
        }}
      />
      {/* the globe lamp, on a different beat */}
      <div
        className="cl-a absolute"
        style={{
          left: 670 - 38,
          top: 133 - 34,
          width: 76,
          height: 68,
          borderRadius: '50%',
          background: 'radial-gradient(ellipse, rgba(30,18,6,.85), rgba(30,18,6,0) 72%)',
          animation: 'cl-dull2 4.6s ease-in-out infinite',
        }}
      />
      <div
        className="cl-a absolute"
        style={{
          left: 670 - 120,
          top: 133 - 100,
          width: 240,
          height: 210,
          borderRadius: '50%',
          mixBlendMode: 'screen',
          background: 'radial-gradient(ellipse, rgba(255,240,200,.65), rgba(255,200,120,.22) 45%, rgba(255,180,90,0) 72%)',
          animation: 'cl-swell2 4.6s ease-in-out infinite',
        }}
      />
      <div
        className="cl-a absolute"
        style={{
          left: 670 - 220,
          top: 133 - 120,
          width: 440,
          height: 320,
          borderRadius: '50%',
          mixBlendMode: 'screen',
          background: 'radial-gradient(ellipse, rgba(255,215,140,.16), rgba(255,200,120,0) 68%)',
          animation: 'cl-swell2 4.6s ease-in-out infinite',
        }}
      />
      {/* dust turning in the light */}
      {MOTES.map((m, i) => (
        <span
          key={i}
          className="cl-a absolute rounded-full"
          style={{
            left: m.x,
            top: m.y,
            width: m.r * 2,
            height: m.r * 2,
            background: 'rgba(255,225,165,.9)',
            boxShadow: '0 0 4px rgba(255,210,140,.8)',
            opacity: 0,
            animation: `cl-mote ${m.d}s linear ${m.dl}s infinite`,
          }}
        />
      ))}
      {/* a moth around the globe */}
      <div
        className="cl-moth cl-a absolute"
        style={{
          left: 0,
          top: 0,
          width: 12,
          height: 8,
          offsetPath: "path('M 640 112 C 650 78 712 78 724 112 C 734 146 690 172 662 160 C 626 146 622 98 664 86 C 700 78 730 104 716 134 C 704 160 660 158 640 112 Z')",
          offsetRotate: '0deg',
          animation: 'cl-orbit 16s linear infinite',
        }}
      >
        <svg width="12" height="8" viewBox="0 0 12 8" style={{ display: 'block', overflow: 'visible' }}>
          <g className="cl-a" style={{ transformOrigin: '6px 4px', animation: 'cl-flap .16s ease-in-out infinite' }}>
            <ellipse cx="3" cy="3.5" rx="3" ry="2.2" fill="#e8dcc0" opacity=".85" />
            <ellipse cx="9" cy="3.5" rx="3" ry="2.2" fill="#e8dcc0" opacity=".85" />
          </g>
          <rect x="5.4" y="1.5" width="1.2" height="5" rx=".6" fill="#6b5632" />
        </svg>
      </div>
    </div>
  )
}

export default function CatalogRoom() {
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const [items, setItems] = useState([])
  const [loaded, setLoaded] = useState(false)
  const [drawer, setDrawer] = useState(null)
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(null)
  const [view, setView] = useState(null)
  const [zoom, setZoom] = useState(1)
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight })
  const scroller = useRef(null)
  const phone = vp.w < 700

  useEffect(() => {
    const f = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', f)
    const m = document.querySelector('meta[name=viewport]')
    const prev = m?.getAttribute('content')
    m?.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no')
    const ov = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('resize', f)
      if (m && prev) m.setAttribute('content', prev)
      document.body.style.overflow = ov
    }
  }, [])

  useEffect(() => {
    let dead = false
    ;(async () => {
      const all = []
      for (let from = 0; from < 2000; from += 200) {
        const { data } = await supabase
          .from('library_items')
          .select(ITEM_SELECT)
          .eq('is_published', true)
          .order('title')
          .range(from, from + 199)
        const rows = data || []
        all.push(...rows)
        if (rows.length < 200) break
      }
      if (dead) return
      setItems(all.filter((r, i) => all.findIndex((x) => x.id === r.id) === i))
      setLoaded(true)
    })()
    return () => {
      dead = true
    }
  }, [])

  const byDrawer = useMemo(() => {
    const m = {}
    items.forEach((it) => {
      const d = drawerOf(it.title)
      if (d) (m[d] ||= []).push(it)
    })
    Object.values(m).forEach((a) => a.sort((x, y) => sortKey(x.title).localeCompare(sortKey(y.title))))
    return m
  }, [items])

  const term = q.trim().toLowerCase()
  const results = useMemo(() => {
    if (!term) return null
    return items.filter((it) => `${it.title} ${it.subtitle || ''} ${makersOf(it)} ${it.summary || ''} ${it.year_label || ''}`.toLowerCase().includes(term))
  }, [items, term])

  const s = (phone ? 1.4 : Math.max(vp.w / W, vp.h / H)) * zoom
  const zMin = phone ? 0.4 : 1
  const zMax = phone ? 2 : 1.8
  useEffect(() => {
    const el = scroller.current
    if (el) {
      el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2
      el.scrollTop = (el.scrollHeight - el.clientHeight) / 2
    }
  }, [phone, s])

  useEffect(() => {
    if (!drawer) return
    const k = (e) => e.key === 'Escape' && !open && !view && setDrawer(null)
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [drawer, open, view])

  const onOpen = (it) => (needsCard(it) ? setOpen(it) : setView(it))
  const back = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    fadeThrough(() => navigate('/library'))
  }

  const shown = results || (drawer ? byDrawer[drawer] || [] : null)
  const panelTitle = results ? `Search results` : drawer ? `Drawer ${drawer}` : ''
  const panelOpen = !!results || !!drawer

  return (
    <main className="fixed inset-0 overflow-hidden bg-[#0b0907] text-[#f1e6cf]">
      {phone && (
        <div
          className="absolute inset-0 overflow-y-auto overscroll-contain px-4 pb-28 pt-[136px]"
          style={{ backgroundImage: 'linear-gradient(rgba(11,9,7,0.82), rgba(11,9,7,0.92)), url(/media/library/rooms/catalog.webp)', backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
          {/* a tall cabinet: drawers stacked in two columns, scrolling up and down */}
          <ol
            className="mx-auto flex max-w-sm flex-col gap-2.5 rounded-md border-2 border-[#1c1108] bg-[#120c07] p-2.5"
            style={{ boxShadow: '0 10px 40px rgba(0,0,0,0.7), inset 0 0 0 1px rgba(232,200,121,0.14)' }}
          >
            {LETTERS.map((L) => {
              const n = (byDrawer[L] || []).length
              return (
                <li key={L}>
                  <button
                    type="button"
                    onClick={() => setDrawer(L)}
                    aria-label={`Drawer ${L}, ${n} ${n === 1 ? 'card' : 'cards'}`}
                    className="relative block w-full overflow-hidden rounded-[3px] text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffe9a8] active:brightness-110"
                    style={{
                      aspectRatio: '2249 / 843',
                      backgroundImage: 'url(/media/library/rooms/layers/drawer-front.webp)',
                      backgroundSize: '100% 100%',
                      boxShadow: '0 3px 8px rgba(0,0,0,0.6)',
                      opacity: n === 0 ? 0.7 : 1,
                    }}
                  >
                    <span
                      className="absolute flex items-center justify-center font-serif font-bold text-[#3a2812]"
                      style={{ left: '40.5%', width: '19%', top: '28.5%', height: '13.5%', fontSize: 15, lineHeight: 1 }}
                    >
                      {L}
                    </span>
                    <span className="absolute bottom-[9%] right-[7%] text-[11px] text-[#f1e6cf]/85" style={{ textShadow: '0 1px 3px #000, 0 0 6px #000' }}>
                      {n} {n === 1 ? 'card' : 'cards'}
                    </span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>
      )}
      {!phone && (
        <div ref={scroller} className="absolute inset-0 overflow-auto" style={{ touchAction: 'pan-x pan-y' }}>
          <div className="relative" style={{ width: W * s, height: Math.max(H * s, vp.h), minWidth: '100%' }}>
            <div className="absolute left-0 top-1/2 -translate-y-1/2" style={{ width: W * s, height: H * s }}>
              <img
                src={phone ? '/media/library/rooms/catalog.webp' : '/media/library/rooms/catalog-l.webp'}
                alt="A wooden card catalog cabinet with fifty small drawers, a brass lamp and a glowing globe lamp."
                draggable="false"
                className="absolute inset-0 h-full w-full select-none"
                style={
                  phone ? { WebkitMaskImage: 'linear-gradient(transparent, #000 10%, #000 90%, transparent)', maskImage: 'linear-gradient(transparent, #000 10%, #000 90%, transparent)' } : undefined
                }
              />
              <div className="absolute inset-0" style={{ transform: `scale(${s})`, transformOrigin: '0 0', width: W, height: H }}>
                <CatalogLife />
                {PLATES.map((p, i) => {
                  const L = LETTERS[i]
                  const n = L ? (byDrawer[L] || []).length : 0
                  return (
                    <button
                      key={i}
                      type="button"
                      disabled={!L}
                      aria-label={L ? `Drawer ${L}, ${n} ${n === 1 ? 'card' : 'cards'}` : 'Empty drawer'}
                      onClick={() => L && setDrawer(L)}
                      className="group absolute flex items-center justify-center rounded-[2px] border border-[#8a6d35] font-serif text-[15px] font-bold text-[#3a2812] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#ffe9a8] enabled:hover:brightness-110 enabled:hover:shadow-[0_0_10px_2px_rgba(255,226,150,0.55)]"
                      style={{ left: p.x - 22, top: p.y - 11, width: 44, height: 22, background: 'linear-gradient(#e9dcb9, #d3c293)', color: L && n === 0 ? '#6b5632' : undefined }}
                    >
                      {L || ''}
                      {n > 0 && <span className="absolute -right-0.5 -top-0.5 h-1.5 w-1.5 rounded-full bg-[#b34a3a]" aria-hidden="true" />}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="pointer-events-none absolute inset-x-0 top-4 z-[25] flex flex-col items-center gap-3 px-4" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">Card Catalog</h1>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search the catalog"
          aria-label="Search the catalog"
          className="pointer-events-auto min-h-[44px] w-full max-w-sm rounded-full border border-[#c9a24b]/60 bg-[#0c0b10]/85 px-5 text-base text-[#f1e6cf] placeholder:text-[#bfae88] backdrop-blur focus:outline focus:outline-2 focus:outline-[#e8c879]"
        />
      </div>

      <div className={`absolute bottom-5 right-4 z-10 gap-2 ${phone ? 'hidden' : 'flex'}`}>
        <button
          type="button"
          aria-label="Zoom out"
          disabled={zoom <= zMin}
          onClick={() => setZoom((z) => Math.max(zMin, +(z - 0.3).toFixed(2)))}
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 text-xl backdrop-blur hover:bg-[#0c0b10] disabled:opacity-30"
        >
          −
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          disabled={zoom >= zMax}
          onClick={() => setZoom((z) => Math.min(zMax, +(z + 0.3).toFixed(2)))}
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 text-xl backdrop-blur hover:bg-[#0c0b10] disabled:opacity-30"
        >
          +
        </button>
      </div>

      <Link
        to="/library"
        onClick={back}
        aria-label="Back to the atrium"
        className="absolute top-4 left-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-4 md:px-5 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        <span className="md:hidden">‹ Atrium</span>
        <span className="hidden md:inline">Back to the atrium</span>
      </Link>

      {panelOpen && (
        <div
          className="absolute inset-0 z-20 flex items-end justify-center bg-black/60 p-3 pt-[132px] md:items-center md:pt-3"
          onClick={() => {
            setDrawer(null)
            setQ('')
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label={panelTitle}
            onClick={(e) => e.stopPropagation()}
            className="cat-drawer flex max-h-full w-full max-w-lg flex-col overflow-hidden rounded-md border border-[#c9a24b]/60"
            style={{ background: 'linear-gradient(#5a3b21, #3b2514)', boxShadow: '0 14px 60px rgba(0,0,0,0.75)' }}
          >
            <header className="flex items-center justify-between gap-3 border-b border-black/40 px-4 py-3">
              <div>
                <h2 className="font-[family-name:var(--font-impact)] text-xl uppercase tracking-[0.05em]">{panelTitle}</h2>
                <p className="text-xs text-[#e3d3ad]">
                  {shown.length} {shown.length === 1 ? 'card' : 'cards'}
                </p>
              </div>
              <button
                type="button"
                autoFocus={!results}
                onClick={() => {
                  setDrawer(null)
                  setQ('')
                }}
                className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 px-5 text-sm hover:bg-white/5"
              >
                Close the drawer
              </button>
            </header>
            <div className="min-h-[120px] flex-1 space-y-3 overflow-y-auto p-4" style={{ background: 'linear-gradient(#21160d, #160e08)' }}>
              {!loaded && <p className="text-sm text-[#e3d3ad]">Opening the drawer</p>}
              {loaded && shown.length === 0 && <p className="text-sm text-[#e3d3ad]">{results ? 'No cards match.' : 'This drawer is empty.'}</p>}
              {shown.map((it) => (
                <Card key={it.id} item={it} onOpen={onOpen} />
              ))}
            </div>
          </section>
        </div>
      )}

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
