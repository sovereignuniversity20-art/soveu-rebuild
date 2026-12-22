import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import ReadingRoom from './ReadingRoom'
import CatalogRoom from './CatalogRoom'
import MapRoom from './MapRoom'

/* One room of the Library (Hero, 2026-12-18). The atrium doors lead here. For now each room
 * is its render at full size with a slow breathing push-in and a small pointer tilt, and a
 * "Coming soon" note. The Reading Room scene, the Card Catalog and the Map Room get built
 * on top of these pages, one at a time. */

const ROOMS = {
  reading: { name: 'Reading Room', img: 'reading' },
  catalog: { name: 'Card Catalog', img: 'catalog' },
  map: { name: 'Map Room', img: 'map' },
}

export default function LibraryRoom() {
  const { room } = useParams()
  if (room === 'reading') return <ReadingRoom />
  if (room === 'catalog') return <CatalogRoom />
  if (room === 'map') return <MapRoom />
  return <RoomShell room={room} />
}

function RoomShell({ room }) {
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const def = ROOMS[room]
  const [wide, setWide] = useState(() => typeof window !== 'undefined' && window.innerWidth >= 700)
  const img = useRef(null)

  useEffect(() => {
    const f = () => setWide(window.innerWidth >= 700)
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
    if (!def || !wide || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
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
      const s = (1 - Math.cos((t * 2 * Math.PI) / 36)) / 2
      const u = cur.u + 0.2 * Math.sin(t / 6.3)
      const v = cur.v + 0.1 * Math.sin(t / 8.1)
      if (img.current) img.current.style.transform = `translate3d(${(-u * 16).toFixed(2)}px, ${(-v * 8).toFixed(2)}px, 0) scale(${(1.05 + 0.02 * s).toFixed(4)})`
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('pointermove', onMove)
    }
  }, [def, wide])

  if (!def) return <Navigate to="/library" replace />
  const back = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    fadeThrough(() => navigate('/library'))
  }
  const src = `/media/library/rooms/${def.img}${wide ? '-l' : ''}.webp`

  return (
    <main className="library-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label={def.name}>
      {wide ? (
        <img ref={img} src={src} alt="" className="absolute inset-0 h-full w-full select-none object-cover" style={{ transformOrigin: '50% 55%', willChange: 'transform' }} draggable="false" />
      ) : (
        <>
          {/* On a phone the picture is a framed window in the middle of the screen, with nothing to pan. */}
          <div className="absolute inset-x-3 top-[16%] h-[56%] overflow-hidden rounded-md border border-[#c9a24b]/55" style={{ boxShadow: '0 0 46px rgba(232,200,121,0.2)' }}>
            <img src={src} alt="" className="h-full w-full select-none object-cover" draggable="false" />
          </div>
        </>
      )}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 55%, transparent 50%, rgba(0,0,0,0.6) 100%)' }} />

      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">{def.name}</h1>
        <p className="mt-1 font-serif text-sm italic text-[#efe3c9] md:text-base">Coming soon</p>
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
    </main>
  )
}
