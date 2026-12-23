import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { PLACES, CATARACTS, ERAS, GIFTS, ERASURES, LESSONS } from '../../lib/kushData'

/* Nubia and Kush exhibit, first slice (DRAFT, 2026-12-22). Reachable at /museum/kush, not yet linked from the Museum door.
 * Walk upstream: the Nile runs south to north, but Kush's story runs the other way. */

const xAt = (y) => 60 + 12 * Math.sin(y / 38)
const RIVER = (() => {
  let d = ''
  for (let y = 0; y <= 410; y += 6) d += `${y === 0 ? 'M' : 'L'}${xAt(y).toFixed(1)} ${y} `
  return d
})()

function RiverSpine({ active, label }) {
  return (
    <svg viewBox="0 0 150 410" className="h-full w-full" role="img" aria-label={label}>
      <rect x="0" y="0" width="150" height="112" fill="#c9a24b" opacity="0.07" />
      <rect x="0" y="112" width="150" height="298" fill="#4b4f8a" opacity="0.10" />
      <text x="4" y="12" fontSize="11" fill="#e8c874" opacity="0.8">
        Kemet
      </text>
      <text x="4" y="124" fontSize="11" fill="#9fa3e6" opacity="0.9">
        Kush
      </text>
      <path d={RIVER} fill="none" stroke="#1f6f86" strokeWidth="7" strokeLinecap="round" opacity="0.55" />
      <path d={RIVER} fill="none" stroke="#7fd4e6" strokeWidth="1.6" strokeLinecap="round" opacity="0.7" />
      {CATARACTS.map((c) => (
        <g key={c.n} opacity="0.7">
          <line x1={xAt(c.y) - 9} x2={xAt(c.y) + 9} y1={c.y} y2={c.y} stroke="#ece6d8" strokeWidth="1" />
          <text x={xAt(c.y) + 12} y={c.y + 3} fontSize="9" fill="#ece6d8">
            {c.n}
          </text>
        </g>
      ))}
      {PLACES.map((p) => {
        const on = active.includes(p.id)
        return (
          <g key={p.id}>
            <circle cx={xAt(p.y)} cy={p.y} r={on ? 7 : 3.2} fill={on ? '#e8c874' : '#6b6a63'} stroke={on ? '#fff3c4' : 'none'} strokeWidth="1.5" />
            {on && <circle cx={xAt(p.y)} cy={p.y} r="12" fill="none" stroke="#e8c874" strokeOpacity="0.45" />}
            <text x={xAt(p.y) + 16} y={p.y + 3.5} fontSize={on ? 12 : 10} fill={on ? '#f6e7b8' : '#8d8a80'} fontWeight={on ? 700 : 400}>
              {p.name}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function EraCard({ era, index, onVisible }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && onVisible(era.id), { rootMargin: '-35% 0px -55% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [era.id, onVisible])
  const names = PLACES.filter((p) => era.nodes.includes(p.id))
    .map((p) => p.name)
    .join(', ')
  return (
    <article ref={ref} id={era.id} className="scroll-mt-24 rounded-2xl border border-[#d9a441]/25 bg-[#111015]/85 p-4 md:p-6">
      <div className="flex gap-4">
        <div className="hidden h-[430px] w-[160px] shrink-0 sm:block">
          <RiverSpine active={era.nodes} label={`The Nile from Egypt in the north to Kush in the south. Highlighted in this era: ${names}.`} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="mb-3 sm:hidden" aria-label="Places along the Nile, north to south" role="group">
            <p className="mb-1 text-xs text-[#ece6d8]/60">Nile places, north to south. Gold = this era.</p>
            <div className="flex flex-wrap gap-1.5">
              {PLACES.map((p) => (
                <span
                  key={p.id}
                  className={`rounded-full border px-2 py-0.5 text-xs ${era.nodes.includes(p.id) ? 'border-[#e8c874] bg-[#e8c874] font-bold text-[#17110a]' : 'border-[#6b6a63]/60 text-[#8d8a80]'}`}
                >
                  {p.name}
                </span>
              ))}
            </div>
          </div>
          <p className="text-sm text-[#e8c874]">
            {index + 1} of {ERAS.length} · {era.years}
          </p>
          <h3 className="mt-1 font-serif text-2xl leading-tight text-[#f6ecd2] md:text-3xl">{era.title}</h3>
          <p className="mt-3 text-[15px] leading-relaxed text-[#ece6d8]/90">
            <b className="text-[#e8c874]">Where. </b>
            {era.place}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-[#ece6d8]/90">
            <b className="text-[#e8c874]">Who held power. </b>
            {era.power}
          </p>
          {era.img && (
            <figure className="mt-3">
              <img src={era.img.src} alt={era.img.alt} loading="lazy" className="w-full rounded-lg border border-[#d9a441]/25" />
              <figcaption className="mt-1 text-xs text-[#ece6d8]/60">{era.img.cap}</figcaption>
            </figure>
          )}
          <ul className="mt-3 space-y-2 text-[15px] leading-relaxed text-[#ece6d8]/90">
            {era.events.map((e) => (
              <li key={e} className="flex gap-2">
                <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#e8c874]" />
                <span>{e}</span>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-xl border border-[#7478c9]/50 bg-[#14152a]/80 p-3">
            <p className="text-sm font-bold text-[#b9bcff]">Who wrote this record?</p>
            <p className="mt-1 text-[15px] leading-relaxed text-[#e7e8ff]/90">{era.record}</p>
          </div>
        </div>
      </div>
    </article>
  )
}

export default function KushExhibit() {
  const [active, setActive] = useState(ERAS[0].id)
  const heroRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const mapY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%'])
  const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })

  return (
    <main className="min-h-screen bg-[#0b0b0d] text-[#ece6d8]">
      <div className="bg-[#3b2a07] px-4 py-2 text-center text-sm text-[#ffe9a8]">Draft exhibit page. Text is waiting for approval and fact checks, and it is not yet linked from the Museum.</div>

      <section ref={heroRef} className="relative isolate flex min-h-[78vh] items-end overflow-hidden">
        <motion.img
          src="/media/kush/nile-corridor.webp"
          alt="Schematic map of the Nile from Egypt in the north through Nubia and Kush in the south, with the six cataracts numbered."
          className="absolute inset-0 -z-10 h-[125%] w-full object-cover object-center opacity-35"
          style={{ y: mapY }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0b0b0d] via-[#0b0b0d]/80 to-[#0b0b0d]/45" />
        <motion.div className="mx-auto w-full max-w-4xl px-4 pb-10 pt-24 md:pb-16" style={{ y: textY }}>
          <Link to="/museum" className="text-sm text-[#e8c874] underline-offset-4 hover:underline">
            Back to the Museum
          </Link>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-[#fbf0cf] md:text-6xl">Nubia and Kush</h1>
          <p className="mt-3 max-w-2xl text-lg leading-relaxed text-[#f1e6cf] md:text-xl">
            The Nile runs north. This story runs the other way. Walk upstream from Kerma to Meroë, and then to the dam, and notice who wrote each part of the record.
          </p>
          <p className="mt-3 text-sm text-[#ece6d8]/70">Ancient Kemet (modern-day Egypt) and Kush (often called Nubia) were neighbors for thousands of years.</p>
          <button onClick={() => jump('kerma')} className="mt-6 rounded-lg bg-[var(--color-gold)] px-5 py-3 font-bold text-[var(--color-ink-on-gold)]">
            Start the walk
          </button>
        </motion.div>
      </section>

      <section className="sticky top-0 z-20 border-y border-[#d9a441]/25 bg-[#0b0b0d]/95 backdrop-blur-sm" aria-label="Eras">
        <div className="mx-auto flex max-w-4xl gap-2 overflow-x-auto px-3 py-2">
          {ERAS.map((e) => (
            <button
              key={e.id}
              onClick={() => jump(e.id)}
              aria-current={active === e.id ? 'true' : undefined}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${active === e.id ? 'border-[#e8c874] bg-[#e8c874] font-bold text-[#17110a]' : 'border-[#d9a441]/35 text-[#ece6d8]'}`}
            >
              {e.years.replace('About ', '')}
            </button>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl space-y-6 px-3 py-10 md:px-4">
        {ERAS.map((e, i) => (
          <div key={e.id}>
            <EraCard era={e} index={i} onVisible={setActive} />
          </div>
        ))}
        <p className="text-xs text-[#ece6d8]/55">River drawing: real order of places, schematic spacing. Dates are ranges because sources disagree.</p>
      </section>

      <section className="mx-auto max-w-4xl px-3 py-8 md:px-4">
        <h2 className="font-serif text-3xl text-[#fbf0cf] md:text-4xl">What Kush gave the world</h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {GIFTS.map((g) => (
            <div key={g.t} className="rounded-xl border border-[#d9a441]/25 bg-[#111015]/85 p-4">
              <h3 className="font-serif text-xl text-[#e8c874]">{g.t}</h3>
              <p className="mt-1 text-[15px] leading-relaxed">{g.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-3 py-8 md:px-4">
        <h2 className="font-serif text-3xl text-[#fbf0cf] md:text-4xl">How the story was erased</h2>
        <p className="mt-2 max-w-2xl text-[15px] text-[#ece6d8]/85">Erasure was not one event. It happened in many small ways, and each one can be spotted.</p>
        <div className="mt-5 grid gap-3 sm:grid-cols-2">
          {ERASURES.map((g) => (
            <div key={g.t} className="rounded-xl border border-[#7478c9]/45 bg-[#14152a]/80 p-4">
              <h3 className="font-serif text-xl text-[#b9bcff]">{g.t}</h3>
              <p className="mt-1 text-[15px] leading-relaxed text-[#e7e8ff]/90">{g.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-3 py-8 md:px-4">
        <h2 className="font-serif text-3xl text-[#fbf0cf] md:text-4xl">What we can learn</h2>
        <ol className="mt-5 space-y-3">
          {LESSONS.map((l, i) => (
            <li key={l} className="flex gap-3 rounded-xl border border-[#d9a441]/25 bg-[#111015]/85 p-4 text-lg leading-snug">
              <span aria-hidden="true" className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#e8c874] font-bold text-[#17110a]">
                {i + 1}
              </span>
              <span>{l}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-4xl px-3 pb-20 pt-6 md:px-4">
        <div className="rounded-2xl border-2 border-double border-[#e8c874] bg-black p-6 text-center">
          <h2 className="font-serif text-3xl text-[#e8c874]">Rebuild the record</h2>
          <p className="mx-auto mt-2 max-w-xl text-[15px] text-[#ece6d8]/90">Put what you learned to work in The Black Stele Protocol, a game about reading what is missing.</p>
          <Link to="/arcade" className="mt-5 inline-block rounded-lg bg-[var(--color-gold)] px-5 py-3 font-bold text-[var(--color-ink-on-gold)]">
            Go to the Arcade
          </Link>
        </div>
      </section>
    </main>
  )
}
