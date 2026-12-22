import { useEffect, useMemo, useRef, useState } from 'react'
import LibraryFilter, { EMPTY_FILTER, applyFilter, isFiltering } from './LibraryFilter'
import { Link, useNavigate } from 'react-router-dom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { supabase } from '../../lib/supabase'
import { rng } from '../museum/museumArt'
import AlmanacBook from '../museum/AlmanacBook'
import MapViewer from './MapViewer'
import TextReader from './TextReader'

/* The Reading Room (Hero, 2026-12-18). One render cut into three depth planes: the shelf wall
 * and windows (back), the ladder, lamp shades and chair (middle), and the desk, open book and
 * lamp stems (front). Lamp glow, dust and window sheen ride with their planes.
 * Books on the shelves that are in the Library glow softly; tap one to open its card.
 * Every item is linked out to the place that holds it. Nothing here hosts a file.
 * Same fixed 1600 by 896 stage as the atrium. */

const W = 1600
const H = 896
const DIR = '/media/library/reading/'
const SPINES = [
  { f: 's01.webp', ar: 0.198, lum: 186 },
  { f: 's02.webp', ar: 0.177, lum: 159 },
  { f: 's03.webp', ar: 0.215, lum: 80 },
  { f: 's04.webp', ar: 0.198, lum: 56 },
  { f: 's05.webp', ar: 0.197, lum: 74 },
  { f: 's06.webp', ar: 0.227, lum: 95 },
  { f: 's07.webp', ar: 0.208, lum: 62 },
  { f: 's08.webp', ar: 0.177, lum: 121 },
  { f: 's09.webp', ar: 0.182, lum: 90 },
  { f: 's10.webp', ar: 0.171, lum: 64 },
  { f: 's11.webp', ar: 0.206, lum: 46 },
  { f: 's12.webp', ar: 0.203, lum: 59 },
]
const PAGE = 24
export const ITEM_SELECT =
  'id,slug,title,subtitle,summary,year_label,era,place,tags,format,age_band,rights_status,rights_note,source_name,source_url,hosting_mode,hosted_path,context_note,library_item_creators(library_creators(name,life_dates))'
/* Shelf geometry, in design units (the shelf is drawn 900 wide). */
const SH = { w: 900, head: 224, bay: 308, floor: 22, inL: 41, inR: 878, pad: 16, gap: 3 }
const PLANES = [
  { key: 'base', f: 0.1 },
  { key: 'mid', f: 0.5 },
  { key: 'near', f: 1.1 },
]
/* Lamp glows, each in its own plane. */
const LAMPS = [
  { p: 'mid', x: 380, y: 646, r: 110, d: 3.1, o: 0.2 },
  { p: 'mid', x: 1318, y: 646, r: 110, d: 2.6, o: 1.4 },
  { p: 'mid', x: 1560, y: 640, r: 80, d: 3.7, o: 2.1 },
  { p: 'near', x: 70, y: 640, r: 90, d: 3.3, o: 0.9 },
  { p: 'near', x: 620, y: 640, r: 90, d: 2.9, o: 1.9 },
]
export const FORMAT = {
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
const PAGE_RATIO = { 'star-gate-overview': '0.773' }
export const needsCard = (it) => !(it.hosting_mode === 'hosted' && it.hosted_path) || !!it.context_note
export const BAND = { E: 'Rated E', T: 'Rated T', A: 'Rated A' }
const RIGHTS = {
  public_domain: 'Public domain. Free to read and share.',
  cc0: 'Free to use, no rights reserved (CC0).',
  cc_by: 'Shared under a Creative Commons license (CC BY).',
  own_work: 'Made by SoveU.',
  permission_on_file: 'Shared with the maker’s written permission.',
  linked_only: 'Held by its owner. We link to it.',
}

function hash(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619)
  h ^= h >>> 16
  h = Math.imul(h, 2246822507)
  h ^= h >>> 13
  h = Math.imul(h, 3266489909)
  h ^= h >>> 16
  return (h >>> 0) / 4294967296
}
function shortTitle(t) {
  const cut = t.split(/[:;]/)[0].trim()
  if (cut.length <= 34) return cut
  const w = cut.slice(0, 34).replace(/\s+\S*$/, '')
  return `${w}…`
}
/* Pack books left to right into rows. Each book picks a spine, a height and a width from its slug, so it looks the same every visit. */
function layoutShelf(items) {
  const rows = [[]]
  let x = SH.inL + SH.pad
  const right = SH.inR - SH.pad
  for (const item of items) {
    const r = hash(item.slug)
    const sp = SPINES[Math.floor(hash(item.slug + 'v') * SPINES.length)]
    const h = 212 + Math.round(r * 52)
    const w = Math.round(h * sp.ar * (0.8 + hash(item.slug + 'w') * 0.55))
    if (x + w > right && rows[rows.length - 1].length) {
      rows.push([])
      x = SH.inL + SH.pad
    }
    rows[rows.length - 1].push({ item, sp, x, w, h })
    x += w + SH.gap
  }
  const last = rows.length
  while (rows.length < Math.max(4, last + 1)) rows.push([])
  return rows
}

function Spine({ b, u, onOpen }) {
  const { item, sp, x, w, h } = b
  const title = shortTitle(item.title)
  const dark = sp.lum > 110
  const fs = Math.max(8, Math.min(w * 0.4, (h * 0.74) / (title.length * 0.56)))
  return (
    <button
      type="button"
      role="listitem"
      aria-label={`Open ${item.title}`}
      onClick={onOpen}
      className="rr-book absolute"
      style={{ left: x * u, bottom: SH.floor * u, width: w * u, height: h * u, padding: 0, background: 'transparent', cursor: 'pointer', touchAction: 'manipulation' }}
    >
      <img src={`/media/library/spines/${sp.f}`} alt="" draggable="false" loading="lazy" className="absolute inset-0 h-full w-full select-none" />
      <span className="absolute inset-0" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,0.38), transparent 22%, transparent 78%, rgba(0,0,0,0.5))' }} />
      <span
        className="absolute inset-0 flex items-center justify-center"
        style={{
          writingMode: 'vertical-rl',
          fontFamily: 'var(--font-impact), serif',
          fontSize: fs * u,
          letterSpacing: '0.04em',
          lineHeight: 1,
          whiteSpace: 'nowrap',
          textTransform: 'uppercase',
          color: dark ? '#35250f' : '#f0d791',
          textShadow: dark ? '0 0 2px rgba(255,245,220,0.5)' : '0 1px 2px rgba(0,0,0,0.9)',
        }}
      >
        {title}
      </span>
    </button>
  )
}

/* hosted_path says which viewer opens the item:
 *   site:almanac            the Banneker almanac page turner
 *   site:pages/<folder>/<n> the page turner over n page images in /media/library/books/<folder>/
 *   site:text/<file>        the text reader over /media/library/books/<file>.json
 *   site:image/<name>[+<overlay>]  the map viewer over /media/library/maps/<name>.webp (overlay = our own line-up image) */
export function Viewer({ item, onClose }) {
  const [kind, a, b] = (item.hosted_path || '').replace('site:', '').split('/')
  const maker = (item.library_item_creators || [])
    .map((c) => c.library_creators?.name)
    .filter(Boolean)
    .join(', ')
  const credit = item.rights_status === 'own_work' ? 'Made by Sovereign University.' : `${RIGHTS[item.rights_status] || ''} ${item.source_name ? `From ${item.source_name}.` : ''}`.trim()
  if (kind === 'image') {
    const [name, overlay] = (a || '').split('+')
    return (
      <MapViewer
        item={item}
        name={name}
        overlay={overlay}
        credit={credit}
        onClose={onClose}
        meta={{
          makers: (item.library_item_creators || [])
            .map((c) => c.library_creators)
            .filter(Boolean)
            .map((m) => `${m.name}${m.life_dates ? ` (${m.life_dates})` : ''}`)
            .join(', '),
          kindLine: `${FORMAT[item.format] || item.format}. ${BAND[item.age_band]}.`,
          rights: RIGHTS[item.rights_status] || '',
        }}
      />
    )
  }
  if (kind === 'almanac') return <AlmanacBook which="almanac" onClose={onClose} closeLabel="Back to the shelf" />
  if (kind === 'text')
    return (
      <TextReader
        src={`/media/library/books/${a}.json`}
        title={item.title}
        author={maker}
        credit={credit}
        href={item.source_url}
        link={item.source_name ? `Find it at ${item.source_name}` : ''}
        onClose={onClose}
      />
    )
  if (kind === 'pages') {
    const n = Number(b) || 1
    const book = {
      title: item.title,
      pages: Array.from({ length: n }, (_, i) => ({ src: `/media/library/books/${a}/p${String(i + 1).padStart(3, '0')}.webp`, alt: `Page ${i + 1} of ${item.title}.` })),
      ratio: PAGE_RATIO[a] || '0.667',
      label: `${item.title}. Turn the pages.`,
      credit,
      firstLabel: 'Cover',
    }
    return <AlmanacBook book={book} onClose={onClose} closeLabel="Back to the shelf" />
  }
  return null
}

export function ItemCard({ item, onClose, onRead }) {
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
        {item.context_note && <p className="mt-3 rounded border border-[#c9a24b]/40 bg-white/5 p-3 text-sm leading-relaxed text-[#efe3c9]">{item.context_note}</p>}
        <p className="mt-3 text-sm text-[#efe3c9]">{RIGHTS[item.rights_status]}</p>
        {item.rights_note && <p className="mt-1 text-xs text-[#d9c9a4]">{item.rights_note}</p>}
        {item.source_name && <p className="mt-1 text-xs text-[#d9c9a4]">Held by {item.source_name}.</p>}
        <div className="mt-5 flex flex-wrap gap-3">
          {onRead && item.hosting_mode === 'hosted' && item.hosted_path && (
            <button type="button" onClick={onRead} className="inline-flex min-h-[44px] items-center rounded-full bg-[#c9a24b] px-5 text-sm font-semibold text-[#1a1208] hover:bg-[#e0b95e]">
              Read it here
            </button>
          )}
          {item.source_url && (
            <a
              href={item.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center rounded-full bg-[#c9a24b] px-5 text-sm font-semibold text-[#1a1208] hover:bg-[#e0b95e]"
            >
              Open at the source
            </a>
          )}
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
  const [view, setView] = useState(null)
  const [zoom, setZoom] = useState(() => (window.innerWidth < 700 ? 1.45 : 1.15))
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

  const [more, setMore] = useState(true)
  const [flt, setFlt] = useState(EMPTY_FILTER)
  const busy = useRef(false)
  const loadPage = async (from) => {
    if (busy.current) return
    busy.current = true
    const { data } = await supabase
      .from('library_items')
      .select(ITEM_SELECT)
      .eq('is_published', true)
      .neq('format', 'map')
      .order('title')
      .range(from, from + PAGE - 1)
    busy.current = false
    const rows = data || []
    setItems((cur) => {
      const base = from === 0 ? [] : cur
      return [...base, ...rows.filter((r, i) => !base.some((c) => c.id === r.id) && rows.findIndex((x) => x.id === r.id) === i)]
    })
    setMore(rows.length === PAGE)
  }
  useEffect(() => {
    loadPage(0)
  }, [])
  // The shelf loads in pages. While a search or filter is on, keep loading so it covers every book.
  const filtering = isFiltering(flt)
  useEffect(() => {
    if (filtering && more && !busy.current && items.length > 0) loadPage(items.length)
  }, [filtering, more, items.length])

  /* The shelf is drawn 900 wide and scaled to the screen. */
  const viewW = () => Math.min(900, window.innerWidth - 20)
  const [vis, setVis] = useState(viewW)
  useEffect(() => {
    const f = () => setVis(viewW())
    window.addEventListener('resize', f)
    return () => window.removeEventListener('resize', f)
  }, [])
  const panelW = vis * zoom
  const u = panelW / SH.w
  const shownItems = useMemo(() => applyFilter(items, flt), [items, flt])
  const rows = useMemo(() => layoutShelf(shownItems), [shownItems])
  const onShelfScroll = (e) => {
    const el = e.currentTarget
    if (more && el.scrollTop + el.clientHeight > el.scrollHeight - 400) loadPage(items.length)
  }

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
        .rr-book { transition: transform .18s ease } .rr-book:hover, .rr-book:focus-visible { transform: translateY(-7px) } .rr-book:focus-visible { outline: 2px solid #e9bd6a; outline-offset: 2px } .rr-spine:focus-visible { outline: 2px solid #e9bd6a; outline-offset: 3px }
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

          <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 58%, transparent 50%, rgba(0,0,0,0.6) 100%)' }} />
        </div>
      </div>

      {/* the shelf in the foreground: scrolls up and down, rows load as books are added */}
      <div className="absolute inset-0 z-[5] bg-black/45" aria-hidden="true" />
      <div
        className="absolute bottom-[72px] left-1/2 top-[132px] z-10 -translate-x-1/2 overflow-auto overscroll-contain"
        style={{ width: vis, touchAction: 'pan-x pan-y', boxShadow: '0 0 70px rgba(0,0,0,0.8)', scrollbarWidth: 'thin' }}
        onScroll={onShelfScroll}
      >
        <div role="list" aria-label="Books in the Reading Room" style={{ width: panelW }}>
          {/* the crown of the shelf, so its top reads as an edge */}
          <div aria-hidden="true" style={{ height: 14 * u, background: 'linear-gradient(#3a2412, #5a3a1f 55%, #24160b)', borderBottom: '2px solid rgba(201,162,75,0.45)' }} />
          <div className="relative w-full overflow-hidden" style={{ height: SH.head * u }}>
            <img src="/media/library/shelf/head.webp" alt="" draggable="false" className="absolute bottom-0 left-0 block w-full select-none" style={{ height: SH.head * u }} />
          </div>
          {rows.map((row, ri) => (
            <div key={ri} className="relative w-full" style={{ height: SH.bay * u, backgroundImage: 'url(/media/library/shelf/bay.webp)', backgroundSize: '100% 100%' }}>
              {row.map((b) => (
                <Spine key={b.item.id} b={b} u={u} onOpen={() => (needsCard(b.item) ? setOpen(b.item) : setView(b.item))} />
              ))}
            </div>
          ))}
          {filtering && !more && shownItems.length === 0 && <p className="px-6 py-10 text-center text-sm text-[#e3d3ad]">No books match.</p>}
          {more && <div className="py-3 text-center text-xs text-[#d9c9a4]">Loading more books</div>}
        </div>
      </div>

      <div className="absolute bottom-5 right-4 z-10 flex gap-2">
        <button
          type="button"
          aria-label="Zoom out"
          disabled={zoom <= 1}
          onClick={() => setZoom((z) => Math.max(1, +(z - 0.3).toFixed(2)))}
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 text-xl backdrop-blur hover:bg-[#0c0b10] disabled:opacity-30"
        >
          −
        </button>
        <button
          type="button"
          aria-label="Zoom in"
          disabled={zoom >= 2.2}
          onClick={() => setZoom((z) => Math.min(2.2, +(z + 0.3).toFixed(2)))}
          className="inline-flex h-[44px] w-[44px] items-center justify-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 text-xl backdrop-blur hover:bg-[#0c0b10] disabled:opacity-30"
        >
          +
        </button>
      </div>

      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">Reading Room</h1>
      </div>
      <LibraryFilter
        className="absolute inset-x-0 top-[62px] z-[25]"
        value={flt}
        onChange={setFlt}
        items={items}
        formats
        label="Search the shelf"
        count={`${shownItems.length} ${shownItems.length === 1 ? 'book' : 'books'}${more ? ' so far' : ''}`}
      />

      <Link
        to="/library"
        onClick={back}
        aria-label="Back to the atrium"
        className="absolute top-4 left-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-4 md:px-5 text-sm backdrop-blur hover:bg-[#0c0b10]"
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
