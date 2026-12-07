import { useRef, useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'

/**
 * X-Ray Body Lab (2026-12-06), Human Body Module 8, built in code from the
 * course's X-Ray Body Lab spec. Three tabs:
 *   scan:   slide an X-ray scanner over a brown-skinned figure; tap a bone to
 *           center the scanner on it and read what it does.
 *   break:  find the break on a forearm X-ray, then step through how it heals.
 *   grow:   a hand X-ray at three ages: growth plates show as dark gaps that
 *           close as you finish growing.
 *
 * Every word lives in the block:
 *   { type: 'xraylab', title, alt,
 *     labels: { tab_scan, tab_break, tab_grow, scanner, scanHint, pickBone, bonesList },
 *     bones: [{ id, name, info }],
 *     fracture: { alt, intro, tapHint, miss, found, healButton, steps: [4], stepLabels: [4], again },
 *     growth: { alt, slider, stages: [{ label, text }] (3) } }
 */

const SKIN = '#6b4429'
const SKIN_DARK = '#57361f'
const FILM = '#0b1424'
const BONE = '#e9f1ff'
const GLOW = '#8fc6ff'
const PICK = '#e8c874'

// Front-view skeleton, viewBox 0 0 240 480. Each bone: drawing + center point.
const SK = {
  skull: { c: [120, 44], d: 'M94,44 a26,30 0 1 1 52,0 q0,18 -10,26 h-32 q-10,-8 -10,-26 Z M106,40 a7,8 0 1 0 0.1,0 Z M134,40 a7,8 0 1 0 0.1,0 Z M112,78 q8,8 16,0' },
  clavicle: { c: [120, 94], d: 'M117,92 Q100,88 80,95 M123,92 Q140,88 160,95' },
  ribs: {
    c: [120, 140],
    d: [0, 1, 2, 3, 4, 5, 6]
      .map((i) => {
        const y = 104 + i * 11
        const w = 30 + Math.min(i, 3) * 4 - Math.max(0, i - 4) * 3
        return `M116,${y} Q${120 - w},${y - 4} ${120 - w + 4},${y + 14} M124,${y} Q${120 + w},${y - 4} ${120 + w - 4},${y + 14}`
      })
      .join(' '),
  },
  spine: {
    c: [120, 180],
    d: Array.from({ length: 17 }, (_, i) => {
      const y = 82 + i * 10.4
      return `M115,${y} h10 v7 h-10 Z`
    }).join(' '),
  },
  humerus: { c: [74, 140], d: 'M79,98 L70,184 M161,98 L170,184', w: 7 },
  forearm: { c: [66, 225], d: 'M67,190 L59,264 M73,190 L67,264 M173,190 L181,264 M167,190 L173,264', w: 4.5 },
  hand: {
    c: [62, 284],
    d: 'M56,270 h14 v8 h-14 Z M57,280 l-4,22 M61,281 l-1,25 M65,281 l1,25 M69,280 l4,22 M55,274 l-8,12 M170,270 h14 v8 h-14 Z M183,280 l4,22 M179,281 l1,25 M175,281 l-1,25 M171,280 l-4,22 M185,274 l8,12',
    w: 3,
  },
  pelvis: { c: [120, 278], d: 'M120,262 C100,252 84,258 86,276 C88,292 104,300 112,296 L120,290 L128,296 C136,300 152,292 154,276 C156,258 140,252 120,262 Z M106,282 a6,6 0 1 0 0.1,0 M134,282 a6,6 0 1 0 0.1,0' },
  femur: { c: [104, 340], d: 'M106,296 L100,384 M134,296 L140,384', w: 9 },
  patella: { c: [100, 392], d: 'M100,386 a6,7 0 1 0 0.1,0 M140,386 a6,7 0 1 0 0.1,0' },
  tibia: { c: [100, 430], d: 'M98,400 L98,462 M106,402 L104,460 M142,400 L142,462 M134,402 L136,460', w: 5 },
  foot: { c: [100, 470], d: 'M90,464 h20 l6,10 h-30 Z M130,464 h20 l6,10 h-30 Z' },
}

const BAND = 120
const H = 480

function Skin() {
  return (
    <g>
      <circle cx="120" cy="44" r="30" fill={SKIN} />
      <rect x="111" y="70" width="18" height="16" fill={SKIN} />
      <path d="M80,92 Q120,82 160,92 L158,258 Q120,268 82,258 Z" fill={SKIN} />
      <path d="M78,96 L68,186 L60,266" stroke={SKIN} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M162,96 L172,186 L180,266" stroke={SKIN} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx="61" cy="288" rx="10" ry="20" fill={SKIN} />
      <ellipse cx="179" cy="288" rx="10" ry="20" fill={SKIN} />
      <path d="M84,256 Q120,268 156,256 L154,300 L86,300 Z" fill={SKIN_DARK} />
      <path d="M104,296 L100,386 L100,462" stroke={SKIN} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d="M136,296 L140,386 L140,462" stroke={SKIN} strokeWidth="22" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx="102" cy="470" rx="16" ry="7" fill={SKIN_DARK} />
      <ellipse cx="142" cy="470" rx="16" ry="7" fill={SKIN_DARK} />
    </g>
  )
}

function Bones({ pick }) {
  return (
    <g>
      {Object.entries(SK).map(([id, b]) => {
        const on = pick === id
        const filled = ['skull', 'pelvis', 'foot', 'spine'].includes(id) && !b.w
        return (
          <path
            key={id}
            d={b.d}
            fill={filled ? (on ? PICK : BONE) : 'none'}
            fillOpacity={filled ? 0.85 : 1}
            fillRule="evenodd"
            stroke={on ? PICK : BONE}
            strokeWidth={b.w || 2.4}
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 ${on ? 5 : 2.5}px ${on ? PICK : GLOW})` }}
          />
        )
      })}
    </g>
  )
}

function ScanTab({ block, Inline }) {
  const bones = block.bones || []
  const L = block.labels || {}
  const [y, setY] = useState(70)
  const [pick, setPick] = useState(null)
  const svgRef = useRef(null)
  const drag = useRef(false)
  const cur = bones.find((b) => b.id === pick)

  const clampY = (v) => Math.max(0, Math.min(H - BAND, v))
  const toSvgY = (e) => {
    const r = svgRef.current.getBoundingClientRect()
    return ((e.clientY - r.top) / r.height) * H
  }
  const choose = (id) => {
    setPick(id)
    const b = SK[id]
    if (b) setY(clampY(b.c[1] - BAND / 2))
  }

  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,15rem)_1fr]">
      <div>
        <svg
          ref={svgRef}
          viewBox={`0 0 240 ${H}`}
          role="img"
          aria-label={block.alt}
          className="mx-auto block h-auto w-full max-w-[15rem] touch-none select-none rounded-sm bg-[#f3ece1]"
          onPointerDown={(e) => {
            drag.current = true
            e.currentTarget.setPointerCapture(e.pointerId)
            setY(clampY(toSvgY(e) - BAND / 2))
          }}
          onPointerMove={(e) => {
            if (drag.current) setY(clampY(toSvgY(e) - BAND / 2))
          }}
          onPointerUp={() => (drag.current = false)}
          onPointerCancel={() => (drag.current = false)}
        >
          <defs>
            <clipPath id="xr-band">
              <rect x="0" y={y} width="240" height={BAND} />
            </clipPath>
          </defs>
          <Skin />
          <g clipPath="url(#xr-band)">
            <rect x="0" y={y} width="240" height={BAND} fill={FILM} />
            <g opacity="0.22"><Skin /></g>
            <Bones pick={pick} />
          </g>
          <rect x="1" y={y} width="238" height={BAND} fill="none" stroke={GLOW} strokeWidth="2" rx="3" />
          <rect x="88" y={y - 9} width="64" height="16" rx="8" fill={GLOW} />
          <text x="120" y={y + 2.5} textAnchor="middle" fontSize="10" fontWeight="700" fill={FILM}>{L.scanner}</text>
        </svg>
        <label className="mx-auto mt-3 block max-w-[15rem] text-sm text-[var(--color-titanium)]">
          <span className="sr-only">{L.scanner}</span>
          <input
            type="range"
            min="0"
            max={H - BAND}
            value={y}
            onChange={(e) => setY(Number(e.target.value))}
            className="w-full accent-[#8fc6ff]"
            aria-label={L.scanner}
          />
        </label>
      </div>
      <div>
        <p className="text-sm text-[var(--color-titanium)]"><Inline text={L.scanHint} /></p>
        <p className="mt-3 text-sm font-semibold text-[var(--color-paper)]">{L.bonesList}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {bones.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={pick === b.id}
              onClick={() => choose(b.id)}
              className={`rounded-sm border px-3 py-1.5 text-sm ${pick === b.id ? 'border-[#e8c874] bg-[#e8c874] text-[#14161c]' : 'border-[#8fc6ff]/60 text-[var(--color-paper)]'}`}
            >
              {b.name}
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/60 p-4 text-base leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
          {cur ? (
            <>
              <p className="font-semibold text-[var(--color-paper)]">{cur.name}</p>
              <p className="mt-1"><Inline text={cur.info} /></p>
            </>
          ) : (
            <p><Inline text={L.pickBone} /></p>
          )}
        </div>
      </div>
    </div>
  )
}

// Forearm X-ray, viewBox 0 0 300 220. The radius has a crack at CRACK.
const CRACK = [196, 92]

function Forearm({ stage, found }) {
  // stage 0 broken, 1 clot, 2 soft callus, 3 healed
  const crack = stage === 0 || stage === 1
  return (
    <g>
      <rect width="300" height="220" fill={FILM} />
      <path d="M20,60 Q150,40 280,70 L280,170 Q150,190 20,160 Z" fill="#20314d" opacity="0.6" />
      {/* ulna */}
      <path d="M30,140 L270,150" stroke={BONE} strokeWidth="13" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 3px ${GLOW})` }} />
      {/* radius, in two pieces while broken */}
      {crack ? (
        <>
          <path d={`M30,84 L${CRACK[0] - 3},${CRACK[1] - 1}`} stroke={BONE} strokeWidth="15" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 3px ${GLOW})` }} />
          <path d={`M${CRACK[0] + 4},${CRACK[1] + 1} L270,100`} stroke={BONE} strokeWidth="15" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 3px ${GLOW})` }} />
          <path d={`M${CRACK[0] - 2},${CRACK[1] - 9} l5,6 l-4,5 l5,7`} stroke={FILM} strokeWidth="3" fill="none" />
        </>
      ) : (
        <path d="M30,84 L270,100" stroke={BONE} strokeWidth="15" strokeLinecap="round" style={{ filter: `drop-shadow(0 0 3px ${GLOW})` }} />
      )}
      {stage === 1 && <ellipse cx={CRACK[0]} cy={CRACK[1]} rx="20" ry="16" fill="#c0392b" opacity="0.55" />}
      {stage === 2 && <ellipse cx={CRACK[0]} cy={CRACK[1]} rx="18" ry="13" fill="#9fb3c8" opacity="0.6" />}
      {stage === 3 && <ellipse cx={CRACK[0]} cy={CRACK[1]} rx="13" ry="10" fill={BONE} opacity="0.55" />}
      {found && stage === 0 && <circle cx={CRACK[0]} cy={CRACK[1]} r="20" fill="none" stroke={PICK} strokeWidth="3" />}
    </g>
  )
}

function BreakTab({ block, Inline }) {
  const F = block.fracture || {}
  const [found, setFound] = useState(false)
  const [miss, setMiss] = useState(false)
  const [stage, setStage] = useState(0)
  const [healing, setHealing] = useState(false)
  const svgRef = useRef(null)

  const tap = (e) => {
    if (found) return
    const r = svgRef.current.getBoundingClientRect()
    const x = ((e.clientX - r.left) / r.width) * 300
    const y = ((e.clientY - r.top) / r.height) * 220
    if (Math.hypot(x - CRACK[0], y - CRACK[1]) < 30) {
      setFound(true)
      setMiss(false)
    } else setMiss(true)
  }

  return (
    <div>
      <p className="text-base text-[var(--color-titanium)]"><Inline text={F.intro} /></p>
      <svg
        ref={svgRef}
        viewBox="0 0 300 220"
        role="img"
        aria-label={F.alt}
        onPointerDown={tap}
        className={`mx-auto mt-3 block h-auto w-full max-w-lg rounded-sm ${found ? '' : 'cursor-crosshair'}`}
      >
        <Forearm stage={healing ? stage : 0} found={found} />
      </svg>
      <div className="mt-3 rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/60 p-4 text-base leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
        {!found && (
          <>
            <p><Inline text={miss ? F.miss : F.tapHint} /></p>
            <button type="button" onClick={() => setFound(true)} className="mt-2 text-sm text-[var(--color-gold)] underline underline-offset-2">
              {F.showMe}
            </button>
          </>
        )}
        {found && !healing && (
          <>
            <p><Inline text={F.found} /></p>
            <button
              type="button"
              onClick={() => {
                setHealing(true)
                setStage(0)
              }}
              className="mt-3 rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-semibold text-[var(--color-ink-on-gold)]"
            >
              {F.healButton}
            </button>
          </>
        )}
        {healing && (
          <>
            <ol className="mb-3 flex flex-wrap gap-2" aria-label={F.healButton}>
              {(F.stepLabels || []).map((s, i) => (
                <li key={s}>
                  <button
                    type="button"
                    aria-current={stage === i ? 'step' : undefined}
                    onClick={() => setStage(i)}
                    className={`rounded-sm border px-3 py-1 text-sm ${stage === i ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
                  >
                    {i + 1}. {s}
                  </button>
                </li>
              ))}
            </ol>
            <p><Inline text={F.steps?.[stage]} /></p>
            {stage < 3 ? (
              <button type="button" onClick={() => setStage(stage + 1)} className="mt-3 rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-semibold text-[var(--color-ink-on-gold)]">
                {F.next}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setHealing(false)
                  setFound(false)
                  setMiss(false)
                  setStage(0)
                }}
                className="mt-3 text-sm text-[var(--color-gold)] underline underline-offset-2"
              >
                {F.again}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// Hand X-ray at three ages, viewBox 0 0 200 260 (left hand, palm down).
const FINGERS = [
  { x: 40, base: 150, lens: [34, 22, 16], tilt: -12 },
  { x: 70, base: 128, lens: [40, 26, 18], tilt: -4 },
  { x: 100, base: 122, lens: [44, 28, 19], tilt: 0 },
  { x: 130, base: 128, lens: [40, 26, 18], tilt: 4 },
  { x: 158, base: 142, lens: [32, 20, 16], tilt: 10 },
]

function Hand({ stage }) {
  // stage 0 young child, 1 about 12, 2 grown
  const gap = stage === 0 ? 4 : stage === 1 ? 2.2 : 0
  const scale = stage === 0 ? 0.82 : stage === 1 ? 0.93 : 1
  const carpals = stage === 0 ? 3 : stage === 1 ? 7 : 8
  const bone = (x1, y1, x2, y2, w, key) => (
    <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={BONE} strokeWidth={w} strokeLinecap="round" style={{ filter: `drop-shadow(0 0 2px ${GLOW})` }} />
  )
  const carpalSpots = [
    [78, 200], [96, 198], [114, 200], [132, 204], [84, 214], [102, 214], [120, 216], [138, 218],
  ]
  return (
    <g transform={`translate(${100 * (1 - scale)} ${250 * (1 - scale)}) scale(${scale})`}>
      <rect x={-100} y={-100} width="500" height="500" fill={FILM} />
      <path d="M20,150 Q22,96 40,70 L60,20 Q100,4 140,20 L170,80 Q190,130 175,180 L160,250 L60,250 Z" fill="#20314d" opacity="0.55" />
      {/* forearm bones, with growth plates near the wrist */}
      {bone(84, 258, 86, 232 + gap, 13, 'r1')}
      {bone(86, 230 - gap, 86, 226, 13, 'r2')}
      {bone(124, 258, 122, 234 + gap, 10, 'u1')}
      {bone(122, 232 - gap, 122, 228, 10, 'u2')}
      {/* wrist bones */}
      {carpalSpots.slice(0, carpals).map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={stage === 0 ? 5 : 7} ry={stage === 0 ? 4 : 6} fill={BONE} style={{ filter: `drop-shadow(0 0 2px ${GLOW})` }} />
      ))}
      {/* palm bones and finger bones; the gap at each bone's base is its growth plate */}
      {FINGERS.map((f, fi) => {
        const t = (f.tilt * Math.PI) / 180
        const dx = Math.sin(t)
        const dy = -Math.cos(t)
        const out = []
        let px = f.x - dx * 46
        let py = f.base + 46
        // metacarpal
        out.push(bone(px, py, px + dx * 40, py + dy * 40, 7, `m${fi}`))
        px += dx * (40 + 4)
        py += dy * (40 + 4)
        f.lens.slice(0, fi === 0 ? 2 : 3).forEach((len, li) => {
          const g = gap
          out.push(bone(px + dx * g, py + dy * g, px + dx * (len + g), py + dy * (len + g), 6 - li, `p${fi}-${li}`))
          px += dx * (len + g + 3)
          py += dy * (len + g + 3)
        })
        return <g key={fi}>{out}</g>
      })}
    </g>
  )
}

function GrowTab({ block, Inline }) {
  const G = block.growth || {}
  const [stage, setStage] = useState(0)
  const stages = G.stages || []
  return (
    <div className="grid items-start gap-5 md:grid-cols-[minmax(0,15rem)_1fr]">
      <svg viewBox="0 0 200 260" role="img" aria-label={G.alt} className="mx-auto block h-auto w-full max-w-[15rem] rounded-sm">
        <Hand stage={stage} />
      </svg>
      <div>
        <p className="text-sm font-semibold text-[var(--color-paper)]">{G.slider}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {stages.map((s, i) => (
            <button
              key={s.label}
              type="button"
              aria-pressed={stage === i}
              onClick={() => setStage(i)}
              className={`rounded-sm border px-3 py-1.5 text-sm ${stage === i ? 'border-[#8fc6ff] bg-[#8fc6ff] text-[#14161c]' : 'border-[#8fc6ff]/60 text-[var(--color-paper)]'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="mt-4 rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/60 p-4 text-base leading-relaxed text-[var(--color-titanium)]" aria-live="polite">
          <Inline text={stages[stage]?.text} />
        </div>
      </div>
    </div>
  )
}

export default function XRayLab({ block, Inline }) {
  usePrefersReducedMotion()
  const L = block.labels || {}
  const [tab, setTab] = useState('scan')
  const tabs = [
    ['scan', L.tab_scan],
    ['break', L.tab_break],
    ['grow', L.tab_grow],
  ]
  return (
    <div className="rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/40 p-4 md:p-5">
      {block.title && <h3 className="mb-3 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <div role="tablist" className="mb-4 flex flex-wrap gap-2">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            type="button"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-sm px-3 py-1.5 text-sm font-medium ${tab === id ? 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === 'scan' && <ScanTab block={block} Inline={Inline} />}
      {tab === 'break' && <BreakTab block={block} Inline={Inline} />}
      {tab === 'grow' && <GrowTab block={block} Inline={Inline} />}
    </div>
  )
}
