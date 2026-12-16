import { useEffect, useMemo, useRef, useState } from 'react'

/* LOCAL TEST, Sky room "now" stations (Hero, 2026-12-15). Not linked or live.
 * 1. Impact line (words appear as you scroll)
 * 2. Ghana station: point the 32 m Kuntunse dish and listen
 * 3. Four people cards and the count range card
 * All dish and card art is original SVG made for SoveU. No photos of people. */

const BASE = '/media/museum/sky/'
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

const LINE = 'People have always read the sky and kept the record, and the keeping is still going on. Who is keeping it now?'

/* ---------- 1. impact line ---------- */
function ImpactLine() {
  const ref = useRef(null)
  const [q, setQ] = useState(0)
  useEffect(() => {
    const on = () => {
      const el = ref.current
      if (!el) return
      const r = el.getBoundingClientRect()
      setQ(clamp(-r.top / (el.offsetHeight - window.innerHeight)))
    }
    on()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])
  const words = LINE.split(' ')
  return (
    <div ref={ref} style={{ height: '260vh', background: '#03040a' }}>
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden px-6">
        <img src={`${BASE}sky-night.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: 0.35 + 0.25 * q }} />
        <img
          src={`${BASE}stardust.webp`}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
          style={{ mixBlendMode: 'screen', opacity: 0.5, transform: `translateY(${q * -30}px) scale(1.08)` }}
        />
        <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, rgba(3,4,10,0.2), rgba(3,4,10,0.85))' }} />
        <p className="relative max-w-3xl text-center font-serif text-3xl leading-snug text-[#f6ecd6] md:text-5xl md:leading-snug" aria-label={LINE}>
          {words.map((w, i) => {
            const a = (i / words.length) * 0.75
            const o = smooth(a, a + 0.1, q)
            const last = i >= words.length - 5
            return (
              <span
                key={i}
                aria-hidden="true"
                style={{ opacity: 0.08 + 0.92 * o, color: last && o > 0.5 ? '#f0c060' : undefined, textShadow: last ? `0 0 ${24 * o}px rgba(240,170,70,${0.6 * o})` : 'none', transition: 'color .4s' }}
              >
                {w}{' '}
              </span>
            )
          })}
        </p>
      </div>
    </div>
  )
}

/* ---------- 2. Ghana dish ---------- */
const PIVOT = { x: 500, y: 478 }
const TARGETS = [
  { id: 'maser', x: 235, y: 215, name: 'Methanol masers', line: 'Natural radio beacons in gas clouds where stars are forming. The dish has picked up their 6.7 GHz signal.' },
  { id: 'pulsar', x: 575, y: 140, name: 'Vela pulsar', line: 'A spinning star that ticks like a clock. The dish times its pulses.' },
  { id: 'link', x: 865, y: 130, name: 'Other telescopes', line: 'Linked with telescopes on other continents, the dish helps make one giant telescope. This is called VLBI.' },
]

function useSound() {
  const ctxRef = useRef(null)
  const stopRef = useRef(() => {})
  const stop = () => {
    stopRef.current()
    stopRef.current = () => {}
  }
  const play = (id) => {
    stop()
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return
    const ctx = ctxRef.current || (ctxRef.current = new AC())
    ctx.resume?.()
    const master = ctx.createGain()
    master.gain.value = 0.0001
    master.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.4)
    master.connect(ctx.destination)
    const nodes = []
    const timers = []
    const noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const d = noiseBuf.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const noise = () => {
      const s = ctx.createBufferSource()
      s.buffer = noiseBuf
      s.loop = true
      nodes.push(s)
      return s
    }
    if (id === 'maser') {
      const n = noise()
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.value = 900
      f.Q.value = 6
      const lfo = ctx.createOscillator()
      const lg = ctx.createGain()
      lfo.frequency.value = 0.35
      lg.gain.value = 500
      lfo.connect(lg)
      lg.connect(f.frequency)
      n.connect(f)
      f.connect(master)
      n.start()
      lfo.start()
      nodes.push(lfo)
    } else if (id === 'pulsar') {
      const hiss = noise()
      const hf = ctx.createBiquadFilter()
      hf.type = 'highpass'
      hf.frequency.value = 3000
      const hg = ctx.createGain()
      hg.gain.value = 0.05
      hiss.connect(hf)
      hf.connect(hg)
      hg.connect(master)
      hiss.start()
      const tick = () => {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        o.frequency.value = 520
        g.gain.setValueAtTime(0.9, ctx.currentTime)
        g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05)
        o.connect(g)
        g.connect(master)
        o.start()
        o.stop(ctx.currentTime + 0.06)
      }
      timers.push(setInterval(tick, 89))
    } else {
      const mk = (freq, pan) => {
        const o = ctx.createOscillator()
        const g = ctx.createGain()
        const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null
        o.frequency.value = freq
        g.gain.value = 0.35
        o.connect(g)
        if (p) {
          p.pan.value = pan
          g.connect(p)
          p.connect(master)
        } else g.connect(master)
        o.start()
        nodes.push(o)
        return o
      }
      const a = mk(330, -0.8)
      const b = mk(334, 0.8)
      a.frequency.linearRampToValueAtTime(332, ctx.currentTime + 6)
      b.frequency.linearRampToValueAtTime(332, ctx.currentTime + 6)
    }
    stopRef.current = () => {
      timers.forEach(clearInterval)
      try {
        master.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.2)
      } catch {}
      setTimeout(() => {
        nodes.forEach((n) => {
          try {
            n.stop()
          } catch {}
        })
        master.disconnect()
      }, 260)
    }
  }
  useEffect(() => () => stop(), [])
  return { play, stop }
}

function GhanaStation() {
  const [sel, setSel] = useState(null)
  const [listen, setListen] = useState(false)
  const snd = useSound()
  const reduce = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, [])
  const target = TARGETS.find((t) => t.id === sel)
  const angle = target ? (Math.atan2(target.x - PIVOT.x, -(target.y - PIVOT.y)) * 180) / Math.PI : 0

  useEffect(() => {
    if (listen && sel) snd.play(sel)
    else snd.stop()
  }, [listen, sel])

  return (
    <section className="relative overflow-hidden bg-[#03040a] px-4 py-16 text-[#f1e6cf] md:px-10 md:py-24" aria-labelledby="gh-title">
      <style>{`
        @keyframes ghPing { 0% { r: 6; opacity: .9 } 100% { r: 44; opacity: 0 } }
        @keyframes ghDash { to { stroke-dashoffset: -40 } }
        .gh-ping { animation: ghPing 2.2s ease-out infinite }
        .gh-beam { animation: ghDash 1.4s linear infinite }
        @media (prefers-reduced-motion: reduce) { .gh-ping, .gh-beam { animation: none } }
      `}</style>
      <img src={`${BASE}sky-night.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ opacity: 0.5 }} />
      <img src={`${BASE}stardust.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ mixBlendMode: 'screen', opacity: 0.55 }} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(to bottom, #03040a, rgba(3,4,10,0.2) 18%, rgba(3,4,10,0.2) 80%, #03040a)' }} />

      <div className="relative mx-auto max-w-6xl">
        <h2 id="gh-title" className="max-w-2xl font-serif text-3xl leading-tight md:text-5xl">
          A dish that carried phone calls now listens to the sky.
        </h2>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#f1e6cf]/85 md:text-base">
          At Kuntunse, Ghana, a 32 metre telecommunications dish was converted into a radio telescope and launched on 24 August 2017. It sits about 6 degrees north of the equator, so it can see the
          whole plane of the Milky Way and almost the whole sky.
        </p>

        <div className="mt-6 overflow-hidden rounded-2xl border border-[#d9a441]/30 bg-[#05060f]/70">
          <svg
            viewBox="0 0 1000 620"
            className="mx-auto block w-full"
            style={{ maxHeight: '64vh' }}
            role="img"
            aria-label={target ? `The Kuntunse dish pointed at ${target.name}.` : 'The Kuntunse dish pointed straight up at the night sky, with three places in the sky to listen to.'}
          >
            <defs>
              <linearGradient id="gh-mw" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0" stopColor="#f0c878" stopOpacity="0" />
                <stop offset="0.5" stopColor="#f0d9a8" stopOpacity="0.5" />
                <stop offset="1" stopColor="#f0c878" stopOpacity="0" />
              </linearGradient>
              <filter id="gh-blur" x="-20%" y="-50%" width="140%" height="200%">
                <feGaussianBlur stdDeviation="22" />
              </filter>
              <filter id="gh-glow" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="5" />
              </filter>
              <linearGradient id="gh-dish" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#e9e2d2" />
                <stop offset="0.6" stopColor="#8d8a86" />
                <stop offset="1" stopColor="#4c4a52" />
              </linearGradient>
              <linearGradient id="gh-ground" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#0b0d16" />
                <stop offset="1" stopColor="#020208" />
              </linearGradient>
            </defs>

            {/* Milky Way plane */}
            <path d="M -60 360 C 220 140, 640 300, 1060 40" stroke="url(#gh-mw)" strokeWidth="130" fill="none" filter="url(#gh-blur)" opacity="0.55" />
            <path d="M -60 360 C 220 140, 640 300, 1060 40" stroke="#f6e7c4" strokeOpacity="0.18" strokeWidth="2" strokeDasharray="2 10" fill="none" />
            <text x="60" y="330" fill="#f1e6cf" fillOpacity="0.55" fontSize="20" fontFamily="serif" fontStyle="italic">
              the plane of the Milky Way
            </text>

            {/* beam and signal */}
            {target && (
              <g>
                <line x1={PIVOT.x} y1={PIVOT.y - 70} x2={target.x} y2={target.y} stroke="#f0b24c" strokeOpacity="0.8" strokeWidth="2" strokeDasharray="10 10" className="gh-beam" />
                <circle cx={target.x} cy={target.y} r="6" fill="none" stroke="#f0b24c" strokeWidth="2" className="gh-ping" />
                <circle cx={target.x} cy={target.y} r="6" fill="none" stroke="#f0b24c" strokeWidth="2" className="gh-ping" style={{ animationDelay: '1.1s' }} />
              </g>
            )}

            {/* sky targets */}
            {TARGETS.map((t) => {
              const on = t.id === sel
              return (
                <g key={t.id}>
                  <circle cx={t.x} cy={t.y} r={on ? 26 : 16} fill="#f0b24c" fillOpacity={on ? 0.5 : 0.28} filter="url(#gh-glow)" />
                  <circle cx={t.x} cy={t.y} r={on ? 7 : 5} fill={on ? '#fff3d0' : '#f6dca0'} />
                  <text x={t.x} y={t.y - 28} textAnchor="middle" fill="#f1e6cf" fillOpacity={on ? 1 : 0.7} fontSize="22" fontFamily="serif">
                    {t.name}
                  </text>
                </g>
              )
            })}

            {/* ground */}
            <path d="M 0 540 C 150 515, 300 535, 430 545 L 570 545 C 700 530, 860 510, 1000 535 L 1000 620 L 0 620 Z" fill="url(#gh-ground)" />
            <path d="M 0 540 C 150 515, 300 535, 430 545 L 570 545 C 700 530, 860 510, 1000 535" stroke="#f0c878" strokeOpacity="0.18" fill="none" />
            {/* mount and tower */}
            <path d="M 470 548 L 485 478 L 515 478 L 530 548 Z" fill="#14151f" stroke="#f0c878" strokeOpacity="0.25" />
            <rect x="478" y="470" width="44" height="12" rx="3" fill="#1b1c28" stroke="#f0c878" strokeOpacity="0.3" />

            {/* the dish, drawn pointing up, turned toward the target */}
            <g
              style={{
                transform: `rotate(${angle}deg)`,
                transformOrigin: `${PIVOT.x}px ${PIVOT.y - 8}px`,
                transformBox: 'view-box',
                transition: reduce ? 'none' : 'transform 1.4s cubic-bezier(.5,0,.2,1)',
              }}
            >
              <line x1="440" y1="468" x2="500" y2="372" stroke="#b9b4a8" strokeWidth="3" />
              <line x1="560" y1="468" x2="500" y2="372" stroke="#b9b4a8" strokeWidth="3" />
              <line x1="500" y1="470" x2="500" y2="372" stroke="#b9b4a8" strokeWidth="2" />
              <circle cx="500" cy="368" r="9" fill="#f0b24c" fillOpacity={target ? 1 : 0.55} />
              <path d="M 420 452 Q 500 520 580 452 Q 500 482 420 452 Z" fill="url(#gh-dish)" stroke="#f6f0e2" strokeOpacity="0.7" strokeWidth="2" />
            </g>
            <text x="500" y="590" textAnchor="middle" fill="#f1e6cf" fillOpacity="0.5" fontSize="18" fontFamily="serif">
              Kuntunse, Ghana
            </text>
          </svg>
        </div>

        <div className="mt-5 grid gap-5 md:grid-cols-[1.1fr_1fr]">
          <div>
            <p className="font-serif text-xl">Point the dish. Choose something to listen to.</p>
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Points in the sky">
              {TARGETS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={sel === t.id}
                  onClick={() => setSel(sel === t.id ? null : t.id)}
                  className={`rounded-full border px-4 py-2 text-sm transition ${sel === t.id ? 'border-[#f0b24c] bg-[#f0b24c] text-[#120d04]' : 'border-[#f1e6cf]/40 text-[#f1e6cf] hover:border-[#f0b24c]'}`}
                >
                  {t.name}
                </button>
              ))}
            </div>
            <div className="mt-4 min-h-[5.5rem] text-sm leading-relaxed md:text-base" aria-live="polite">
              {target ? target.line : 'Nothing yet. The dish is pointing straight up.'}
            </div>
            <button
              type="button"
              disabled={!target}
              aria-pressed={listen}
              onClick={() => setListen((v) => !v)}
              className="mt-2 rounded border border-[#f1e6cf]/40 px-4 py-2 text-sm disabled:opacity-40"
            >
              {listen ? 'Stop the sound' : 'Play a sound for this signal'}
            </button>
            <p className="mt-2 text-xs text-[#f1e6cf]/55">Sound is off until you press the button. It is a sound made for SoveU to suggest each signal, not a recording.</p>
          </div>
          <div className="rounded-xl border border-[#d9a441]/25 bg-[#0b0a10]/70 p-4 text-sm leading-relaxed">
            <p>
              A 2026 paper on the observatory reports its first science: methanol masers, pulse timing of the Vela pulsar, and links with telescopes on other continents. It calls the observatory the
              first working telescope node in West Africa to contribute to the African VLBI Network.
            </p>
            <p className="mt-3 text-xs text-[#f1e6cf]/55">
              Dish illustration made for SoveU. Facts from the 2017 launch statements and the Ghana Radio Astronomy Observatory paper (arXiv 2601.10784, 2026).
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ---------- 3. people cards ---------- */
function ArtBlazar() {
  return (
    <svg viewBox="0 0 400 260" className="block w-full" aria-hidden="true">
      <defs>
        <radialGradient id="bl-core">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.25" stopColor="#ffe3a0" />
          <stop offset="1" stopColor="#ffb040" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bl-jet" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#9fd4ff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#6aa0ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="400" height="260" fill="#060813" />
      <g transform="rotate(-28 200 130)">
        <path d="M 192 130 L 150 -40 L 250 -40 L 208 130 Z" fill="url(#bl-jet)" />
        <path d="M 192 130 L 150 300 L 250 300 L 208 130 Z" fill="url(#bl-jet)" opacity="0.45" />
      </g>
      <ellipse cx="200" cy="130" rx="70" ry="14" fill="#ff9a3c" opacity="0.35" transform="rotate(-28 200 130)" />
      <circle cx="200" cy="130" r="48" fill="url(#bl-core)" />
      <circle cx="200" cy="130" r="9" fill="#02020a" />
    </svg>
  )
}
function ArtDarkMatter() {
  const nodes = [
    [40, 60],
    [120, 40],
    [200, 90],
    [290, 50],
    [360, 100],
    [70, 150],
    [160, 170],
    [250, 150],
    [330, 190],
    [110, 230],
    [220, 225],
    [20, 215],
  ]
  const links = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [0, 5],
    [5, 6],
    [2, 6],
    [2, 7],
    [7, 4],
    [6, 10],
    [7, 8],
    [5, 11],
    [6, 9],
    [10, 8],
    [9, 10],
    [4, 8],
    [1, 5],
  ]
  return (
    <svg viewBox="0 0 400 260" className="block w-full" aria-hidden="true">
      <defs>
        <radialGradient id="dm-n">
          <stop offset="0" stopColor="#d9b8ff" />
          <stop offset="1" stopColor="#7a4cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill="#07060f" />
      {links.map(([a, b], i) => (
        <line key={i} x1={nodes[a][0]} y1={nodes[a][1]} x2={nodes[b][0]} y2={nodes[b][1]} stroke="#9d78ff" strokeOpacity="0.45" strokeWidth="1.5" />
      ))}
      {nodes.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y} r={16 + (i % 3) * 4} fill="url(#dm-n)" opacity="0.8" />
          <circle cx={x} cy={y} r="2.5" fill="#fff" />
        </g>
      ))}
    </svg>
  )
}
function ArtPlanet() {
  return (
    <svg viewBox="0 0 400 260" className="block w-full" aria-hidden="true">
      <defs>
        <radialGradient id="pl-star">
          <stop offset="0" stopColor="#ffd0a0" />
          <stop offset="0.35" stopColor="#ff8a50" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ff5030" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pl-body" cx="0.2" cy="0.5" r="0.9">
          <stop offset="0" stopColor="#bfe3ff" />
          <stop offset="0.35" stopColor="#4a86c8" />
          <stop offset="0.7" stopColor="#0e2748" />
          <stop offset="1" stopColor="#03060f" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill="#050610" />
      <circle cx="-10" cy="130" r="120" fill="url(#pl-star)" />
      <circle cx="250" cy="130" r="82" fill="url(#pl-body)" />
      <circle cx="250" cy="130" r="82" fill="none" stroke="#bfe3ff" strokeOpacity="0.25" />
    </svg>
  )
}
function ArtGalaxy() {
  return (
    <svg viewBox="0 0 400 260" className="block w-full" aria-hidden="true">
      <defs>
        <radialGradient id="gx-g">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.2" stopColor="#ffe9b8" />
          <stop offset="0.55" stopColor="#c58a4a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#6a3a1a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="gx-x">
          <stop offset="0" stopColor="#bfe9ff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#4aa8ff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="260" fill="#060710" />
      <ellipse cx="200" cy="130" rx="150" ry="95" fill="url(#gx-g)" />
      <ellipse cx="200" cy="130" rx="95" ry="60" fill="url(#gx-x)" />
      <circle cx="200" cy="130" r="7" fill="#02020a" />
      {[
        [70, 50],
        [330, 60],
        [350, 200],
        [50, 210],
        [310, 30],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="1.6" fill="#fff" opacity="0.8" />
      ))}
    </svg>
  )
}

const PEOPLE = [
  {
    name: 'Jedidah Isler',
    tag: 'Blazars',
    Art: ArtBlazar,
    text: 'She studies blazars, supermassive black holes that shoot jets of light and particles. In 2014 she became the first African American woman to earn a PhD in astrophysics from Yale. She teaches at Dartmouth and founded VanguardSTEM, a web series featuring women of color in STEM.',
    href: 'https://www.aip.org/jedidah-isler',
    link: 'Her profile at the American Institute of Physics',
  },
  {
    name: 'Chanda Prescod-Weinstein',
    tag: 'Dark matter',
    Art: ArtDarkMatter,
    text: 'A theoretical physicist at the University of New Hampshire who studies dark matter and the early universe. Her book The Disordered Cosmos won the 2021 Los Angeles Times Book Prize in Science and Technology. She also started the Cite Black Women+ in Physics and Astronomy Bibliography so their work gets read and cited.',
    href: 'http://profcpw.com',
    link: 'Her website',
  },
  {
    name: 'Aomawa Shields',
    tag: 'Planets and their climates',
    Art: ArtPlanet,
    text: 'An astronomer and astrobiologist at the University of California, Irvine. She builds computer models of the climates of Earth-sized planets around small, cool stars to ask which could hold liquid water. She wrote the memoir Life on Other Planets, and her TED talk on finding life elsewhere has more than 1.7 million views.',
    href: 'https://faculty.sites.uci.edu/shields',
    link: 'Her research site',
  },
  {
    name: 'Beth Brown',
    tag: '1969 to 2008. X-ray galaxies',
    Art: ArtGalaxy,
    text: 'A NASA astrophysicist at Goddard who studied X-rays from elliptical galaxies and the black holes inside them. In 1998 she became the first African American woman to earn an astronomy PhD at the University of Michigan. An American Astronomical Society award for student presenters carries her name.',
    href: 'https://science.gsfc.nasa.gov/attic/wia2009/Dr_Beth_Brown_tribute.html',
    link: 'A tribute from NASA Goddard',
  },
]

function CountCard() {
  const dots = Array.from({ length: 26 })
  return (
    <div className="mt-6 rounded-2xl border border-[#d9a441]/35 bg-[#0b0a10]/80 p-5 md:p-8">
      <h3 className="font-serif text-2xl md:text-3xl">How many? Sources do not agree.</h3>
      <div className="mt-5 flex flex-wrap items-center gap-2" role="img" aria-label="26 dots. 23 are filled and 3 are outlined, showing that counts range from 23 to 26.">
        {dots.map((_, i) => (
          <span
            key={i}
            className="inline-block h-5 w-5 rounded-full md:h-7 md:w-7"
            style={
              i < 23 ? { background: 'radial-gradient(circle at 35% 30%, #fff1c8, #e0a63a 60%, #8a5a14)', boxShadow: '0 0 10px rgba(240,178,76,0.55)' } : { border: '2px dashed #e0a63a', opacity: 0.8 }
            }
          />
        ))}
      </div>
      <p className="mt-4 font-serif text-lg md:text-xl">Counts range from 23 to 26, depending on the source.</p>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-[#f1e6cf]/90">
        <li>One university document counts 23 Black women in the U.S. who hold astronomy PhDs.</li>
        <li>A Scientific American headline says 26 Black women have become astrophysicists in the U.S.</li>
        <li>For a wider frame, Physics Today reports 90 physics PhDs earned by African American women from 1972 to 2017.</li>
      </ul>
      <p className="mt-3 text-xs text-[#f1e6cf]/60">
        The counts are not dated in the sources we found, and the number keeps growing. A list kept by African American Women in Physics is the running record.
      </p>
      <p className="mt-3 text-sm">
        <a href="https://physicstoday.aip.org/online/31335" target="_blank" rel="noopener noreferrer" className="underline decoration-[#e7b95a] underline-offset-4 hover:text-[#e7b95a]">
          Physics Today on the list and the counts
        </a>
      </p>
    </div>
  )
}

function People() {
  return (
    <section className="relative overflow-hidden bg-[#03040a] px-4 py-16 text-[#f1e6cf] md:px-10 md:py-24" aria-labelledby="people-title">
      <img src={`${BASE}stardust.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ mixBlendMode: 'screen', opacity: 0.35 }} />
      <div className="relative mx-auto max-w-6xl">
        <h2 id="people-title" className="max-w-3xl font-serif text-3xl leading-tight md:text-5xl">
          Keeping the record today
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-[#f1e6cf]/80 md:text-base">Each picture shows what the scientist studies. Open the link to hear from her directly.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {PEOPLE.map(({ name, tag, Art, text, href, link }) => (
            <article key={name} className="overflow-hidden rounded-2xl border border-[#d9a441]/30 bg-[#0b0a10]/85">
              <Art />
              <div className="p-5">
                <h3 className="font-serif text-2xl">{name}</h3>
                <p className="mt-0.5 text-sm text-[#e7b95a]">{tag}</p>
                <p className="mt-3 text-sm leading-relaxed text-[#f1e6cf]/90">{text}</p>
                <p className="mt-3 text-sm">
                  <a href={href} target="_blank" rel="noopener noreferrer" className="underline decoration-[#e7b95a] underline-offset-4 hover:text-[#e7b95a]">
                    {link}
                  </a>
                </p>
              </div>
            </article>
          ))}
        </div>
        <CountCard />
        <p className="mx-auto mt-14 max-w-2xl text-center font-serif text-2xl leading-snug md:text-3xl" style={{ textShadow: '0 0 28px rgba(240,170,70,0.35)' }}>
          Who is keeping the record now, and how would you find out?
        </p>
        <p className="mt-10 text-center text-[11px] text-[#f1e6cf]/45">Local test. Card art is original SoveU illustration. No photos of living people are used.</p>
      </div>
    </section>
  )
}

export default function SkyNowStations() {
  return (
    <>
      <ImpactLine />
      <GhanaStation />
      <People />
    </>
  )
}
