import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import { AISLES, GAMES } from '../../lib/arcadeGames'
import { AISLE, clamp } from '../museum/AisleHall'
import { CabinetPlane } from './ArcadeHall'

/* The Arcade on a wide screen: one room, one view, nothing to walk. The four
 * aisles stand one behind the other down a stone hall, the biggest aisle in
 * front, each row of machines set between the machines of the row before it so
 * that no cabinet hides another. The room stays near black; a screen shows a
 * still frame until you hover its machine, then it plays. The aisle buttons
 * filter the room to one kind of game. */

const ART = '/media/arcade'
const FLOOR = 320 // the floor, below the eye
const CEIL = -560
const WH = FLOOR - CEIL

export default function ArcadeShowroom({ onPlay }) {
  const navigate = useNavigate()
  const { fadeThrough } = useBlackFade()
  const stage = useRef(null)
  const [vw, setVw] = useState(() => window.innerWidth)
  const [vh, setVh] = useState(() => window.innerHeight)
  const [pick, setPick] = useState(null) // an aisle id, or null for every aisle
  const [flash, setFlash] = useState(null)
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)

  useEffect(() => {
    const ob = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onR = () => (setVw(window.innerWidth), setVh(window.innerHeight))
    window.addEventListener('resize', onR)
    return () => {
      document.body.style.overflow = ob
      window.removeEventListener('resize', onR)
    }
  }, [])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      const dx = e.clientX / window.innerWidth - 0.5
      const dy = e.clientY / window.innerHeight - 0.5
      el.style.perspectiveOrigin = `${50 + dx * 3}% ${VP * 100 + dy * 2}%`
    }
    window.addEventListener('pointermove', move)
    return () => window.removeEventListener('pointermove', move)
  }, [])

  const by = (id) => {
    const a = AISLES.find((x) => x.id === id)
    return a.games.map((slug) => ({ aisle: a, game: GAMES.find((g) => g.slug === slug) })).filter((m) => m.game)
  }
  // the front row has six machines, the back row four set in the gaps between them, with the middle gap left open to the far hall
  const front = [...by('cards-tiles'), ...by('mind'), ...by('adventure')].map((m, k) => ({ ...m, pos: k - 2.5 }))
  const back = by('strategy').map((m, k) => ({ ...m, pos: [-2, -1, 1, 2][k] }))
  const tiers = [front, back]
  const persp = Math.round(Math.max(vh * 1.1, vw * 0.7))
  const ZS = [130, 640]
  const sc = ZS.map((z) => persp / (persp + z))
  const screenW = Math.min(vw * 0.095, vh * 0.15)
  const screenPitch = screenW * 1.6
  const CW = screenW / sc[0]
  const RW = Math.round((3 * screenPitch) / sc[1] / 1.6 + 340)
  const near = persp - 90
  const L = 1900
  const LEN = near + L
  const VP = 0.27
  const baseY = (i) => VP * vh + (vh / 2 - VP * vh + FLOOR) * sc[i]
  const needle = q.trim().toLowerCase()
  const results = GAMES.filter((g) => !needle || `${g.title} ${g.blurb}`.toLowerCase().includes(needle))
  const choose = (g) => {
    setQ('')
    setFocus(false)
    setPick(null)
    setFlash(g.slug)
    setTimeout(() => setFlash(null), 2600)
  }

  return (
    <main className="museum-hall fixed inset-0 z-[30] overflow-hidden bg-black text-[#f1e6cf]" aria-label="The Arcade">
      <style>{`
        @keyframes ar-intro { 0% { opacity: 1; transform: scale(1) } 55% { opacity: 1 } 100% { opacity: 0; transform: scale(1.12) } }
        @keyframes ar-glow { 0%,100% { filter: drop-shadow(0 0 10px rgba(232,195,106,.45)) } 50% { filter: drop-shadow(0 0 26px rgba(232,195,106,.9)) } }
        .ar-glow { animation: ar-glow 1.1s ease-in-out infinite }
        .ar-cab { transition: filter .25s ease }
        .ar-cab:hover, .ar-cab:focus-visible { filter: brightness(1.2) }
        .ar-cab:focus-visible { outline: 3px solid #e9bd6a; outline-offset: 6px }
        .ar-screen * { animation-play-state: paused !important }
        .ar-cab:hover .ar-screen *, .ar-cab:focus-visible .ar-screen *, .ar-glow .ar-screen * { animation-play-state: running !important }
        @media (prefers-reduced-motion: reduce) { .ar-intro, .ar-glow { animation: none !important } .ar-intro { display: none } }
      `}</style>

      <div ref={stage} className="absolute inset-0 select-none" style={{ perspective: persp, perspectiveOrigin: `50% ${VP * 100}%` }}>
        <div className="absolute left-1/2 top-1/2 h-0 w-0" style={{ transformStyle: 'preserve-3d' }}>
          {/* floor */}
          <div
            style={{
              position: 'absolute',
              left: -RW,
              top: FLOOR,
              width: RW * 2,
              height: LEN,
              transformOrigin: '0 0',
              transform: `translateZ(${near}px) rotateX(-90deg)`,
              backgroundImage: [
                'repeating-linear-gradient(0deg, rgba(0,0,0,0.5) 0 2px, transparent 2px 260px)',
                'repeating-linear-gradient(90deg, rgba(0,0,0,0.35) 0 2px, transparent 2px 240px)',
                'linear-gradient(90deg, #120c07, #261a0f 50%, #120c07)',
              ].join(','),
            }}
          >
            <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(0deg, rgba(0,0,0,0) 0, rgba(5,3,2,.4) 60%, rgba(5,3,2,.95) 100%)' }} />
          </div>
          {/* ceiling */}
          <div
            style={{
              position: 'absolute',
              left: -RW,
              top: CEIL,
              width: RW * 2,
              height: LEN,
              transformOrigin: '0 0',
              transform: `translateZ(${near}px) rotateX(-90deg)`,
              backgroundColor: '#070508',
              backgroundImage: 'repeating-linear-gradient(0deg, #0e0a08 0 30px, rgba(201,162,75,.5) 30px 32px, transparent 32px 300px)',
            }}
          />
          {/* the walls */}
          {[-1, 1].map((side) => (
            <div
              key={side}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                width: LEN,
                height: WH,
                transformOrigin: '0 0',
                transform: side < 0 ? `translate3d(${-RW}px, ${CEIL}px, ${near}px) rotateY(90deg)` : `translate3d(${RW}px, ${CEIL}px, ${near - LEN}px) rotateY(-90deg)`,
                backgroundColor: '#5a4128',
                backgroundImage: `url(${AISLE}/stone.webp)`,
                backgroundSize: '256px 256px',
              }}
            >
              <span style={{ position: 'absolute', inset: 0, background: 'linear-gradient(rgba(6,3,2,.8), rgba(6,3,2,.62) 40%, rgba(6,3,2,.66))' }} />
              <span style={{ position: 'absolute', inset: 0, background: `linear-gradient(${side < 0 ? 90 : 270}deg, rgba(0,0,0,0) 0, rgba(5,3,2,.25) 35%, rgba(5,3,2,.95) 100%)` }} />
              <span style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, background: 'rgba(201,162,75,.55)' }} />
            </div>
          ))}
          {/* the far end of the hall */}
          <div style={{ position: 'absolute', left: -RW, top: CEIL, width: RW * 2, height: WH, transform: `translateZ(${-L}px)`, background: '#0a0605', overflow: 'hidden' }}>
            <img
              src={`${ART}/hall-dark.webp`}
              alt=""
              draggable="false"
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                height: '115%',
                transform: 'translate(-50%,-50%)',
                maxWidth: 'none',
                opacity: 0.8,
                WebkitMaskImage: 'radial-gradient(ellipse 50% 56% at 50% 52%, #000 40%, transparent 100%)',
                maskImage: 'radial-gradient(ellipse 50% 56% at 50% 52%, #000 40%, transparent 100%)',
              }}
            />
          </div>

          {tiers.map((tier, i) => (
            <div key={i} style={{ position: 'absolute', left: 0, top: 0, width: 0, height: 0, transformStyle: 'preserve-3d' }}>
              {tier.map((m) => (
                <CabinetPlane
                  key={m.game.slug}
                  row={i}
                  cab={m.aisle.cab}
                  game={m.game}
                  x={(m.pos * screenPitch) / sc[i]}
                  z={ZS[i]}
                  cw={CW}
                  tscale={1.9}
                  floor={FLOOR}
                  dim={!!((pick && pick !== m.aisle.id) || (flash && flash !== m.game.slug))}
                  active={flash === m.game.slug}
                  onPlay={onPlay}
                />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0" aria-hidden="true" style={{ background: 'radial-gradient(ellipse at 50% 48%, transparent 50%, rgba(0,0,0,0.72) 100%)' }} />

      {/* the aisle names, standing under each group of machines */}
      {AISLES.map((aisle) => {
        const i = aisle.id === 'strategy' ? 1 : 0
        const ms = tiers[i].filter((m) => m.aisle.id === aisle.id)
        const mid = i === 1 ? 0 : (ms[0].pos + ms[ms.length - 1].pos) / 2
        const dimRow = pick && pick !== aisle.id
        return (
          <div
            key={aisle.id}
            className="pointer-events-none absolute z-[5] text-center"
            style={{
              left: vw / 2 + mid * screenPitch - 120,
              width: 240,
              top: baseY(i) + (i === 1 ? -26 : 16),
              opacity: dimRow ? 0.3 : 1,
              transition: 'opacity .35s ease',
              textShadow: '0 2px 10px #000',
            }}
          >
            <div className="font-[family-name:var(--font-impact)] text-sm uppercase tracking-[0.12em] text-[#f6dc93]">{aisle.name}</div>
          </div>
        )
      })}

      <div
        className="ar-intro pointer-events-none absolute inset-0 z-20"
        aria-hidden="true"
        style={{ backgroundImage: `url(${ART}/hall-sand.webp)`, backgroundSize: 'cover', backgroundPosition: 'center', animation: 'ar-intro 2.2s ease-out forwards' }}
      />

      <div className="pointer-events-none absolute inset-x-0 top-5 z-10 text-center" style={{ textShadow: '0 2px 14px #000' }}>
        <h1 className="font-[family-name:var(--font-impact)] text-3xl uppercase tracking-[0.06em] md:text-4xl">Arcade</h1>
      </div>

      <Link
        to="/"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
          e.preventDefault()
          fadeThrough(() => navigate('/'))
        }}
        className="absolute left-4 top-4 z-10 inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-4 text-sm backdrop-blur hover:bg-[#0c0b10]"
      >
        Back to campus
      </Link>

      <div className="absolute inset-x-0 z-10 flex flex-col items-center gap-3 px-3" style={{ bottom: 20 }}>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setPick(null)}
            aria-pressed={!pick}
            className={`rounded-full border px-4 py-1.5 text-sm backdrop-blur ${!pick ? 'border-[#e9bd6a] bg-[#e9bd6a]/20' : 'border-[#c9a24b]/45 bg-[#0c0b10]/80 hover:border-[#e9bd6a]'}`}
          >
            All
          </button>
          {AISLES.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setPick(pick === a.id ? null : a.id)}
              aria-pressed={pick === a.id}
              className={`rounded-full border px-4 py-1.5 text-sm backdrop-blur ${pick === a.id ? 'border-[#e9bd6a] bg-[#e9bd6a]/20' : 'border-[#c9a24b]/45 bg-[#0c0b10]/80 hover:border-[#e9bd6a]'}`}
            >
              {a.name}
            </button>
          ))}
          <div className="relative ml-2">
            {(q || focus) && (
              <ul
                role="listbox"
                aria-label="Games"
                className="absolute bottom-full right-0 mb-2 w-[260px] overflow-hidden rounded-2xl border border-[#c9a24b]/55 bg-[#0c0b10]/95 py-1 text-left backdrop-blur"
              >
                {results.length === 0 && <li className="px-4 py-2 text-sm text-[#d8cbb0]">No game matches.</li>}
                {results.map((g) => (
                  <li key={g.slug} role="option" aria-selected="false">
                    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => choose(g)} className="w-full px-4 py-2 text-left text-sm hover:bg-white/10">
                      {g.title}
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setFocus(true)}
              onBlur={() => setFocus(false)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && results[0]) choose(results[0])
                if (e.key === 'Escape') (setQ(''), e.currentTarget.blur())
              }}
              placeholder="Search"
              aria-label="Search games"
              className="h-[36px] w-[200px] rounded-full border border-white/20 bg-black/50 px-4 text-sm placeholder:text-[#bfb299] focus:border-[#e9bd6a] focus:outline-none"
            />
          </div>
        </div>
      </div>
    </main>
  )
}
