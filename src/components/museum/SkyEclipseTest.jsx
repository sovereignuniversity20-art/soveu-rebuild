import { useEffect, useMemo, useRef, useState } from 'react'
import SkyIntro from './SkyIntro'
import BannekerStation from './BannekerStation'
import SkyNowStations, { Bridge } from './SkyNowStations'
import TimbuktuStation from './TimbuktuStation'

/* LOCAL TEST of the Sky room (Hero, 2026-12-15). Not linked from anywhere.
 * Order: intro, Banneker 1792, Dendera eclipse, then the modern stations.
 * Dendera: drag the Moon (finger or mouse) into Earth's shadow. When they
 * align the Moon turns copper and the disc on the zodiac glows, then the
 * debate card opens. The slider and the Skip button do the same for keyboard
 * users. All art is in public/media/museum/sky. */

const BASE = '/media/museum/sky/'
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const smooth = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}

const POSITIONS = [
  'In the early 1800s people hoped the zodiac showed the sky at the dawn of time, which might settle old arguments about dates. The claim set off a public fight known as the Dendera Affair.',
  'Later Egyptologists believed it was carved in the Ptolemaic period and shows a general or ideal sky, not one exact night. Neugebauer and Parker placed it in the first century BCE.',
  'In 1995 Aubourg understood it to represent one night. A disc holding an Eye of Horus is read as the total lunar eclipse of 25 September 52 BCE.',
  'Priskin believed that the scene follows the story of Osiris, Isis and Horus, with a full moon at the autumn equinox in 52 BCE. His date lands near Aubourg’s, but he does not fully adopt the eclipse reading. Some of it may be general and some specific.',
  'Rogers interprets the imagery as copying a Mesopotamian zodiac.',
]

export default function SkyEclipseTest() {
  const stage = useRef(null)
  const [size, setSize] = useState({ W: 1000, H: 700 })
  const [target, setTarget] = useState(0) // where the finger wants the Moon, 0 to 1
  const [t, setT] = useState(0) // what is drawn, eased toward target
  const [touched, setTouched] = useState(false)
  const [tilt, setTilt] = useState({ x: 0, y: 0 })
  const drag = useRef(null)
  const reduce = useMemo(() => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches, [])

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const measure = () => setSize({ W: el.clientWidth, H: el.clientHeight })
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  // ease the drawn position toward the finger so it feels smooth but never lags far behind
  useEffect(() => {
    let raf
    const tick = () => {
      setT((cur) => {
        const d = target - cur
        if (reduce || Math.abs(d) < 0.0008) return target
        return cur + d * (drag.current ? 0.5 : 0.14)
      })
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, reduce])

  const { W, H } = size
  const portrait = H > W * 1.05
  const D = portrait ? Math.min(0.52 * W, 0.28 * H) : Math.min(0.34 * H, 0.24 * W)
  const Z = portrait ? Math.min(1.04 * W, 0.56 * H) : Math.min(0.74 * H, 0.5 * W)
  const shadowC = portrait ? [0.5 * W, 0.24 * H] : [0.56 * W, 0.44 * H]
  const moonA = portrait ? [0.14 * W, 0.34 * H] : [0.22 * W, 0.64 * H]
  const zod = portrait ? [0.5 * W, 0.66 * H] : [0.27 * W, 0.52 * H]
  const mx = moonA[0] + (shadowC[0] - moonA[0]) * t
  const my = moonA[1] + (shadowC[1] - moonA[1]) * t

  const align = smooth(0.7, 0.96, t)
  const cardOpen = t > 0.97
  const done = target >= 0.999

  const par = (k) => (reduce ? 'none' : `translate(${tilt.x * k}px, ${tilt.y * k}px)`)
  const box = (cx, cy, size, extra = '') => ({
    position: 'absolute',
    left: cx,
    top: cy,
    width: size,
    height: size,
    transform: `translate(-50%, -50%) ${extra}`,
    pointerEvents: 'none',
  })

  const projectT = (px, py) => {
    const dx = shadowC[0] - moonA[0]
    const dy = shadowC[1] - moonA[1]
    return clamp(((px - moonA[0]) * dx + (py - moonA[1]) * dy) / (dx * dx + dy * dy))
  }
  const onDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    const r = stage.current.getBoundingClientRect()
    drag.current = { ox: e.clientX - r.left - mx, oy: e.clientY - r.top - my }
    setTouched(true)
  }
  const onMove = (e) => {
    if (!drag.current) return
    const r = stage.current.getBoundingClientRect()
    setTarget(projectT(e.clientX - r.left - drag.current.ox, e.clientY - r.top - drag.current.oy))
  }
  const onUp = () => {
    drag.current = null
    setTarget((v) => (v > 0.88 ? 1 : v))
  }

  const hitSize = Math.max(D * 1.25, 120)

  return (
    <>
      <SkyIntro />
      <BannekerStation />

      <section id="dendera" aria-label="Dendera" className="relative bg-[#03040a]">
        <div
          ref={stage}
          className="relative isolate select-none h-[100svh] min-h-[560px] w-full overflow-hidden"
          onPointerMove={(e) => {
            if (e.pointerType === 'mouse') setTilt({ x: (e.clientX / window.innerWidth - 0.5) * -2, y: (e.clientY / window.innerHeight - 0.5) * -2 })
          }}
        >
          <img src={`${BASE}sky-night.webp`} alt="" className="absolute inset-0 h-full w-full object-cover" style={{ transform: `${par(6)} scale(1.04)`, objectPosition: 'center bottom' }} />
          <img
            draggable={false}
            src={`${BASE}stardust.webp`}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
            style={{ mixBlendMode: 'screen', opacity: 0.75, transform: `${par(14)} translateY(${reduce ? 0 : t * -30}px) scale(1.08)` }}
          />

          <img
            draggable={false}
            src={`${BASE}zodiac-ring.webp`}
            alt="The Dendera zodiac, a round carved ceiling with a ring of figures around a central disc of animals and gods."
            style={{ ...box(zod[0], zod[1], Z, par(18)), mixBlendMode: 'screen', opacity: 0.55 + 0.25 * align }}
          />
          <img
            draggable={false}
            src={`${BASE}zodiac-disc.webp`}
            alt=""
            style={{
              ...box(zod[0], zod[1], Z * 0.61, par(18)),
              mixBlendMode: 'screen',
              opacity: Math.min(1, align * 1.1),
              filter: `brightness(${1 + align * 0.8}) drop-shadow(0 0 ${12 + align * 26}px rgba(255,170,70,${0.25 + align * 0.55}))`,
            }}
          />
          {!portrait && (
            <img
              draggable={false}
              src={`${BASE}goddess.webp`}
              alt="The tall figure of a goddess carved beside the zodiac, her arms raised above her head."
              style={{
                position: 'absolute',
                left: '4%',
                top: '50%',
                height: '74%',
                width: 'auto',
                transform: `translateY(-50%) ${par(22)}`,
                mixBlendMode: 'screen',
                opacity: 0.32 + 0.4 * align,
                filter: `drop-shadow(0 0 ${6 + align * 20}px rgba(255,170,70,${0.15 + align * 0.45}))`,
                pointerEvents: 'none',
              }}
            />
          )}

          <img
            draggable={false}
            src={`${BASE}shadow.webp`}
            alt=""
            style={{
              ...box(shadowC[0], shadowC[1], D * 2.1, par(10)),
              mixBlendMode: 'screen',
              opacity: 0.55 + 0.45 * smooth(0.3, 0.7, t),
              WebkitMaskImage: 'radial-gradient(circle, #000 55%, transparent 72%)',
              maskImage: 'radial-gradient(circle, #000 55%, transparent 72%)',
            }}
          />
          <img
            draggable={false}
            src={`${BASE}moon.webp`}
            alt="The full Moon."
            style={{
              ...box(mx, my, D * 1.25, par(14)),
              mixBlendMode: 'screen',
              opacity: 1 - align,
              WebkitMaskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
              maskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
            }}
          />
          <img
            draggable={false}
            src={`${BASE}moon-red.webp`}
            alt="The Moon turned copper red in Earth's shadow."
            style={{
              ...box(mx, my, D * 1.25, par(14)),
              mixBlendMode: 'screen',
              opacity: align,
              WebkitMaskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
              maskImage: 'radial-gradient(closest-side, #000 84%, transparent 100%)',
            }}
          />

          {/* drag handle on the Moon */}
          {!done && (
            <div
              role="presentation"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              style={{ position: 'absolute', left: mx, top: my, width: hitSize, height: hitSize, transform: 'translate(-50%, -50%)', touchAction: 'none', cursor: 'grab', borderRadius: '50%' }}
            >
              {!touched && <span aria-hidden="true" className="sky-ring absolute inset-[8%] rounded-full border-2 border-[#f0c060]" />}
            </div>
          )}

          <img
            draggable={false}
            src={`${BASE}haze.webp`}
            alt=""
            className="absolute inset-x-0 bottom-0 h-[46%] w-full object-cover"
            style={{
              mixBlendMode: 'screen',
              opacity: 0.12 + 0.4 * align,
              transform: par(24),
              WebkitMaskImage: 'linear-gradient(to top, #000 55%, transparent)',
              maskImage: 'linear-gradient(to top, #000 55%, transparent)',
              pointerEvents: 'none',
            }}
          />
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,0.55))', pointerEvents: 'none' }} />

          <style>{`
            @keyframes skyRing { 0% { transform: scale(.85); opacity: .9 } 100% { transform: scale(1.35); opacity: 0 } }
            .sky-ring { animation: skyRing 1.6s ease-out infinite }
            @media (prefers-reduced-motion: reduce) { .sky-ring { animation: none } }
          `}</style>

          <div className="pointer-events-none absolute left-5 top-5 max-w-[78vw] text-[#f1e6cf] md:left-10 md:top-8">
            <p className="font-serif text-2xl md:text-4xl">Dendera, Egypt</p>
            <p className="mt-1 max-w-md text-xs text-[#f1e6cf]/80 md:text-sm">A carved ceiling in the Temple of Hathor. One round symbol on it is read in more than one way.</p>
          </div>
          <p
            className="pointer-events-none absolute bottom-28 left-1/2 w-[86vw] max-w-md -translate-x-1/2 text-center font-serif text-lg text-[#f6ecd6] md:bottom-24 md:text-xl"
            style={{ opacity: touched ? 0 : 1, transition: 'opacity .5s', textShadow: '0 2px 12px #000' }}
          >
            Drag the Moon into Earth’s shadow
          </p>

          <div className="absolute inset-x-5 bottom-14 mx-auto flex max-w-xl items-center gap-3 text-xs text-[#f1e6cf] md:bottom-10">
            <label htmlFor="eclipse-p" className="shrink-0">
              Moon
            </label>
            <input
              id="eclipse-p"
              type="range"
              min="0"
              max="100"
              value={Math.round(target * 100)}
              onChange={(e) => setTarget(Number(e.target.value) / 100)}
              className="w-full accent-[#d9a441]"
              aria-valuetext={align > 0.5 ? 'Aligned. The Moon is in the shadow.' : 'Moving toward the shadow'}
            />
            <button
              type="button"
              onClick={() => {
                setTouched(true)
                setTarget(target > 0.5 ? 0 : 1)
              }}
              className="shrink-0 rounded border border-[#f1e6cf]/40 px-2 py-1"
            >
              {target > 0.5 ? 'Reset' : 'Skip'}
            </button>
          </div>

          <aside
            aria-label="What is this symbol?"
            className="absolute bottom-20 left-3 right-3 max-h-[54%] overflow-y-auto rounded-xl border border-[#d9a441]/40 bg-[#0b0a10]/95 p-4 text-[#f1e6cf] md:bottom-auto md:left-auto md:right-8 md:top-[14%] md:max-h-[72%] md:w-[26rem] md:p-6"
            style={{
              opacity: cardOpen ? 1 : 0,
              transform: cardOpen ? 'none' : 'translateY(16px)',
              transition: reduce ? 'none' : 'opacity .6s, transform .6s',
              pointerEvents: cardOpen ? 'auto' : 'none',
            }}
          >
            <h2 className="font-serif text-xl md:text-2xl">What is this symbol?</h2>
            <p className="mt-1 font-semibold text-[#e7b95a]">A disc on the Dendera zodiac that has been interpreted multiple ways</p>
            <div className="mt-2 space-y-2 text-sm leading-relaxed text-[#f1e6cf]/85">
              <p>A zodiac is a band of constellations along the path the Sun, Moon and planets seem to travel across the sky. People use it to tell the seasons and to track the wanderers.</p>
              <p>
                Dendera is a temple town on the Nile in Upper Egypt, north of Luxor. The temple belongs to Hathor, goddess of the sky. This zodiac was carved on the ceiling of a small chapel on its
                roof, in the last years of Ptolemaic rule in Ancient Kemet (modern-day Egypt). French agents sawed it out in 1820 and 1821, and it now hangs in the Louvre. A copy fills its place.
              </p>
              <p>It matters because it is one of the clearest records of Kemetic sky-watching, and because Europe argued for decades over how old it was and who it belonged to.</p>
            </div>

            <p className="mt-3 text-sm font-semibold text-[#e7b95a]">The readings</p>
            <ol className="mt-1 space-y-3 text-sm leading-relaxed">
              {POSITIONS.map((x) => (
                <li key={x.slice(0, 24)}>{x}</li>
              ))}
            </ol>
            <p className="mt-4 text-sm italic text-[#f1e6cf]/90">Which reading would you test, and what evidence would change your mind?</p>
          </aside>

          <p className="absolute bottom-2 left-3 right-3 text-center text-[10px] text-[#f1e6cf]/50">
            Zodiac engraving: Description de l&rsquo;Egypte, 1822 (public domain). Sky, Moon and shadow art: AI-assisted art by SoveU, made with Midjourney.
          </p>
        </div>
      </section>

      <Bridge>Dendera’s sky was carved in stone. In Timbuktu, scholars kept theirs on paper, copied by hand and handed down in family libraries.</Bridge>
      <TimbuktuStation />
      <SkyNowStations />
    </>
  )
}
