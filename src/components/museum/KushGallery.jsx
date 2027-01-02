import { useEffect, useRef, useState } from 'react'
import Editorial from '../classroom/Editorial'
import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ART, STATUES } from '../../lib/kushData'
import { PhotoFrame } from './MuseumGallery'
import KushPyramid from './KushPyramid'

/* The Nubia and Kush showroom: an open courtyard at night. Walk it sideways (drag, scroll, arrows). It holds objects only.
 * Every object opens a close look, and from there its own chapter of the story. DRAFT copy for Hero's approval. */

const GOLD = '#f0b24c'
const serif = 'font-serif font-semibold leading-[1.05] tracking-tight'
const ALL = [...ART, ...STATUES]
const art = (id) => ALL.find((a) => a.id === id)
const story = (at) => `/museum/kush/story?at=${at}`

/* Turn an object: drag sideways to move through its real photo views. One-view objects get a zoom lens instead. */
function Viewer({ item, onClose, onStory }) {
  const views = item.views
  const [i, setI] = useState(0)
  const [lens, setLens] = useState(null)
  const start = useRef(null)
  const multi = views.length > 1
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') onClose()
      if (multi && e.key === 'ArrowRight') setI((v) => (v + 1) % views.length)
      if (multi && e.key === 'ArrowLeft') setI((v) => (v - 1 + views.length) % views.length)
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [multi, onClose, views.length])
  const down = (e) => {
    start.current = { x: e.clientX, i }
  }
  const move = (e) => {
    if (multi && start.current && e.buttons !== 0) {
      const step = Math.round((e.clientX - start.current.x) / 70)
      setI((((start.current.i - step) % views.length) + views.length) % views.length)
    }
    if (!multi) {
      const r = e.currentTarget.getBoundingClientRect()
      setLens({ x: e.clientX - r.left, y: e.clientY - r.top, px: ((e.clientX - r.left) / r.width) * 100, py: ((e.clientY - r.top) / r.height) * 100, w: r.width, h: r.height })
    }
  }
  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto bg-[#0b0705] text-[#f1e3c6]" role="dialog" aria-modal="true" aria-label={item.t}>
      <div className="mx-auto flex min-h-full max-w-5xl flex-col gap-5 px-5 py-6 md:grid md:grid-cols-[1.2fr_1fr] md:items-center md:gap-10 md:px-10">
        <div className="relative">
          <div
            data-noswipe
            className="relative flex h-[46vh] items-center justify-center md:h-[70vh]"
            style={{ touchAction: multi ? 'pan-y' : 'none', cursor: multi ? 'ew-resize' : 'zoom-in' }}
            onPointerDown={down}
            onPointerMove={move}
            onPointerLeave={() => setLens(null)}
            onPointerUp={() => (start.current = null)}
          >
            <div className="pointer-events-none absolute inset-0" style={{ background: 'radial-gradient(ellipse at 50% 55%, rgba(240,178,76,.22), transparent 62%)' }} />
            {views.map((v, k) => (
              <img
                key={v}
                src={v}
                alt={`${item.t}, view ${k + 1} of ${views.length}`}
                draggable={false}
                className="absolute max-h-full max-w-full select-none object-contain drop-shadow-[0_26px_34px_rgba(0,0,0,.65)]"
                style={{ opacity: k === i ? 1 : 0, transition: 'opacity .25s' }}
              />
            ))}
            {!multi && lens && (
              <span
                className="pointer-events-none absolute h-[150px] w-[150px] rounded-full border-2 shadow-xl"
                style={{
                  left: lens.x - 75,
                  top: lens.y - 75,
                  borderColor: GOLD,
                  backgroundImage: `url(${views[0]})`,
                  backgroundRepeat: 'no-repeat',
                  backgroundSize: '320% auto',
                  backgroundPosition: `${lens.px}% ${lens.py}%`,
                  backgroundColor: '#0b0705',
                }}
              />
            )}
          </div>
          <p className="mt-1 text-center text-xs text-[#f1e3c6]/65">
            {multi ? `View ${i + 1} of ${views.length}. Drag sideways or use the arrows to turn it.` : 'Move over the picture to look closer.'}
          </p>
          {multi && (
            <div className="mt-2 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous view"
                onClick={() => setI((v) => (v - 1 + views.length) % views.length)}
                className="h-[44px] w-[44px] rounded-full border border-[#c9a24b]/60 text-lg"
              >
                ‹
              </button>
              <button type="button" aria-label="Next view" onClick={() => setI((v) => (v + 1) % views.length)} className="h-[44px] w-[44px] rounded-full border border-[#c9a24b]/60 text-lg">
                ›
              </button>
            </div>
          )}
        </div>
        <div>
          <p className="text-sm" style={{ color: GOLD }}>
            {item.kind}. {item.when}
          </p>
          <h2 className={`${serif} mt-1 text-[clamp(1.9rem,4.6vw,3.2rem)]`}>{item.t}</h2>
          <p className="mt-3 text-[15px] leading-relaxed">{item.what}</p>
          <p className="mt-3 border-l-4 pl-4 font-serif text-lg italic leading-snug" style={{ borderColor: GOLD }}>
            {item.why}
          </p>
          <p className="mt-3 text-xs text-[#f1e3c6]/65">
            {item.where} {item.license}.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onStory(item.era)}
              className="inline-flex min-h-[44px] items-center rounded-full px-6 text-sm font-semibold text-[#120b07]"
              style={{ background: GOLD }}
            >
              See it in the story
            </button>
            <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-5 text-sm">
              See the real object
            </a>
            <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-5 text-sm">
              Back to the room
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* DRAFT copy for Hero's approval. Every claim is from the sources listed at the bottom of the panel. */
const WEALTH = [
  {
    h: 'What Nubia had',
    t: 'Nubia sat on gold fields in its deserts, on the Nile road between inner Africa and the north, and on grazing land for great herds of cattle. Ancient Kemet (modern-day Egypt) wanted its gold, ivory, ebony, incense, ostrich feathers and animal skins, and had wanted them since the Old Kingdom. Some scholars think the name Nubia comes from the Egyptian word for gold, though that is not certain.',
  },
  {
    h: 'How Kerma held the road',
    t: 'Kerma stood where river and desert routes met, so its rulers could watch the goods pass and set the terms. Some archaeologists think they used their gold as leverage. Kerma grew strong enough to rival Kemet, and traded at Thebes beside the Hyksos until Ahmose drove the Hyksos out and marched south.',
  },
  {
    h: 'What Kemet took',
    t: 'After about 1500 BCE the New Kingdom ruled Nubia directly. A viceroy called the King\u2019s Son of Kush governed it, watched over the gold lands and collected the yearly inw, a word usually translated as tribute. Huy, viceroy under Tutankhamun, had the parade of gold rings, ivory and ebony painted on his tomb wall. Scholars also record captives and enslaved people moving north from Nubia. The gold fields were harsh: a stela of Ramesses II near Wadi Allaqi tells of digging a well for the gold laborers.',
  },
  {
    h: 'How Kemet told it',
    t: 'Egyptian art shows Nubians kneeling with gifts, and Egyptian texts call Kush wretched. That is the view of the rulers, and some scholars now read that word more carefully. Nubian elites lived inside that rule in more than one way. Prince Hekanefer is painted in Nubian dress in Huy\u2019s tomb, yet his own tomb is in the Egyptian style. Scholar Stuart Tyson Smith finds that open rebellion was rare and that a new blended Nubian identity grew.',
  },
  {
    h: 'How Kush took its power back',
    t: 'When the New Kingdom fell, Kush ruled itself again, and its kings later ruled Kemet as the 25th Dynasty. At Meroë, Kush grew rich from iron, farming and trade, with routes to the Red Sea, and it supplied elephants to Kemet\u2019s Ptolemaic rulers. In 23 BCE a Kushite attack on Roman Egypt brought a Roman invasion, and a treaty in 22 BCE, made in the time of Queen Amanirenas, ended the war.',
  },
  {
    h: 'What scholars still argue about',
    t: 'Tribute can mean a gift, a tax or a trade. Egyptian texts call it tribute, but most of the Meroitic language cannot yet be read, so Kush has left less writing to answer them. How much was fair exchange and how much was force is still debated, and Kemet\u2019s version is simply easier to find than Nubia\u2019s.',
  },
]
const WEALTH_SOURCES = [
  ['OpenStax, The Kingdom of Kush', 'https://openstax.org/books/world-history-volume-1/pages/9-3-the-kingdom-of-kush'],
  ['World History Encyclopedia, Kush', 'https://www.worldhistory.org/kush/'],
  ['World History Encyclopedia, Meroë', 'https://www.worldhistory.org/meroe/'],
  ['Klemm, Klemm and Murr, Gold of the Pharaohs', 'https://personal.utdallas.edu/~rjstern/egypt/PDFs/CE Desert/KlemmAU.JAES01.pdf'],
  ['Wadi Allaqi', 'https://www.Wikipedia.org/wiki/Wadi_Allaqi'],
  ['Amenhotep called Huy', 'https://en.wikipedia.org/wiki/Amenhotep_called_Huy'],
  ['Institute for the Study of Ancient Cultures, Egyptians see Nubians as subjects', 'https://isac.uchicago.edu/node/2812'],
  ['Stuart Tyson Smith, The Nubian Experience of Egyptian Domination', 'https://academic.oup.com/edited-volume/35472/chapter/303801883'],
  ['Meroë, Wikipedia', 'https://en.wikipedia.com/wiki/Meroe'],
]
const MOTION = 'AI-assisted art by SoveU, made with Midjourney and animated with Midjourney video. Art, not a record.'
const WEALTH_MEDIA = [
  {
    layout: 'split',
    src: '/media/kush/motion/feathers-fan.webp',
    video: { src: '/media/kush/motion/feathers-fan.mp4', poster: '/media/kush/motion/feathers-fan.webp' },
    alt: 'A moving picture of an imagined Nubian woman in beaded jewelry holding a fan of feathers at dusk.',
    caption: 'An imagined scholar with a feather fan. Ostrich feathers were among Nubia\u2019s goods.',
    credit: { text: MOTION },
  },
  {
    layout: 'bleed',
    src: '/media/kush/motion/donkeys-tower.webp',
    video: { src: '/media/kush/motion/donkeys-tower.mp4', poster: '/media/kush/motion/donkeys-tower.webp' },
    alt: 'A moving picture of a line of donkeys walking along a dusty road past an imagined mud-brick tower.',
    caption: 'An imagined donkey caravan on a desert road.',
    credit: { text: MOTION },
  },
  {
    layout: 'bleed',
    src: '/media/kush/motion/barge-night.webp',
    video: { src: '/media/kush/motion/barge-night.mp4', poster: '/media/kush/motion/barge-night.webp' },
    alt: 'A moving picture of ropes swaying on an imagined river barge at night, with lamplit tents on the shore under the stars.',
    caption: 'An imagined river barge at night, with lamplight on the shore.',
    credit: { text: MOTION },
  },
  {
    layout: 'split',
    flip: true,
    src: '/media/kush/motion/scholar-wall.webp',
    video: { src: '/media/kush/motion/scholar-wall.mp4', poster: '/media/kush/motion/scholar-wall.webp' },
    alt: 'A moving picture of an imagined scholar sitting by an ancient mud-brick wall under a starry sky.',
    caption: 'An imagined scholar by an old wall, reading the record.',
    credit: { text: MOTION },
  },
  {
    layout: 'split',
    src: '/media/kush/motion/regalia-portrait.webp',
    alt: 'A close portrait of an imagined Kushite ruler in a beaded crown, gold earrings and layered gold collars.',
    caption: 'An imagined Kushite ruler in royal dress. A portrait of the idea, not of a known person.',
    credit: { text: 'AI-assisted art by SoveU, made with Midjourney. Art, not a record.' },
  },
  {
    layout: 'bleed',
    src: '/media/kush/motion/plume.webp',
    video: { src: '/media/kush/motion/plume.mp4', poster: '/media/kush/motion/plume.webp' },
    alt: 'A moving picture of an imagined woman in a gold collar with white plumes drifting past her face.',
    caption: 'Plumes drifting in lamplight.',
    credit: { text: MOTION },
  },
]
function WealthInline({ text }) {
  return <>{text}</>
}
function WealthViewer({ onClose, onStory }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div className="fixed inset-0 z-[90] overflow-y-auto overflow-x-hidden bg-[#0b0705] text-[#f1e3c6]" role="dialog" aria-modal="true" aria-label="Nubia and the Wealth of Africa">
      <div className="mx-auto max-w-3xl px-5 py-6 md:px-8">
        <p className="text-sm" style={{ color: GOLD }}>
          Draft for approval
        </p>
        <h2 className={`${serif} mt-1 text-[clamp(1.9rem,4.6vw,3rem)]`}>Nubia and the Wealth of Africa</h2>
        <p className="mt-3 text-[15px] leading-relaxed">
          For thousands of years gold, ivory, ebony, incense, cattle and people moved north up the Nile from Nubia and the lands beyond it. Who gained from that wealth depends on who is telling the
          story, so here are the sides.
        </p>
      </div>
      <div className="mx-auto max-w-5xl px-5 md:px-8" style={{ '--ink': '#0b0705' }}>
        <Editorial
          Inline={WealthInline}
          block={{
            layout: 'bleed',
            src: '/media/kush/motion/hand-raised.webp',
            video: { src: '/media/kush/motion/hand-raised.mp4', poster: '/media/kush/motion/hand-raised.webp' },
            alt: 'A moving picture of an imagined scholar with star-dot makeup looking at the viewer, raising a hand toward the camera.',
            kicker: 'The Nile road',
            headline: 'Who held the wealth?',
            deck: 'Gold, ivory, ebony and incense moved north from Nubia. Who gained depends on who tells it.',
            paragraphs: [],
            credit: { text: MOTION },
            accent: GOLD,
          }}
        />
        {WEALTH.map((w, i) => (
          <Editorial
            key={w.h}
            Inline={WealthInline}
            block={{ ...WEALTH_MEDIA[i], kicker: `Nubia and the Wealth of Africa \u00b7 ${i + 1} of ${WEALTH.length}`, headline: w.h, paragraphs: [w.t], accent: GOLD }}
          />
        ))}
      </div>
      <div className="mx-auto max-w-3xl px-5 md:px-8">
        <details className="mt-8 text-[13px] text-[#f1e3c6]/80">
          <summary className="min-h-[44px] cursor-pointer py-2">Sources</summary>
          <ul className="list-disc space-y-1 pl-5">
            {WEALTH_SOURCES.map(([n, u]) => (
              <li key={u}>
                <a href={u} target="_blank" rel="noopener noreferrer" className="underline">
                  {n}
                </a>
              </li>
            ))}
          </ul>
        </details>
        <div className="mt-6 flex flex-wrap gap-3 pb-8">
          <button type="button" onClick={() => onStory('empire')} className="inline-flex min-h-[44px] items-center rounded-full px-6 text-sm font-semibold text-[#120b07]" style={{ background: GOLD }}>
            See it in the story
          </button>
          <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-5 text-sm">
            Back to the room
          </button>
        </div>
      </div>
    </div>
  )
}

function PyramidViewer({ onClose, onStory }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])
  return (
    <div
      className="fixed inset-0 z-[90] overflow-y-auto text-[#f1e3c6]"
      style={{ background: 'linear-gradient(180deg,#0f2a4a 0%,#1d3f66 40%,#6a3a1c 85%,#120b07 100%)' }}
      role="dialog"
      aria-modal="true"
      aria-label="A Meroë pyramid, in 3D"
    >
      <div className="mx-auto flex min-h-full max-w-5xl flex-col gap-4 px-5 py-6 md:grid md:grid-cols-[1.1fr_1fr] md:items-center md:gap-10 md:px-10">
        <KushPyramid size={window.innerWidth < 700 ? 150 : 230} />
        <div>
          <p className="text-sm" style={{ color: GOLD }}>
            Scaled model. Meroë, Sudan
          </p>
          <h2 className={`${serif} mt-1 text-[clamp(1.9rem,4.6vw,3.2rem)]`}>A pyramid built to climb, not to sprawl</h2>
          <p className="mt-3 text-[15px] leading-relaxed">
            Meroë&#39;s pyramids are narrow and steep, about 70 degrees on the sides, and 6 to 30 meters tall. The Great Pyramid of Giza stood about 147 meters tall, with sides under 52 degrees. Each
            Meroë pyramid has a small chapel on its east face, where offerings were made.
          </p>
          <p className="mt-3 border-l-4 pl-4 font-serif text-lg italic leading-snug" style={{ borderColor: GOLD }}>
            Kush raised well over 200 pyramids, roughly twice Egypt&#39;s count. Sources give different totals, from about 180 to about 255.
          </p>
          <svg viewBox="0 0 300 120" className="mt-4 w-full max-w-sm" role="img" aria-label="Silhouettes of a Giza pyramid and a Meroë pyramid, drawn to the same scale">
            <polygon points="10,110 120,110 65,10" fill="#8a5a30" opacity=".5" />
            <polygon points="170,110 181,110 175.5,92" fill="none" />
            <polygon points="190,110 211,110 200.5,80" fill="#e8892f" />
            <text x="65" y="104" textAnchor="middle" fontSize="8" fill="#f1e3c6">
              Giza, 147 m
            </text>
            <text x="230" y="104" textAnchor="start" fontSize="8" fill="#f1e3c6">
              Meroë, up to 30 m
            </text>
          </svg>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onStory('meroe')}
              className="inline-flex min-h-[44px] items-center rounded-full px-6 text-sm font-semibold text-[#120b07]"
              style={{ background: GOLD }}
            >
              See it in the story
            </button>
            <button type="button" onClick={onClose} className="inline-flex min-h-[44px] items-center rounded-full border border-[#c9a24b]/60 px-5 text-sm">
              Back to the room
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const STANDS = {
  'granite-front': { ar: 1294 / 330, feet: 0.1 },
  'granite-angle': { ar: 1298 / 467, feet: 0.22 },
  column: { ar: 292 / 1445, feet: 0.025 },
  carved: { ar: 1143 / 270, feet: 0.1 },
}
const ERAS_ROOM = [
  { id: 'kerma', name: 'Kerma', years: 'about 2450 to 1500 BCE' },
  { id: 'empire', name: 'Egypt rules Nubia', years: 'about 1550 to 1070 BCE' },
  { id: 'napata', name: 'Napata', years: 'about 780 to 663 BCE' },
  { id: 'meroe', name: 'Meroë', years: 'about 590 BCE to 350 CE' },
]
/* in walking order: down the river, forward in time */
const STATIONS = [
  { id: 'plaque', kind: 'plaque', w: 400 },
  { id: 'senwosret', kind: 'podium', era: 'kerma', stand: 'column', sw: 84, oh: 150, label: 'Senwosret III', sub: 'Egypt builds forts in Nubia', w: 330 },
  { id: 'beaker', kind: 'case', era: 'kerma', oh: 125, label: 'Kerma beaker', sub: 'Black rim, red body', w: 300 },
  { id: 'necklace', kind: 'case', era: 'kerma', oh: 150, label: 'Kerma necklace', sub: 'Blue-green beads', w: 300 },
  { id: 'wealth', kind: 'mural', era: 'empire', label: 'Nubia and the Wealth of Africa', sub: 'Who held it, who took it. Tap to read.', w: 520 },
  { id: 'thutmose', kind: 'podium', era: 'empire', stand: 'granite-angle', sw: 230, oh: 330, label: 'Thutmose III', sub: 'Egypt holds Nubia to the Fourth Cataract', w: 380 },
  { id: 'bowl', kind: 'case', era: 'empire', oh: 90, label: 'Kerma ware bowl', sub: 'Three views. Turn it.', w: 300 },
  { id: 'lion', kind: 'podium', era: 'napata', stand: 'granite-front', sw: 380, oh: 195, label: 'Lion of Amenhotep III', sub: 'Moved to Jebel Barkal by a Kushite king', w: 470 },
  { id: 'pyramid', kind: 'pyramid', era: 'meroe', label: 'A Meroë pyramid', sub: 'Turn it all the way around', w: 400 },
  { id: 'relief', kind: 'wall', era: 'meroe', label: 'Tomb relief of a king', sub: 'Amanitenmemide, with Isis behind him', w: 400 },
  { id: 'jar', kind: 'case', era: 'meroe', oh: 150, label: 'Meroitic jar', sub: 'A winged sun disc', w: 300 },
  { id: 'cup', kind: 'case', era: 'meroe', oh: 100, label: 'Meroitic cup', sub: 'Four views. Turn it.', w: 340 },
]
let X = 90
STATIONS.forEach((st) => {
  st.x = X
  X += st.w + 40
})
const WORLD = X + 60

const rnd = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return v - Math.floor(v)
}

/* a wide picture repeated along a looping layer. One loop holds m tiles (m is even, every other one mirrored), so the end meets the start. */
function Tiled({ src, h, period, view }) {
  const [ar, setAr] = useState(0)
  useEffect(() => {
    const im = new Image()
    im.onload = () => setAr(im.naturalWidth / im.naturalHeight)
    im.src = src
  }, [src])
  if (!ar) return null
  const m = Math.max(2, 2 * Math.round(period / (h * ar) / 2))
  const tw = period / m
  const n = m + Math.ceil(view / tw) + 1
  return (
    <div className="absolute bottom-0 left-0 overflow-hidden" style={{ width: period + view, height: h }} aria-hidden="true">
      {Array.from({ length: n }, (_, i) => (
        <img key={i} src={src} alt="" draggable={false} className="absolute bottom-0" style={{ left: i * tw, width: tw + 1, height: h, transform: i % 2 ? 'scaleX(-1)' : undefined }} />
      ))}
    </div>
  )
}

function Glow() {
  // a soft pool of lantern light on the object itself, not a beam from the ceiling
  return (
    <span
      className="pointer-events-none absolute left-1/2 -translate-x-1/2 mix-blend-screen"
      style={{
        bottom: 10,
        width: 380,
        height: 400,
        background: 'radial-gradient(ellipse 50% 50% at 50% 55%, rgba(255,196,128,.17), rgba(255,170,90,.06) 55%, transparent 78%)',
      }}
      aria-hidden="true"
    />
  )
}
const Dot = () => (
  <span
    className="pointer-events-none absolute -top-5 left-1/2 z-10 h-3 w-3 rounded-full"
    style={{ background: GOLD, boxShadow: '0 0 0 4px rgba(240,178,76,.28)', animation: 'kg-pulse 2s ease-in-out infinite' }}
    aria-hidden="true"
  />
)

/* a short sandstone column: the object stands on its capital, centered */
function Pillar({ cw, ch, oh, children }) {
  const cap = Math.max(14, ch * 0.11)
  const base = Math.max(14, ch * 0.1)
  return (
    <div className="relative" style={{ width: cw, height: ch + oh }}>
      <div className="absolute bottom-0 left-0" style={{ width: cw, height: ch }}>
        <div className="absolute inset-x-[-5%] bottom-0 rounded-[2px]" style={{ height: base, background: 'linear-gradient(#a38860,#5c4730)', borderTop: '2px solid rgba(255,225,170,.4)' }} />
        <div
          className="absolute inset-x-[7%]"
          style={{
            top: cap,
            bottom: base,
            background: 'repeating-linear-gradient(90deg, #6a5336 0 5px, #b09468 5px 12px, #8a6f49 12px 18px, #5b452c 18px 22px)',
            boxShadow: 'inset 0 0 22px rgba(0,0,0,.5), inset 10px 0 14px rgba(255,214,150,.12)',
          }}
        />
        <div
          className="absolute inset-x-[-8%] top-0 rounded-[2px]"
          style={{ height: cap, background: 'linear-gradient(#d2b88a,#8a6f49)', borderBottom: '3px solid #4d3a24', boxShadow: '0 4px 8px rgba(0,0,0,.45)' }}
        />
      </div>
      <div className="absolute left-0 flex justify-center" style={{ width: cw, bottom: ch - 2 }}>
        {children}
      </div>
    </div>
  )
}
/* column width and height for each object, small and even so the objects are the stars of the room */
const COL = { senwosret: [110, 190], thutmose: [230, 150], lion: [310, 140], pyramid: [290, 150], relief: [250, 150] }
const colOf = (st, S) => {
  const [w, h] = COL[st.id] || [190, 170]
  return { cw: w * S, ch: h * S }
}

function GlassCase({ item, oh, S }) {
  const bw = 200 * S
  const ch = (oh + 70) * S
  return (
    <div className="relative" style={{ width: bw }}>
      <div className="relative" style={{ width: bw, height: ch }}>
        <div className="absolute inset-x-[10%] bottom-0 h-[10px] rounded-sm" style={{ background: 'linear-gradient(#4b3825,#241709)' }} />
        <img
          src={item.views[0]}
          alt=""
          draggable={false}
          className="absolute left-1/2 -translate-x-1/2 select-none object-contain drop-shadow-[0_12px_14px_rgba(0,0,0,.6)]"
          style={{ bottom: 10, height: oh * S, maxWidth: '80%' }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            border: '1.5px solid rgba(190,220,255,.55)',
            background: 'linear-gradient(115deg, rgba(160,200,255,.20) 0%, rgba(255,255,255,.03) 38%, rgba(160,200,255,.08) 60%, rgba(255,255,255,.18) 100%)',
            boxShadow: 'inset 0 0 24px rgba(190,220,255,.18), 0 0 18px rgba(255,214,150,.10)',
          }}
        />
        <div className="pointer-events-none absolute left-[14%] top-0 h-full w-[10%] -skew-x-12" style={{ background: 'linear-gradient(rgba(255,255,255,.22),rgba(255,255,255,0))' }} />
      </div>
    </div>
  )
}

function Station({ st, S, onLook, onPyr, onWealth, onFocus }) {
  const it = art(st.id)
  const common = { onFocus: () => onFocus(st), className: 'group relative block text-left outline-none' }
  let body = null
  const { cw, ch } = colOf(st, S)
  if (st.kind === 'podium') {
    body = (
      <button type="button" onClick={() => onLook(st.id)} aria-label={`${st.label}. Look closer.`} {...common}>
        <Dot />
        <Pillar cw={cw} ch={ch} oh={st.oh * S}>
          <img
            src={it.views[0]}
            alt=""
            draggable={false}
            className="shrink-0 select-none object-contain drop-shadow-[0_14px_16px_rgba(0,0,0,.6)] transition-transform duration-500 group-hover:-translate-y-1"
            style={{ height: st.oh * S, maxWidth: 'none' }}
          />
        </Pillar>
      </button>
    )
  } else if (st.kind === 'case') {
    body = (
      <button type="button" onClick={() => onLook(st.id)} aria-label={`${st.label}. Look closer.`} {...common}>
        <Dot />
        <Pillar cw={cw} ch={ch} oh={(st.oh + 70) * S}>
          <GlassCase item={it} oh={st.oh} S={S} />
        </Pillar>
      </button>
    )
  } else if (st.kind === 'pyramid') {
    body = (
      <button type="button" onClick={onPyr} aria-label="A Meroë pyramid, in 3D. Look closer." {...common}>
        <Dot />
        <Pillar cw={cw} ch={ch} oh={210 * S}>
          <div className="pointer-events-none shrink-0" style={{ width: 300 * S, marginBottom: -34 * S, marginTop: 0 }}>
            <KushPyramid size={175 * S} hint={false} />
          </div>
        </Pillar>
      </button>
    )
  } else if (st.kind === 'mural') {
    const gw = 440 * S
    const post = 38 * S
    const lint = 60 * S
    const gh = lint + 270 * S
    body = (
      <button type="button" onClick={onWealth} aria-label="Nubia and the Wealth of Africa. Read the story." {...common}>
        <Dot />
        <div className="relative" style={{ width: gw, height: gh }}>
          <div
            className="absolute inset-y-0 left-0"
            style={{ width: post, background: 'repeating-linear-gradient(90deg, #6a5336 0 5px, #b09468 5px 12px, #8a6f49 12px 18px)', boxShadow: 'inset 0 0 18px rgba(0,0,0,.5)' }}
          />
          <div
            className="absolute inset-y-0 right-0"
            style={{ width: post, background: 'repeating-linear-gradient(90deg, #6a5336 0 5px, #b09468 5px 12px, #8a6f49 12px 18px)', boxShadow: 'inset 0 0 18px rgba(0,0,0,.5)' }}
          />
          <img
            src="/media/kush/scenes/river-trade.webp"
            alt=""
            draggable={false}
            className="absolute select-none object-cover"
            style={{ left: post, right: post, top: lint, bottom: 0, width: gw - post * 2, height: gh - lint, boxShadow: 'inset 0 0 30px #000' }}
          />
          <div className="absolute inset-0" style={{ left: post, right: post, top: lint, boxShadow: 'inset 0 0 28px rgba(0,0,0,.55), inset 0 0 0 3px rgba(201,162,75,.55)' }} />
          <div
            className="absolute inset-x-[-3%] top-0 flex items-center justify-center rounded-[2px]"
            style={{ height: lint, background: 'linear-gradient(#d2b88a,#8a6f49)', borderBottom: '4px solid #4d3a24', boxShadow: '0 4px 10px rgba(0,0,0,.5)' }}
          >
            <p
              className="px-2 text-center font-serif font-semibold uppercase leading-tight tracking-[0.12em]"
              style={{ fontSize: 13 * S, color: '#3a2812', textShadow: '0 1px 0 rgba(255,240,200,.55)' }}
            >
              Nubia and the Wealth of Africa
            </p>
          </div>
        </div>
      </button>
    )
  } else if (st.kind === 'wall') {
    body = (
      <button type="button" onClick={() => onLook(st.id)} aria-label={`${st.label}. Look closer.`} {...common}>
        <Dot />
        <Pillar cw={cw} ch={ch} oh={270 * S}>
          <div className="shrink-0">
            <PhotoFrame w={220 * S} h={270 * S} frame="port-dark">
              <div className="flex h-full w-full items-center justify-center" style={{ background: 'radial-gradient(ellipse at 50% 40%, #3b2a1a, #120b07)' }}>
                <img src={it.views[0]} alt="" draggable={false} className="max-h-[92%] max-w-[92%] select-none object-contain" />
              </div>
            </PhotoFrame>
          </div>
        </Pillar>
      </button>
    )
  }
  const label = (
    <div className="pointer-events-none absolute left-1/2 top-full z-[3] -translate-x-1/2 text-center" style={{ width: Math.max(220, st.w) * S * 0.8, marginTop: 12 }}>
      <p className="font-serif text-[15px] font-semibold leading-tight text-[#f6e9cd]" style={{ textShadow: '0 2px 8px #000' }}>
        {st.label}
      </p>
      <p className="mt-0.5 text-[12px] leading-snug text-[#f1e3c6]/80" style={{ textShadow: '0 2px 8px #000' }}>
        {st.sub}
      </p>
    </div>
  )
  return (
    <>
      <Glow />
      <div className="relative" style={{ WebkitBoxReflect: 'below 2px linear-gradient(transparent 62%, rgba(255,255,255,.22))' }}>
        {body}
      </div>
      {label}
    </>
  )
}

export default function KushGallery() {
  const navigate = useNavigate()
  const root = useRef(null)
  const cam = useRef({ x: 0, t: 0, P: 3000 })
  const drag = useRef({ down: false, moved: false, sx: 0, lx: 0 })
  const [look, setLook] = useState(null)
  const [pyr, setPyr] = useState(false)
  const [wealth, setWealthState] = useState(() => typeof window !== 'undefined' && window.location.hash === '#wealth')
  // The hash keeps a refresh inside the wealth pages.
  const setWealth = (on) => {
    setWealthState(on)
    try {
      window.history.replaceState(null, '', on ? '#wealth' : window.location.pathname + window.location.search)
    } catch (e) {
      /* ignore */
    }
  }
  const [walked, setWalked] = useState(false)
  const [dim, setDim] = useState({ w: window.innerWidth, h: window.innerHeight })
  const goStory = (at) => navigate(story(at))
  const open = look ? art(look) : null
  const S = Math.max(0.6, Math.min(1.15, dim.h / 820))
  const FLOOR = Math.round(dim.h * 0.23)
  /* the room is a ring: P is the length of one full lap, rounded so the floor pattern closes */
  const P = Math.max(dim.w + 400, Math.round((WORLD * S) / 160) * 160)
  cam.current.P = P
  const wrapX = (x) => ((x % P) + P) % P
  const go = (t) => {
    cam.current.t = t
    if (Math.abs(t) > 20) setWalked(true)
  }
  const near = (target) => target + Math.round((cam.current.t - target) / P) * P

  useEffect(() => {
    const ov = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const rs = () => setDim({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('resize', rs)
    let raf = 0
    const tick = () => {
      const c = cam.current
      const d = c.t - c.x
      if (Math.abs(d) > 0.2) {
        c.x += d * 0.12
        if (Math.abs(c.t) > c.P * 3) {
          const k = Math.round(c.t / c.P) * c.P
          c.t -= k
          c.x -= k
        }
        const w = ((c.x % c.P) + c.P) % c.P
        root.current?.style.setProperty('--cx', w.toFixed(1) + 'px')
        root.current?.style.setProperty('--ang', ((w / c.P) * 360).toFixed(1) + 'deg')
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => {
      document.body.style.overflow = ov
      window.removeEventListener('resize', rs)
      cancelAnimationFrame(raf)
    }
  }, [])
  const busy = !!(look || pyr || wealth)
  useEffect(() => {
    const k = (e) => {
      if (busy) return
      if (e.key === 'ArrowRight') go(cam.current.t + 300)
      else if (e.key === 'ArrowLeft') go(cam.current.t - 300)
      else if (e.key === 'Escape') navigate('/museum')
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  })

  const onWheel = (e) => {
    if (busy) return
    go(cam.current.t + (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY))
  }
  const dn = (e) => {
    if (busy) return
    drag.current = { down: true, moved: false, sx: e.clientX, lx: e.clientX }
  }
  const mv = (e) => {
    const d = drag.current
    if (!d.down) return
    if (!d.moved && Math.abs(e.clientX - d.sx) > 7) d.moved = true
    if (d.moved) {
      go(cam.current.t - (e.clientX - d.lx))
      cam.current.x = cam.current.t + (cam.current.x - cam.current.t) * 0.4
    }
    d.lx = e.clientX
  }
  const up = () => {
    const d = drag.current
    d.down = false
    if (d.moved) setTimeout(() => (d.moved = false), 60)
  }
  const focusSt = (st) => go(near(st.x * S + (st.w * S) / 2 - dim.w / 2))
  const jump = (id) => {
    const st = STATIONS.find((x) => x.era === id)
    if (st) go(near(st.x * S - 40))
  }

  const lay = (f) => ({ transform: `translate3d(calc(var(--cx, 0px) * ${-f}), 0, 0)`, willChange: 'transform' })
  const eraStart = ERAS_ROOM.map((e) => ({ ...e, st: STATIONS.find((s) => s.era === e.id) }))
  const wallH = dim.h * 0.62
  const ceilH = dim.h - FLOOR - wallH
  const PW = P * 0.5 // one lap of the back wall
  const PC = P * 0.8 // one lap of the ceiling and its lanterns
  const lanternN = Math.max(3, Math.round(PC / (520 * S)))
  const lanternGap = PC / lanternN
  const beamGap = PC / Math.max(2, Math.round(PC / (360 * S)))
  const floorGap = P / Math.round(P / 160)
  const copies = [0, P]

  return (
    <main
      ref={root}
      className="fixed inset-0 z-[30] select-none overflow-hidden text-[#f1e3c6]"
      style={{ background: 'linear-gradient(180deg,#040816 0%,#0b1630 38%,#1a2447 62%,#3a2a3a 76%,#120b07 100%)', touchAction: 'none', '--cx': '0px', '--ang': '0deg' }}
      aria-label="Nubia and Kush courtyard"
      onWheel={onWheel}
      onPointerDown={dn}
      onPointerMove={mv}
      onPointerUp={up}
      onPointerCancel={up}
      onClickCapture={(e) => {
        if (drag.current.moved) {
          e.stopPropagation()
          e.preventDefault()
        }
      }}
    >
      <style>{`@keyframes kg-pulse{0%,100%{transform:translateX(-50%) scale(1);opacity:.95}50%{transform:translateX(-50%) scale(1.35);opacity:.55}}@keyframes kg-ripple{0%{transform:scale(1);opacity:.7}100%{transform:scale(14);opacity:0}}@keyframes kg-sway{0%,100%{transform:rotate(-2.2deg)}50%{transform:rotate(2.2deg)}}@keyframes kg-tw{0%,100%{opacity:var(--o)}50%{opacity:.15}}@keyframes kg-nudge{0%,100%{transform:translateX(0)}50%{transform:translateX(10px)}}@media (prefers-reduced-motion: reduce){.kg-anim{animation:none!important}}`}</style>

      {/* the back wall of the round hall */}
      <div className="pointer-events-none absolute left-0" style={{ bottom: FLOOR, ...lay(0.5) }}>
        <div className="relative" style={{ width: PW + dim.w, height: wallH }}>
          <Tiled src="/media/kush/room/colonnade.webp" h={wallH} period={PW} view={dim.w} />
        </div>
      </div>

      {/* the ceiling: dark timber beams, with a lit edge. Nothing of the sky shows over the wall. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0"
        style={{
          height: ceilH,
          backgroundImage: `repeating-linear-gradient(90deg, rgba(0,0,0,.55) 0 ${14 * S}px, transparent ${14 * S}px ${beamGap}px), linear-gradient(#070509 0%, #170f0a 70%, #2a1b10 100%)`,
          backgroundPositionX: 'calc(var(--cx, 0px) * -0.8)',
          boxShadow: '0 -1px 0 #000, 0 3px 0 rgba(201,162,75,.65), 0 16px 26px rgba(0,0,0,.65)',
        }}
      />
      <div className="pointer-events-none absolute inset-x-0" style={{ top: ceilH - 10 * S, height: 12 * S, background: 'linear-gradient(#5a4326,#2a1b0d)', borderBottom: '2px solid #c9a24b' }} />

      {/* the floor */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0"
        style={{
          height: FLOOR,
          backgroundImage: `repeating-linear-gradient(90deg, rgba(255,214,150,.07) 0 2px, transparent 2px ${floorGap}px), linear-gradient(#3f2e20 0%, #24170f 60%, #120b07 100%)`,
          backgroundPositionX: 'calc(var(--cx, 0px) * -1)',
          boxShadow: 'inset 0 4px 0 rgba(201,162,75,.4)',
        }}
      />

      {/* hanging lanterns: they hang from the ceiling beams, behind the objects */}
      <div className="pointer-events-none absolute left-0 top-0" style={lay(0.8)} aria-hidden="true">
        {Array.from({ length: lanternN + Math.ceil(dim.w / lanternGap) + 1 }, (_, i) => {
          const j = i % lanternN
          const a = j % 2 === 0
          const w = (a ? 200 : 180) * [0.5, 0.42, 0.56, 0.46][j % 4] * S
          const h = w * (a ? 721 / 200 : 852 / 180)
          const drop = ceilH + [34, 70, 20, 56][j % 4] * S
          const fx = w * (a ? 0.475 : 0.52) // where the flame sits in the lantern picture
          const fy = drop - h + h * (a ? 0.878 : 0.9)
          return (
            <div
              key={i}
              className="kg-anim absolute top-0"
              style={{ left: 120 * S + i * lanternGap, width: w, transformOrigin: '50% 0', animation: `kg-sway ${5 + (j % 3)}s ease-in-out ${-j * 1.7}s infinite` }}
            >
              {/* light comes from the flame: a halo around it, and a soft cone falling from it */}
              <span
                className="absolute rounded-full mix-blend-screen"
                style={{
                  left: fx - w * 2.6,
                  top: fy - w * 2.6,
                  width: w * 5.2,
                  height: w * 5.2,
                  background: 'radial-gradient(circle, rgba(255,220,160,.7) 0%, rgba(255,180,98,.38) 14%, rgba(255,160,80,.13) 40%, transparent 68%)',
                }}
              />
              <span
                className="absolute mix-blend-screen"
                style={{
                  left: fx - w * 4,
                  top: fy - w * 0.1,
                  width: w * 8,
                  height: w * 9,
                  background: 'conic-gradient(from 158deg at 50% 0%, transparent 0deg, rgba(255,186,108,.12) 8deg, rgba(255,200,125,.34) 22deg, rgba(255,186,108,.12) 36deg, transparent 44deg)',
                  WebkitMaskImage: 'linear-gradient(#000 0%, rgba(0,0,0,.55) 40%, transparent 92%)',
                  maskImage: 'linear-gradient(#000 0%, rgba(0,0,0,.55) 40%, transparent 92%)',
                }}
              />
              <img src={`/media/kush/room/lantern-${a ? 'a' : 'b'}.webp`} alt="" draggable={false} className="relative block w-full" style={{ marginTop: drop - h }} />
            </div>
          )
        })}
      </div>

      {/* the displays, walking speed */}
      <div className="absolute left-0 top-0 h-full" style={{ width: P + dim.w, ...lay(1) }}>
        {copies.flatMap((off) =>
          eraStart
            .filter((e) => off === 0 || e.st.x * S < dim.w + 200)
            .map((e) => (
              <div key={e.id + off} className="pointer-events-none absolute z-[5]" style={{ top: ceilH - 14, left: e.st.x * S - 170 + off, width: 160 * S }}>
                <div className="mx-auto w-[2px] bg-[#c9a24b]/70" style={{ height: 110 }} />
                <div
                  className="px-3 pb-6 pt-3 text-center"
                  style={{ background: 'linear-gradient(#5a1f2a,#3a121b)', clipPath: 'polygon(0 0,100% 0,100% 86%,50% 100%,0 86%)', borderTop: '3px solid #c9a24b' }}
                >
                  <p className="font-serif text-[17px] font-semibold leading-tight text-[#f6e9cd]">{e.name}</p>
                  <p className="mt-1 text-[11.5px] leading-snug text-[#f1e3c6]/85">{e.years}</p>
                </div>
              </div>
            ))
        )}
        {copies.flatMap((off) =>
          STATIONS.filter((st) => off === 0 || st.x * S < dim.w + 100).map((st) => (
            <div key={st.id + off} className="absolute" style={{ left: st.x * S + off, bottom: FLOOR - 14, width: st.w * S }}>
              {st.kind === 'plaque' ? (
                <div className="absolute bottom-0 left-0" style={{ width: st.w * S }}>
                  <h1 className="font-[family-name:var(--font-impact)] text-[clamp(2rem,6vw,3.4rem)] uppercase leading-none tracking-[0.04em]" style={{ textShadow: '0 3px 18px #000' }}>
                    Nubia and Kush
                  </h1>
                  <div className="mt-3 max-w-[300px] rounded-2xl bg-[#06091a]/75 px-4 py-3 backdrop-blur">
                    <p className="max-w-[22ch] font-serif text-[19px] leading-snug" style={{ textShadow: '0 2px 10px #000' }}>
                      Walk down the river, forward in time.
                    </p>
                    <p className="mt-3 max-w-[30ch] text-[13.5px] leading-snug text-[#f1e3c6]/85" style={{ textShadow: '0 2px 8px #000' }}>
                      Tap any object to look closer. From there, each one opens its own chapter of the story.
                    </p>
                    <p className="mt-6 text-[13px]" style={{ color: GOLD }}>
                      Drag sideways, scroll, or use the arrows to walk. The hall is a circle: keep going and you return here.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2">
                  <Station st={st} S={S} onLook={setLook} onPyr={() => setPyr(true)} onWealth={() => setWealth(true)} onFocus={focusSt} />
                  <span
                    className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-[50%]"
                    style={{ bottom: -10, width: st.w * S * 0.7, height: 16, background: 'radial-gradient(ellipse, rgba(0,0,0,.65), transparent 70%)' }}
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {/* the round hall: the corners fall into shadow */}
      <div className="pointer-events-none absolute inset-0 z-[6]" style={{ background: 'linear-gradient(90deg, rgba(0,0,0,.6), transparent 18%, transparent 82%, rgba(0,0,0,.6))' }} />

      {/* instructions and controls: always on screen */}
      {!walked && (
        <div
          className="kg-anim pointer-events-none absolute right-4 z-10 rounded-full px-4 py-2 text-sm font-semibold text-[#120b07]"
          style={{ top: '46%', background: GOLD, animation: 'kg-nudge 1.6s ease-in-out infinite' }}
        >
          Walk this way ›
        </div>
      )}
      <div className="absolute inset-x-0 bottom-3 z-10 flex items-center justify-between gap-2 px-3" onPointerDown={(e) => e.stopPropagation()}>
        <Link to="/museum" className="inline-flex min-h-[44px] shrink-0 items-center whitespace-nowrap rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 px-4 text-sm backdrop-blur">
          <span className="hidden sm:inline">Back to the hall</span>
          <span className="sm:hidden">Hall</span>
        </Link>
        <div className="flex max-w-[46vw] sm:max-w-[52vw] gap-1.5 overflow-x-auto [scrollbar-width:none]" role="group" aria-label="Jump to a chapter of the room">
          {ERAS_ROOM.map((e) => (
            <button
              key={e.id}
              type="button"
              onClick={() => jump(e.id)}
              className="inline-flex min-h-[44px] shrink-0 items-center rounded-full border border-[#c9a24b]/45 bg-[#0c0b10]/85 px-3 text-[13px] backdrop-blur"
            >
              {e.name}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button type="button" onClick={() => go(cam.current.t - 320)} aria-label="Walk back" className="h-[44px] w-[44px] rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg">
            ‹
          </button>
          <button type="button" onClick={() => go(cam.current.t + 320)} aria-label="Walk forward" className="h-[44px] w-[44px] rounded-full border border-[#c9a24b]/55 bg-[#0c0b10]/85 text-lg">
            ›
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div key="v" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <Viewer item={open} onClose={() => setLook(null)} onStory={goStory} />
          </motion.div>
        )}
        {wealth && (
          <motion.div key="w" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <WealthViewer onClose={() => setWealth(false)} onStory={goStory} />
          </motion.div>
        )}
        {pyr && (
          <motion.div key="p" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <PyramidViewer onClose={() => setPyr(false)} onStory={goStory} />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
