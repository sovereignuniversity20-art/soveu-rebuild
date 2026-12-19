import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { supabase } from '../../lib/supabase'
import { BAND, FORMAT, ITEM_SELECT, ItemCard, Viewer, needsCard } from './ReadingRoom'

/* The Map Room (Hero, 2026-12-19). The render of the map table is the backdrop; every map in the
 * library is a sheet laid on the table. Tap a sheet to open it. Maps that scholars still argue
 * about wear an "Up for debate" tag and open a context card first. */

const thumbOf = (it) => {
  const m = /^site:image\/(.+)$/.exec(it.hosted_path || '')
  return m ? `/media/library/maps/${m[1].split('+')[0]}-t.webp` : null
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
        {t && <img src={t} alt="" loading="lazy" draggable="false" className="h-full w-full object-cover" />}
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
  const [open, setOpen] = useState(null)
  const [view, setView] = useState(null)
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 700)
  const alive = useRef(true)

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

  const back = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    fadeThrough(() => navigate('/library'))
  }
  const onOpen = (it) => (needsCard(it) && !(it.hosting_mode === 'hosted' && (it.hosted_path || '').startsWith('site:image/')) ? setOpen(it) : setView(it))

  return (
    <main className="library-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label="Map Room">
      <img src={`/media/library/rooms/map${wide ? '-l' : ''}.webp`} alt="" className="absolute inset-0 h-full w-full select-none object-cover" draggable="false" />
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 40%, rgba(0,0,0,0.65) 100%)' }} />
      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">Map Room</h1>
      </div>

      <div className="absolute inset-x-0 top-[96px] z-10 flex h-[calc(100%-176px)] items-center overflow-x-auto overflow-y-hidden px-4 md:justify-center" style={{ touchAction: 'pan-x' }}>
        <div className="flex gap-4 py-4" role="list">
          {!loaded && <p className="text-sm">Opening the map table</p>}
          {loaded && items.length === 0 && <p className="rounded bg-black/60 px-4 py-3 text-sm">No maps on the table yet.</p>}
          {items.map((it) => (
            <div key={it.id} role="listitem">
              <Sheet item={it} onOpen={onOpen} />
            </div>
          ))}
        </div>
      </div>

      <Link
        to="/library"
        onClick={back}
        className="absolute bottom-5 left-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-5 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        Back to the atrium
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
