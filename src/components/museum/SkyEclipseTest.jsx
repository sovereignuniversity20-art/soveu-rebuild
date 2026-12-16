import { useEffect, useMemo, useRef, useState } from 'react'
import SkyNowStations from './SkyNowStations'

/* LOCAL TEST of the Sky room eclipse station (Hero, 2026-12-15). Not linked
 * from anywhere. Scroll (or drag the slider) moves the Moon into Earth's
 * shadow. When they align the Moon turns copper and the disc on the Dendera
 * zodiac glows. The debate card opens after the alignment.
 * Layers (back to front): night sky, star dust, zodiac ring, disc glow,
 * shadow, moon, copper moon, haze. All art is in public/media/museum/sky. */

const BASE = '/media/museum/sky/'
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

const POSITIONS = [
  {
    who: 'Early 1800s',
    text: 'People hoped the zodiac showed the sky at the dawn of time, which might settle old arguments about dates. The claim set off a public fight known as the Dendera Affair.',
  },
  { who: 'Later Egyptology', text: 'It was carved in the Ptolemaic period and shows a general or ideal sky, not one exact night. Neugebauer and Parker placed it in the first century BCE.' },
  { who: 'Aubourg, 1995', text: 'It records one night. A disc holding an Eye of Horus is read as the total lunar eclipse of 25 September 52 BCE.' },
  {
    who: 'Priskin',
    text: 'The scene follows the story of Osiris, Isis and Horus, with a full moon at the autumn equinox in 52 BCE. His date lands near Aubourg’s, but he does not fully adopt the eclipse reading. Some of it may be general and some specific.',
  },
  { who: 'Rogers', text: 'The imagery copies a Mesopotamian zodiac.' },
]

export default function SkyEclipseTest() {
  const wrap = useRef(null)
  const [p, setP] = useState(0)
  const [portrait, setPortrait] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const reduce = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, [])

  useEffect(() => {
    const onScroll = () => {
      const el = wrap.current
      if (!el) return
      const r = el.getBoundingClientRect()
      const span = el.offsetHeight - window.innerHeight
      setP(clamp(-r.top / span))
    }
    const onResize = () => {
      setPortrait(window.innerHeight > window.innerWidth * 1.05)
      onScroll()
    }
    onResize()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const goTo = (v) => {
    const el = wrap.current
    const span = el.offsetHeight - window.innerHeight
    window.scrollTo({ top: el.offsetTop + v * span, behavior: reduce ? 'auto' : 'smooth' })
  }

  const t = smooth(0, 0.7, p)
  const align = smooth(0.62, 0.78, p)
  const cardOpen = p > 0.84
  const hint = 1 - smooth(0.02, 0.12, p)

  // Layout, in percent of the stage. Landscape: eclipse on the right, zodiac left. Portrait: eclipse on top.
  const L = portrait
    ? { shadow: [50, 24], moonA: [14, 34], zod: [50, 66], D: 'min(52vw, 28vh)', Z: 'min(104vw, 56vh)' }
    : { shadow: [56, 44], moonA: [22, 64], zod: [27, 52], D: 'min(34vh, 24vw)', Z: 'min(74vh, 50vw)' }
  const mx = L.moonA[0] + (L.shadow[0] - L.moonA[0]) * t
  const my = L.moonA[1] + (L.shadow[1] - L.moonA[1]) * t
  const par = (k) => (reduce ? 'none' : `translate(${tilt.x * k}px, ${tilt.y * k}px)`)
  const place = (cx, cy, size, extra = '') => ({ position: 'absolute', left: `${cx}%`, top: `${cy}%`, width: size, height: size, transform: `translate(-50%, -50%) ${extra}`, pointerEvents: 'none' })

  return (
    <>
      <div ref={wrap} style={{ height: '480vh', background: '#03040a' }}>
        <div
          className="sticky top-0 h-screen w-full overflow-hidden"
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse') setTilt({ x: (e.clientX / window.innerWidth - 0.5) * -2, y: (e.clientY / window.innerHeight - 0.5) * -2 })
          }}
        >
          <img src={`${BASE}sky-night.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ transform: `${par(6)} scale(1.04)`, objectPosition: 'center bottom' }} />
          <img
            src={`${BASE}stardust.webp`}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={{ mixBlendMode: 'screen', opacity: 0.75, transform: `${par(14)} translateY(${reduce ? 0 : p * -40}px) scale(1.08)` }}
          />

          {/* Dendera zodiac, cut from the 1822 engraving plate */}
          <img
            src={`${BASE}zodiac-ring.webp`}
            alt="The Dendera zodiac, a round carved ceiling with a ring of figures around a central disc of animals and gods."
            style={{ ...place(L.zod[0], L.zod[1], L.Z, par(18)), mixBlendMode: 'screen', opacity: 0.55 + 0.25 * align }}
          />
          <img
            src={`${BASE}zodiac-disc.webp`}
            alt=""
            style={{
              ...place(L.zod[0], L.zod[1], `calc(${L.Z} * 0.61)`, par(18)),
              mixBlendMode: 'screen',
              opacity: align,
              filter: `brightness(${1 + align * 0.8}) drop-shadow(0 0 ${12 + align * 26}px rgba(255,170,70,${0.25 + align * 0.55}))`,
            }}
          />

          {/* The standing goddess from the same plate (landscape only) */}
          {!portrait && (
            <img
              src={`${BASE}goddess.webp`}
              alt="The tall figure of a goddess carved beside the zodiac, her arms raised above her head."
              style={{
                position: 'absolute',
                left: '4%',
                top: '50%',
                height: '74vh',
                width: 'auto',
                transform: `translateY(-50%) ${par(22)}`,
                mixBlendMode: 'screen',
                opacity: 0.32 + 0.4 * align,
                filter: `drop-shadow(0 0 ${6 + align * 20}px rgba(255,170,70,${0.15 + align * 0.45}))`,
                pointerEvents: 'none',
              }}
            />
          )}

          {/* Earth's shadow, then the Moon moving into it */}
          <img
            src={`${BASE}shadow.webp`}
            alt=""
            style={{
              ...place(L.shadow[0], L.shadow[1], `calc(${L.D} * 2.1)`, par(10)),
              mixBlendMode: 'screen',
              opacity: 0.55 + 0.45 * smooth(0.3, 0.7, p),
              WebkitMaskImage: 'radial-gradient(circle, #000 55%, transparent 72%)',
              maskImage: 'radial-gradient(circle, #000 55%, transparent 72%)',
            }}
          />
          <img
            src={`${BASE}moon.webp`}
            alt="The full Moon."
            style={{
              ...place(mx, my, `calc(${L.D} * 1.25)`, par(14)),
              mixBlendMode: 'screen',
              opacity: 1 - align,
              WebkitMaskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
              maskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
            }}
          />
          <img
            src={`${BASE}moon-red.webp`}
            alt="The Moon turned copper red in Earth's shadow."
            style={{
              ...place(mx, my, `calc(${L.D} * 1.25)`, par(14)),
              mixBlendMode: 'screen',
              opacity: align,
              WebkitMaskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
              maskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
            }}
          />

          <img
            src={`${BASE}haze.webp`}
            alt=""
            className="absolute inset-x-0 bottom-0 h-[46%] w-full object-cover"
            style={{
              mixBlendMode: 'screen',
              opacity: 0.12 + 0.4 * align,
              transform: par(24),
              WebkitMaskImage: 'linear-gradient(to top, #000 55%, transparent)',
              maskImage: 'linear-gradient(to top, #000 55%, transparent)',
            }}
          />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))', pointerEvents: 'none' }} />

          {/* Title and hint */}
          <div className="absolute left-5 top-5 max-w-[70vw] text-[#f1e6cf] md:left-10 md:top-8">
            <p className="font-serif text-2xl md:text-4xl">Align the eclipse</p>
            <p className="mt-1 text-xs text-[#f1e6cf]/70 md:text-sm">Local test. Draft copy, awaiting approval.</p>
          </div>
          <p className="absolute bottom-24 left-1/2 -translate-x-1/2 text-center text-sm text-[#f1e6cf]" style={{ opacity: hint }}>
            Scroll to move the Moon into Earth&rsquo;s shadow
          </p>

          {/* Keyboard and reduced-motion control */}
          <div className="absolute inset-x-5 bottom-14 mx-auto flex max-w-xl items-center gap-3 text-xs text-[#f1e6cf] md:bottom-10">
            <label htmlFor="eclipse-p" className="shrink-0">
              Moon
            </label>
            <input
              id="eclipse-p"
              type="range"
              min="0"
              max="100"
              value={Math.round(p * 100)}
              onChange={(e) => goTo(Number(e.target.value) / 100)}
              className="w-full accent-[#d9a441]"
              aria-valuetext={align > 0.5 ? 'Aligned. The Moon is in the shadow.' : 'Moving toward the shadow'}
            />
            <button type="button" onClick={() => goTo(p > 0.5 ? 0 : 0.9)} className="shrink-0 rounded border border-[#f1e6cf]/40 px-2 py-1">
              {p > 0.5 ? 'Reset' : 'Skip'}
            </button>
          </div>

          {/* Debate card, opens after the alignment */}
          <aside
            aria-label="What is this symbol?"
            className="absolute bottom-20 left-3 right-3 max-h-[54vh] overflow-y-auto rounded-xl border border-[#d9a441]/40 bg-[#0b0a10]/90 p-4 text-[#f1e6cf] backdrop-blur md:bottom-auto md:left-auto md:right-8 md:top-[14vh] md:max-h-[72vh] md:w-[26rem] md:p-6"
            style={{
              opacity: cardOpen ? 1 : 0,
              transform: cardOpen ? 'none' : 'translateY(16px)',
              transition: reduce ? 'none' : 'opacity .6s, transform .6s',
              pointerEvents: cardOpen ? 'auto' : 'none',
            }}
          >
            <h2 className="font-serif text-xl md:text-2xl">What is this symbol?</h2>
            <p className="mt-1 text-sm text-[#f1e6cf]/75">A disc on the Dendera zodiac has been read in more than one way. Here is the range.</p>
            <ol className="mt-3 space-y-3 text-sm leading-relaxed">
              {POSITIONS.map((x) => (
                <li key={x.who}>
                  <span className="font-semibold text-[#e7b95a]">{x.who}.</span> {x.text}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm italic text-[#f1e6cf]/90">Which reading would you test, and what evidence would change your mind?</p>
          </aside>

          <p className="absolute bottom-2 left-3 right-3 text-center text-[10px] text-[#f1e6cf]/50">
            Zodiac engraving: Description de l&rsquo;Egypte, 1822 (public domain). Sky, Moon and shadow art: AI-assisted art by Hero, made with Midjourney.
          </p>
        </div>
      </div>
      <SkyNowStations />
    </>
  )
}
