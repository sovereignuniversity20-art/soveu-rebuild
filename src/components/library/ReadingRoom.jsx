import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { supabase } from '../../lib/supabase'
import { rng } from '../museum/museumArt'

/* The Reading Room (Hero, 2026-12-18). One render cut into three depth planes: the shelf wall
 * and windows (back), the ladder, lamp shades and chair (middle), and the desk, open book and
 * lamp stems (front). Lamp glow, dust and window sheen ride with their planes.
 * Books on the shelves that are in the Library glow softly; tap one to open its card.
 * Every item is linked out to the place that holds it. Nothing here hosts a file.
 * Same fixed 1600 by 896 stage as the atrium. */

const W = 1600
const H = 896
const DIR = '/media/library/reading/'
const PLANES = [
  { key: 'base', f: 0.1 },
  { key: 'mid', f: 0.5 },
  { key: 'near', f: 1.1 },
]
/* Where lit spines sit on the shelf wall (stage coordinates, back plane). */
const SLOTS = [
  { x: 654, y: 640 },
  { x: 836, y: 650 },
  { x: 1003, y: 650 },
  { x: 1090, y: 650 },
]
/* Lamp glows, each in its own plane. */
const LAMPS = [
  { p: 'mid', x: 380, y: 646, r: 110, d: 3.1, o: 0.2 },
  { p: 'mid', x: 1318, y: 646, r: 110, d: 2.6, o: 1.4 },
  { p: 'mid', x: 1560, y: 640, r: 80, d: 3.7, o: 2.1 },
  { p: 'near', x: 70, y: 640, r: 90, d: 3.3, o: 0.9 },
  { p: 'near', x: 620, y: 640, r: 90, d: 2.9, o: 1.9 },
]
const FORMAT = {
  book: 'Book',
  article: 'Article',
  report: 'Report',
  primary_source: 'Primary source',
  map: 'Map',
  audio: 'Audio',
  image: 'Image',
  video: 'Video',
  dataset: 'Dataset',
  glossary: 'Glossary',
}
const BAND = { E: 'Rated E', T: 'Rated T', A: 'Rated A' }
const RIGHTS = {
  public_domain: 'Public domain. Free to read and share.',
  cc0: 'Free to use, no rights reserved (CC0).',
  cc_by: 'Shared under a Creative Commons license (CC BY).',
  own_work: 'Made by SoveU.',
  permission_on_file: 'Shared with the maker’s written permission.',
  linked_only: 'Held by its owner. We link to it.',
}

function ItemCard({ item, onClose }) {
  const closeRef = useRef(null)
  useEffect(() => {
    closeRef.current?.focus()
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  const makers = (item.library_item_creators || []).map((c) => c.library_creators).filter(Boolean)
  return (
    <div className="absolute inset-0 z-30 flex items-end justify-center bg-black/55 p-3 md:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[82vh] w-full max-w-md overflow-y-auto rounded-md border border-[#c9a24b]/60 p-5 text-[#f1e6cf]"
        style={{ background: 'linear-gradient(#1d1610, #120d09)', boxShadow: '0 12px 60px rgba(0,0,0,0.7), 0 0 40px rgba(232,200,121,0.15)' }}
      >
        <h2 className="font-[family-name:var(--font-impact)] text-xl uppercase leading-tight tracking-[0.03em]">{item.title}</h2>
        {item.subtitle && <p className="mt-1 font-serif text-sm italic text-[#efe3c9]">{item.subtitle}</p>}
        <p className="mt-3 text-sm">
          {makers.map((m) => `${m.name}${m.life_dates ? ` (${m.life_dates})` : ''}`).join(', ')}
          {makers.length > 0 && item.year_label ? ', ' : ''}
          {item.year_label}
        </p>
        <p className="mt-2 text-xs text-[#d9c9a4]">
          {FORMAT[item.format] || item.format}. {BAND[item.age_band]}.
        </p>
        {item.summary && <p className="mt-3 font-serif text-[15px] leading-relaxed">{item.summary}</p>}
        <p className="mt-3 text-sm text-[#efe3c9]">{RIGHTS[item.rights_status]}</p>
        {item.rights_note && <p className="mt-1 text-xs text-[#d9c9a4]">{item.rights_note}</p>}
        {item.source_name && <p className="mt-1 text-xs text-[#d9c9a4]">Held by {item.source_name}.</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          <a
            href={item.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center rounded-full bg-[#c9a24b] px-5 text-sm font-semibold text-[#1a1208] hover:bg-[#e0b95e]"
          >
            Open at the source
          </a>
          <button ref={closeRef} type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 px-5 text-sm hover:bg-white/5">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

export default function ReadingRoom() {
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const [phone, setPhone] = useState(() => window.innerWidth < 700)
  const [dim, setDim] = useState({ k: 1, vw: 1440, vh: 900 })
  const [items, setItems] = useState([])
  const [open, setOpen] = useState(null)
  const root = useRef(null)
  const nodes = useRef({ base: [], mid: [], near: [] })
  const reg = (key) => (el) => {
    if (el && !nodes.current[key].includes(el)) nodes.current[key].push(el)
  }

  useEffect(() => {
    const f = () => setPhone(window.innerWidth < 700)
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
    let live = true
    supabase
      .from('library_items')
      .select('id,slug,title,subtitle,summary,year_label,format,age_band,rights_status,rights_note,source_name,source_url,library_item_creators(library_creators(name,life_dates))')
      .eq('is_published', true)
      .order('title')
      .limit(SLOTS.length)
      .then(({ data }) => live && setItems(data || []))
    return () => {
      live = false
    }
  }, [])

  useEffect(() => {
    const el = root.current
    if (!el) return
    const measure = () => setDim({ k: Math.max(el.clientWidth / W, el.clientHeight / H) * 1.05, vw: el.clientWidth, vh: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const apply = (u, v, s) => {
      for (const p of PLANES) {
        const t = `translate3d(${(-u * 18 * p.f).toFixed(2)}px, ${(-v * 9 * p.f).toFixed(2)}px, 0) scale(${(1 + (0.002 + 0.012 * p.f) * s).toFixed(4)})`
        for (const n of nodes.current[p.key]) n.style.transform = t
      }
    }
    if (reduced) return apply(0, 0, 0)
    const cur = { u: 0, v: 0 }
    const tgt = { u: 0, v: 0 }
    const onMove = (e) => {
      tgt.u = (e.clientX / window.innerWidth - 0.5) * 2
      tgt.v = (e.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove)
    const t0 = performance.now()
    let raf = 0
    const tick = (now) => {
      cur.u += (tgt.u - cur.u) * 0.06
      cur.v += (tgt.v - cur.v) * 0.06
      const t = (now - t0) / 1000
      apply(cur.u + 0.18 * Math.sin(t / 6.3), cur.v + 0.1 * Math.sin(t / 8.1), (1 - Math.cos((t * 2 * Math.PI) / 36)) / 2)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [])

  const motes = useMemo(() => {
    const r = rng(41)
    return Array.from({ length: 26 }, () => ({ x: 100 + r() * 1400, y: 300 + r() * 420, s: 1.6 + r() * 2.4, d: 16 + r() * 18, t: r() * 20, dx: (r() - 0.5) * 50 }))
  }, [])

  const { k, vw, vh } = dim
  const stageStyle = { width: W, height: H, transform: `translate(${(vw - W * k) / 2}px, ${(vh - H * k) / 2}px) scale(${k})`, transformOrigin: '0 0' }
  const planeStyle = { transformOrigin: '50% 62%', willChange: 'transform' }
  const imgStyle = phone ? { ...planeStyle, left: 450, top: 0, width: 700, height: H } : { ...planeStyle, width: W, height: H }
  const src = (n) => `${DIR}${n}${phone ? '-p' : ''}.webp`
  const back = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    fadeThrough(() => navigate('/library'))
  }

  return (
    <main className="library-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label="Reading Room">
      <style>{`
        @keyframes rr-lamp { 0%,100% { opacity: .78; transform: translate(-50%,-50%) scale(.97) } 20% { opacity: 1; transform: translate(-50%,-50%) scale(1.04) } 45% { opacity: .85; transform: translate(-50%,-50%) scale(.99) } 70% { opacity: .97; transform: translate(-50%,-50%) scale(1.03) } }
        @keyframes rr-mote { 0% { transform: translate(0,0); opacity: 0 } 15% { opacity: .8 } 85% { opacity: .6 } 100% { transform: translate(var(--dx), -80px); opacity: 0 } }
        @keyframes rr-spine { 0%,100% { opacity: .55 } 50% { opacity: 1 } }
        .rr-spine:focus-visible { outline: 2px solid #e9bd6a; outline-offset: 3px }
        @media (prefers-reduced-motion: reduce) { .rr-anim { animation: none !important } }
      `}</style>

      <div ref={root} className="absolute inset-0 overflow-hidden">
        <div className="absolute left-0 top-0" style={stageStyle}>
          {PLANES.map((p) => (
            <div key={p.key} className="absolute inset-0">
              <img ref={reg(p.key)} src={src(p.key)} alt="" width={W} height={H} draggable="false" className={`absolute select-none ${phone ? '' : 'inset-0'}`} style={imgStyle} />
              <div ref={reg(p.key)} className="pointer-events-none absolute inset-0" style={{ ...planeStyle, mixBlendMode: 'screen' }} aria-hidden="true">
                {LAMPS.filter((l) => l.p === p.key).map((l, i) => (
                  <span
                    key={i}
                    className="rr-anim absolute rounded-full"
                    style={{
                      left: l.x,
                      top: l.y,
                      width: l.r * 2.4,
                      height: l.r * 2.4,
                      transform: 'translate(-50%,-50%)',
                      background: 'radial-gradient(circle, rgba(255,196,110,0.5) 0%, rgba(255,160,70,0.18) 38%, transparent 70%)',
                      animation: `rr-lamp ${l.d}s ease-in-out ${-l.o}s infinite`,
                    }}
                  />
                ))}
                {p.key === 'base' && (
                  <>
                    {/* sheen on the two arched windows */}
                    {[290, 1230].map((x, i) => (
                      <div
                        key={x}
                        className="rr-anim absolute"
                        style={{
                          left: x,
                          top: 240,
                          width: 140,
                          height: 470,
                          borderRadius: '70px 70px 0 0',
                          background: 'linear-gradient(115deg, transparent 30%, rgba(170,200,255,0.16) 50%, transparent 70%)',
                          animation: `rr-spine ${9 + i * 3}s ease-in-out infinite`,
                        }}
                      />
                    ))}
                  </>
                )}
                {p.key === 'mid' &&
                  motes.map((m, i) => (
                    <span
                      key={i}
                      className="rr-anim absolute rounded-full"
                      style={{
                        left: m.x,
                        top: m.y,
                        width: m.s,
                        height: m.s,
                        background: '#ffe9bf',
                        boxShadow: '0 0 6px rgba(255,220,150,0.8)',
                        '--dx': `${m.dx}px`,
                        opacity: 0,
                        animation: `rr-mote ${m.d}s linear ${-m.t}s infinite`,
                      }}
                    />
                  ))}
              </div>
            </div>
          ))}

          {/* lit spines: tap targets that ride with the shelf wall */}
          <div ref={reg('base')} className="absolute inset-0" style={planeStyle}>
            {items.map((it, i) => {
              const s = SLOTS[i]
              return (
                <button
                  key={it.id}
                  type="button"
                  className="rr-spine absolute"
                  aria-label={`Open ${it.title}`}
                  onClick={() => setOpen(it)}
                  style={{ left: s.x - 28, top: s.y - 50, width: 56, height: 100, background: 'transparent', cursor: 'pointer', touchAction: 'manipulation' }}
                >
                  <span
                    className="rr-anim absolute left-1/2 top-1/2 block -translate-x-1/2 -translate-y-1/2 rounded-[3px]"
                    style={{
                      width: 24,
                      height: 78,
                      background: 'linear-gradient(rgba(255,226,160,0.62), rgba(255,176,80,0.4))',
                      border: '1px solid rgba(255,230,170,0.85)',
                      boxShadow: '0 0 22px 7px rgba(255,190,100,0.75)',
                      animation: `rr-spine ${3 + i * 0.7}s ease-in-out ${-i}s infinite`,
                    }}
                  />
                </button>
              )
            })}
          </div>

          <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 58%, transparent 50%, rgba(0,0,0,0.6) 100%)' }} />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">Reading Room</h1>
      </div>

      <Link
        to="/library"
        onClick={back}
        className="absolute bottom-5 left-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-5 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        Back to the atrium
      </Link>

      {open && <ItemCard item={open} onClose={() => setOpen(null)} />}
    </main>
  )
}
