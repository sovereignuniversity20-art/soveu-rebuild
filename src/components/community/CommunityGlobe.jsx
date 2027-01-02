import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { geoOrthographic, geoPath, geoGraticule10, geoDistance } from 'd3-geo'
import { feature, mesh } from 'topojson-client'
import topo from 'world-atlas/countries-110m.json'
import { supabase } from '../../lib/supabase'
import GlobeBackdrop from './GlobeBackdrop'

/*
 * Community globe. Privacy by design (DRAFT, needs legal review before wide launch to children):
 * - scholars pick a CITY from a list. No GPS, no ZIP, no name, no account needed.
 * - the database stores only a count per city. There is no row for a person.
 * - city coordinates are rounded to about 1 km, and a city is a point, never an address.
 * Data: Natural Earth (public domain) via world-atlas; cities from GeoNames (CC BY 4.0).
 */

const GOLD = '#f0b24c'
const STORE = 'soveu_map_pin'
const land = feature(topo, topo.objects.land)
const borders = mesh(topo, topo.objects.countries, (a, b) => a !== b)
const graticule = geoGraticule10()
const regionNames = typeof Intl !== 'undefined' && Intl.DisplayNames ? new Intl.DisplayNames(['en'], { type: 'region' }) : null
const countryName = (cc) => {
  try {
    return regionNames ? regionNames.of(cc) || cc : cc
  } catch {
    return cc
  }
}
const place = (c) => `${c[1]}, ${c[3] || countryName(c[2])}${c[3] ? ', US' : ''}`
const norm = (s) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()

export default function CommunityGlobe({ onClose, closeLabel = 'Close', underNav = false }) {
  const wrap = useRef(null)
  const canvas = useRef(null)
  const rot = useRef([-20, -12])
  const backdrop = useRef(null)
  const zoom = useRef(1)
  const drag = useRef(null)
  const ptrs = useRef(new Map())
  const pinch = useRef(0)
  const idle = useRef(0)
  const fly = useRef(null)
  const pinsRef = useRef([])
  const mineRef = useRef(null)
  const [cities, setCities] = useState(null)
  const [pins, setPins] = useState(null)
  const [err, setErr] = useState('')
  const [q, setQ] = useState('')
  const [panel, setPanel] = useState(false)
  const [pick, setPick] = useState(null)
  const [busy, setBusy] = useState(false)
  const [mine, setMine] = useState(() => {
    try {
      return Number(localStorage.getItem(STORE)) || null
    } catch {
      return null
    }
  })
  const reduce = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  useEffect(() => {
    let live = true
    fetch('/data/cities.json')
      .then((r) => r.json())
      .then((d) => live && setCities(d))
      .catch(() => live && setErr('The city list could not load. Try again in a moment.'))
    supabase
      .rpc('get_map_pins')
      .then(({ data, error }) => {
        if (!live) return
        if (error) setErr('Pins could not load right now.')
        setPins(error ? [] : data || [])
      })
      .catch(() => live && (setPins([]), setErr('Pins could not load right now.')))
    return () => {
      live = false
    }
  }, [])

  const byId = useMemo(() => (cities ? new Map(cities.map((c) => [c[0], c])) : null), [cities])
  useEffect(() => {
    if (!byId || !pins) return
    pinsRef.current = pins.map((p) => ({ id: p.geoname_id, n: p.pins, c: byId.get(p.geoname_id) })).filter((p) => p.c)
  }, [byId, pins])
  useEffect(() => {
    mineRef.current = mine
  }, [mine])

  const total = pins ? pins.reduce((s, p) => s + p.pins, 0) : 0
  const countries = useMemo(() => (byId && pins ? new Set(pins.map((p) => byId.get(p.geoname_id)?.[2]).filter(Boolean)).size : 0), [byId, pins])
  const top = useMemo(() => {
    if (!byId || !pins) return []
    return [...pins]
      .sort((a, b) => b.pins - a.pins)
      .slice(0, 8)
      .map((p) => ({ c: byId.get(p.geoname_id), n: p.pins }))
      .filter((x) => x.c)
  }, [byId, pins])

  const results = useMemo(() => {
    if (!cities || q.trim().length < 2) return []
    const s = norm(q.trim())
    const starts = []
    const has = []
    for (const c of cities) {
      const n = norm(c[1])
      if (n.startsWith(s)) starts.push(c)
      else if (n.includes(s)) has.push(c)
      if (starts.length >= 8) break
    }
    return [...starts, ...has].slice(0, 8)
  }, [cities, q])

  // draw loop
  useEffect(() => {
    const cv = canvas.current
    const box = wrap.current
    if (!cv || !box) return
    const ctx = cv.getContext('2d')
    let raf = 0
    let w = 0
    let h = 0
    const fit = () => {
      const r = box.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width
      h = r.height
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      cv.style.width = `${w}px`
      cv.style.height = `${h}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(box)
    const proj = geoOrthographic().clipAngle(90).precision(0.5)
    const path = geoPath(proj, ctx)
    let last = performance.now()
    const frame = (t) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const dt = Math.min(50, t - last)
      last = t
      if (fly.current) {
        const f = fly.current
        const p = Math.min(1, (t - f.t0) / 1100)
        const e = 1 - Math.pow(1 - p, 3)
        rot.current = [f.from[0] + (f.to[0] - f.from[0]) * e, f.from[1] + (f.to[1] - f.from[1]) * e]
        zoom.current = f.z0 + (f.z1 - f.z0) * e
        if (p >= 1) fly.current = null
      } else if (!reduce && !drag.current && ptrs.current.size === 0 && t - idle.current > 2500) {
        rot.current = [rot.current[0] + dt * 0.006, rot.current[1]]
      }
      const R = (Math.min(w, h) / 2 - 8) * zoom.current
      proj
        .translate([w / 2, h / 2])
        .scale(R)
        .rotate([rot.current[0], rot.current[1], 0])
      ctx.clearRect(0, 0, w, h)
      backdrop.current?.update(rot.current[0], rot.current[1])
      // atmosphere glow
      const halo = ctx.createRadialGradient(w / 2, h / 2, R * 0.96, w / 2, h / 2, R * 1.22)
      halo.addColorStop(0, 'rgba(90,170,210,.38)')
      halo.addColorStop(0.35, 'rgba(70,120,200,.14)')
      halo.addColorStop(1, 'rgba(70,120,200,0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(w / 2, h / 2, R * 1.22, 0, 6.283)
      ctx.fill()
      // sea
      ctx.beginPath()
      path({ type: 'Sphere' })
      const g = ctx.createRadialGradient(w / 2 - R * 0.35, h / 2 - R * 0.4, R * 0.1, w / 2, h / 2, R)
      g.addColorStop(0, '#16304d')
      g.addColorStop(1, '#0a1626')
      ctx.fillStyle = g
      ctx.fill()
      ctx.beginPath()
      path(graticule)
      ctx.strokeStyle = 'rgba(240,178,76,.10)'
      ctx.lineWidth = 0.6
      ctx.stroke()
      ctx.beginPath()
      path(land)
      ctx.fillStyle = '#4a3a28'
      ctx.fill()
      ctx.beginPath()
      path(borders)
      ctx.strokeStyle = 'rgba(240,178,76,.28)'
      ctx.lineWidth = 0.5
      ctx.stroke()
      ctx.beginPath()
      path({ type: 'Sphere' })
      ctx.strokeStyle = 'rgba(240,178,76,.55)'
      ctx.lineWidth = 1.2
      ctx.stroke()
      // pins
      const center = [-rot.current[0], -rot.current[1]]
      const draw = (c, n, isMine) => {
        const ll = [c[5], c[4]]
        if (geoDistance(ll, center) > Math.PI / 2 - 0.04) return
        const xy = proj(ll)
        if (!xy) return
        const r = 3 + Math.min(9, Math.log2(n + 1) * 1.6)
        const pulse = reduce ? 0 : (Math.sin(t / 700 + ll[0]) + 1) / 2
        ctx.beginPath()
        ctx.arc(xy[0], xy[1], r + 5 + pulse * 5, 0, 6.283)
        ctx.fillStyle = `rgba(240,178,76,${0.2 - pulse * 0.12})`
        ctx.fill()
        ctx.beginPath()
        ctx.arc(xy[0], xy[1], r, 0, 6.283)
        ctx.fillStyle = GOLD
        ctx.fill()
        ctx.lineWidth = isMine ? 2.5 : 1
        ctx.strokeStyle = isMine ? '#fff7e0' : '#120b07'
        ctx.stroke()
      }
      for (const p of pinsRef.current) draw(p.c, p.n, p.id === mineRef.current)
    }
    raf = requestAnimationFrame(frame)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
    }
  }, [reduce])

  const flyTo = useCallback(
    (c) => {
      idle.current = performance.now()
      const to = [-c[5], -c[4]]
      let d = to[0] - rot.current[0]
      d = ((d + 540) % 360) - 180
      if (reduce) {
        rot.current = to
        zoom.current = 1.6
        return
      }
      fly.current = { t0: performance.now(), from: [...rot.current], to: [rot.current[0] + d, Math.max(-80, Math.min(80, to[1]))], z0: zoom.current, z1: 1.6 }
    },
    [reduce]
  )

  const onDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId)
    ptrs.current.set(e.pointerId, [e.clientX, e.clientY])
    fly.current = null
    idle.current = performance.now()
    if (ptrs.current.size === 1) drag.current = [e.clientX, e.clientY]
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()]
      pinch.current = Math.hypot(a[0] - b[0], a[1] - b[1])
      drag.current = null
    }
  }
  const onMove = (e) => {
    if (!ptrs.current.has(e.pointerId)) return
    ptrs.current.set(e.pointerId, [e.clientX, e.clientY])
    idle.current = performance.now()
    if (ptrs.current.size === 2) {
      const [a, b] = [...ptrs.current.values()]
      const d = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (pinch.current) zoom.current = Math.max(0.8, Math.min(5, zoom.current * (d / pinch.current)))
      pinch.current = d
      return
    }
    if (!drag.current) return
    const dx = e.clientX - drag.current[0]
    const dy = e.clientY - drag.current[1]
    drag.current = [e.clientX, e.clientY]
    const k = 0.28 / zoom.current
    rot.current = [rot.current[0] + dx * k, Math.max(-80, Math.min(80, rot.current[1] - dy * k))]
  }
  const onUp = (e) => {
    ptrs.current.delete(e.pointerId)
    pinch.current = 0
    drag.current = ptrs.current.size === 1 ? [...ptrs.current.values()][0] : null
    idle.current = performance.now()
  }
  const onWheel = (e) => {
    zoom.current = Math.max(0.8, Math.min(5, zoom.current * (e.deltaY < 0 ? 1.12 : 0.9)))
    idle.current = performance.now()
  }
  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    const h = (e) => {
      e.preventDefault()
      onWheel(e)
    }
    cv.addEventListener('wheel', h, { passive: false })
    return () => cv.removeEventListener('wheel', h)
  }, [])

  const drop = async () => {
    if (!pick || busy) return
    setBusy(true)
    setErr('')
    const { error } = await supabase.rpc('add_map_pin', { p_geoname_id: pick[0] })
    setBusy(false)
    if (error) {
      setErr('Your pin could not be saved right now. Please try again later.')
      return
    }
    try {
      localStorage.setItem(STORE, String(pick[0]))
    } catch {
      /* private mode: the pin still counts, we just cannot remember it on this device */
    }
    setMine(pick[0])
    setPins((p) => {
      const list = p || []
      return list.some((x) => x.geoname_id === pick[0]) ? list.map((x) => (x.geoname_id === pick[0] ? { ...x, pins: x.pins + 1 } : x)) : [...list, { geoname_id: pick[0], pins: 1 }]
    })
    flyTo(pick)
    setPanel(false)
    setPick(null)
    setQ('')
  }

  const mineCity = mine && byId ? byId.get(mine) : null

  return (
    <div className={`fixed flex flex-col text-[#f1e6cf] ${underNav ? 'inset-x-0 bottom-0 top-[84px] z-30' : 'inset-0 z-[60]'}`} role="dialog" aria-label="Community globe">
      <GlobeBackdrop ref={backdrop} reduce={reduce} />
      <header className="relative z-10 flex items-center justify-between gap-3 px-4 py-3">
        {onClose ? (
          <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/80 px-5 text-sm">
            {closeLabel}
          </button>
        ) : (
          <span />
        )}
        <h1 className="font-[family-name:var(--font-impact)] text-2xl uppercase tracking-[0.06em] md:text-3xl">Community Globe</h1>
        <span className="w-[88px]" aria-hidden="true" />
      </header>

      <div ref={wrap} className="relative min-h-0 flex-1">
        <canvas
          ref={canvas}
          className="absolute inset-0 touch-none select-none"
          style={{ cursor: 'grab' }}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          role="img"
          aria-label={`A globe with gold pins where scholars live. ${total} pins in ${countries} countries so far. Drag to turn it. Pinch or scroll to zoom.`}
        />
        <p className="pointer-events-none absolute inset-x-0 top-1 text-center text-xs text-[#f1e6cf]/70">Drag to turn the globe. Pinch or scroll to zoom.</p>
      </div>

      <section className="relative z-10 max-h-[52%] overflow-y-auto border-t border-[#c9a24b]/30 bg-[#0c0b10]/90 px-4 py-2 md:px-8">
        <div className="mx-auto max-w-2xl">
          {!panel ? (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-0">
              <p className="text-[15px]">
                {pins === null ? (
                  'Loading the pins'
                ) : total === 0 ? (
                  'Be the first pin on the globe.'
                ) : (
                  <>
                    <strong style={{ color: GOLD }}>{total}</strong> {total === 1 ? 'pin' : 'pins'} in <strong style={{ color: GOLD }}>{countries}</strong> {countries === 1 ? 'country' : 'countries'}.
                  </>
                )}
              </p>
              {mineCity ? (
                <>
                  <span className="text-sm text-[#f1e6cf]/80">You are on the map from {place(mineCity)}.</span>
                  <button type="button" onClick={() => flyTo(mineCity)} className="min-h-[44px] whitespace-nowrap rounded-full border border-[#c9a24b]/60 px-4 text-sm">
                    Find my pin
                  </button>
                </>
              ) : (
                <button type="button" onClick={() => setPanel(true)} className="min-h-[44px] whitespace-nowrap rounded-full px-5 text-sm font-semibold text-[#120b07]" style={{ background: GOLD }}>
                  Add my city
                </button>
              )}
              {top.length > 0 && (
                <details className="text-sm">
                  <summary className="flex min-h-[44px] cursor-pointer items-center underline decoration-[#f0b24c]/40 underline-offset-2">Where scholars are</summary>
                  <ul className="mt-1 space-y-1">
                    {top.map((x) => (
                      <li key={x.c[0]}>
                        <button type="button" onClick={() => flyTo(x.c)} className="min-h-[44px] text-left underline decoration-[#f0b24c]/50 underline-offset-2">
                          {place(x.c)}: {x.n}
                        </button>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
              {err && (
                <span role="status" className="text-xs text-[#ffb59a]">
                  {err}
                </span>
              )}
            </div>
          ) : (
            <div>
              <label htmlFor="city-q" className="block text-lg font-semibold">
                Find your city
              </label>
              <input
                id="city-q"
                value={q}
                onChange={(e) => {
                  setQ(e.target.value)
                  setPick(null)
                }}
                autoComplete="off"
                autoCapitalize="words"
                placeholder="Start typing a city name"
                className="mt-2 w-full rounded-xl border border-[#c9a24b]/60 bg-[#120b07] px-4 py-3 text-base text-[#f1e6cf] outline-none focus:border-[#f0b24c]"
              />
              {!cities && !err && <p className="mt-2 text-sm text-[#f1e6cf]/70">Loading the city list</p>}
              {results.length > 0 && !pick && (
                <ul className="mt-2 divide-y divide-[#c9a24b]/20 rounded-xl border border-[#c9a24b]/30">
                  {results.map((c) => (
                    <li key={c[0]}>
                      <button
                        type="button"
                        onClick={() => {
                          setPick(c)
                          flyTo(c)
                        }}
                        className="min-h-[48px] w-full px-4 text-left text-[15px]"
                      >
                        {place(c)}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              {q.trim().length >= 2 && cities && results.length === 0 && !pick && (
                <p className="mt-2 text-sm text-[#f1e6cf]/80">No match. Try the nearest large city instead. The list covers towns of about 15,000 people and up.</p>
              )}
              {pick && (
                <div className="mt-3 rounded-xl border p-4" style={{ borderColor: `${GOLD}66`, background: 'rgba(240,178,76,.07)' }}>
                  <p className="text-[15px]">
                    Drop a pin for <strong>{place(pick)}</strong>?
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-[#f1e6cf]/80">
                    We save only a number for the city. No name, no exact spot, nothing that says who you are. Everyone can see the totals.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <button type="button" onClick={drop} disabled={busy} className="min-h-[48px] rounded-full px-6 font-semibold text-[#120b07] disabled:opacity-60" style={{ background: GOLD }}>
                      {busy ? 'Dropping' : 'Drop my pin'}
                    </button>
                    <button type="button" onClick={() => setPick(null)} className="min-h-[48px] rounded-full border border-[#c9a24b]/60 px-5">
                      Pick another city
                    </button>
                  </div>
                </div>
              )}
              <button
                type="button"
                onClick={() => {
                  setPanel(false)
                  setPick(null)
                  setQ('')
                }}
                className="mt-3 min-h-[44px] text-sm underline decoration-[#f0b24c]/50 underline-offset-2"
              >
                Cancel
              </button>
            </div>
          )}
          {panel && err && (
            <p role="status" className="mt-3 text-sm text-[#ffb59a]">
              {err}
            </p>
          )}
          <p className="mt-0.5 text-[11px] leading-snug text-[#f1e6cf]/55">Map: Natural Earth, public domain. Cities: GeoNames, CC BY 4.0. Pins are counts per city only, rounded to about 1 km.</p>
        </div>
      </section>
    </div>
  )
}
