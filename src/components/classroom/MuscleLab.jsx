import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'

/**
 * Muscle Motion Lab (2026-12-06), Human Body Module 7. Built natively from
 * the course's "Muscle Motion Lab: Pull, Contract, Relax" spec:
 *
 *   Move the arm   A partner's hand holds the fist. Drag it (or use the
 *                  slider) to bend and straighten the elbow. The biceps
 *                  shortens and bulges while the triceps lengthens, and the
 *                  other way round; tendons pull on the bones; tension lines
 *                  show which muscle is working. Guided questions appear
 *                  after a few movements.
 *   Stretch        A slider from relaxed to tight to gently stretched.
 *   Brain to muscle  Brain, nerves, muscle, bone, movement: a signal runs
 *                  along the path and the arm moves at the end.
 *
 * Drawn in code on brown skin; biceps warm red and triceps cool purple, as
 * the spec asks. Every word lives in the block:
 *   { type: 'musclelab', title, alt, labels: {...}, move: {...},
 *     prompts: [{ q, options, answer, right, wrong }], stretch: {...},
 *     signal: { button, steps: [5 strings], nodes: [5 strings] } }
 */

const SKIN = '#6b4429'
const BONE = '#efe6d2'
const BONE_EDGE = '#c9bba0'
const BICEPS = '#c0392b'
const TRICEPS = '#7d5ba6'
const TENDON = '#f3ead8'
const GOLD = '#c9a24b'
const INK = '#1d2433'
const HAND = '#4a2e1a'

const SHOULDER = [110, 46]
const ELBOW = [110, 180]
const FOREARM = 116
const MAX = 140

const rad = (d) => (d * Math.PI) / 180
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k]
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1])

function geometry(theta) {
  const dir = [Math.sin(rad(theta)), Math.cos(rad(theta))]
  const perp = [Math.cos(rad(theta)), -Math.sin(rad(theta))]
  const wrist = add(ELBOW, dir, FOREARM)
  const fist = add(wrist, dir, 15)
  const bO = [124, 70]
  const bI = add(add(ELBOW, dir, 26), perp, 9)
  const tO = [96, 66]
  const tI = add(add(ELBOW, dir, -10), perp, -6)
  return { dir, perp, wrist, fist, bO, bI, tO, tI }
}

const REST = geometry(0)
const B_L0 = len(REST.bO, REST.bI)
const T_L0 = len(REST.tO, REST.tI)

// A muscle belly between origin O and insertion I that bulges as it shortens
// (its volume stays the same). side: +1 bulges toward +x, -1 toward -x.
function Muscle({ O, I, L0, base, color, side, tension, glow, fibers = 3 }) {
  const L = len(O, I)
  // same volume: a shorter muscle gets much thicker, a longer one thinner
  const w = Math.max(5, Math.min(28, base * (L0 / L) ** 2.2))
  let n = [-(I[1] - O[1]) / L, (I[0] - O[0]) / L]
  if (Math.sign(n[0] || 1) !== side) n = [-n[0], -n[1]]
  const t1 = add(O, [I[0] - O[0], I[1] - O[1]], 0.14)
  const t2 = add(O, [I[0] - O[0], I[1] - O[1]], 0.86)
  const mid = add(O, [I[0] - O[0], I[1] - O[1]], 0.5)
  const outer = add(mid, n, w)
  const inner = add(mid, n, -w * 0.25)
  const body = `M${t1} Q${outer} ${t2} Q${inner} ${t1} Z`
  const fiberPaths = Array.from({ length: fibers }, (_, i) => {
    const f = (i + 1) / (fibers + 1)
    const c = add(mid, n, w * (f * 1.1 - 0.3))
    return `M${t1} Q${c} ${t2}`
  })
  return (
    <g>
      <line x1={O[0]} y1={O[1]} x2={t1[0]} y2={t1[1]} stroke={TENDON} strokeWidth="3.5" strokeLinecap="round" />
      <line x1={t2[0]} y1={t2[1]} x2={I[0]} y2={I[1]} stroke={TENDON} strokeWidth="3.5" strokeLinecap="round" />
      <path d={body} fill={color} opacity={glow ? 1 : 0.88} stroke={glow ? '#ffd34d' : 'rgba(0,0,0,0.25)'} strokeWidth={glow ? 2.5 : 1} />
      {fiberPaths.map((d, i) => (
        <path key={i} d={d} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="1" />
      ))}
      {/* tension lines beside a working muscle */}
      {tension > 0.08 &&
        [-0.18, 0, 0.18].map((k) => {
          const p = add(add(mid, [I[0] - O[0], I[1] - O[1]], k), n, w + 6)
          const q = add(p, n, 8)
          return <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={GOLD} strokeWidth="2" strokeLinecap="round" opacity={Math.min(1, tension * 1.3)} />
        })}
    </g>
  )
}

function Arm({ theta, words, bicepsWork, tricepsWork, glow, showLabels = true, partnerHand = true, dragging, onFistDown }) {
  const g = geometry(theta)
  const off = add([0, 0], g.perp, 3.5)
  return (
    <>
      {/* skin, see-through so the muscles show */}
      <line x1={SHOULDER[0]} y1={SHOULDER[1] - 10} x2={ELBOW[0]} y2={ELBOW[1]} stroke={SKIN} strokeWidth="64" strokeLinecap="round" opacity="0.32" />
      <line x1={ELBOW[0]} y1={ELBOW[1]} x2={g.wrist[0]} y2={g.wrist[1]} stroke={SKIN} strokeWidth="50" strokeLinecap="round" opacity="0.32" />
      {/* bones */}
      <line x1={SHOULDER[0]} y1={SHOULDER[1] + 8} x2={ELBOW[0]} y2={ELBOW[1]} stroke={BONE_EDGE} strokeWidth="12" strokeLinecap="round" />
      <line x1={SHOULDER[0]} y1={SHOULDER[1] + 8} x2={ELBOW[0]} y2={ELBOW[1]} stroke={BONE} strokeWidth="9" strokeLinecap="round" />
      {[1, -1].map((s) => {
        const a = add(ELBOW, off, s)
        const b = add(g.wrist, off, s)
        return <line key={s} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={BONE} strokeWidth="5.5" strokeLinecap="round" />
      })}
      <circle cx={ELBOW[0]} cy={ELBOW[1]} r="8" fill={BONE} stroke={BONE_EDGE} strokeWidth="1.5" />
      <Muscle O={g.tO} I={g.tI} L0={T_L0} base={9} color={TRICEPS} side={-1} tension={tricepsWork} glow={glow === 'triceps'} />
      <Muscle O={g.bO} I={g.bI} L0={B_L0} base={9} color={BICEPS} side={1} tension={bicepsWork} glow={glow === 'biceps' || glow === 'both'} />
      {/* the fist, and the partner's hand holding it */}
      <circle cx={g.fist[0]} cy={g.fist[1]} r="16" fill={SKIN} />
      {partnerHand && (
        <g onPointerDown={onFistDown} style={{ cursor: dragging ? 'grabbing' : 'grab', touchAction: 'none' }}>
          <circle cx={g.fist[0]} cy={g.fist[1]} r="30" fill="transparent" />
          <line x1={g.fist[0] + 24} y1={g.fist[1] + 2} x2={g.fist[0] + 74} y2={g.fist[1] + 10} stroke={HAND} strokeWidth="18" strokeLinecap="round" />
          <ellipse cx={g.fist[0] + 17} cy={g.fist[1] + 1} rx="11" ry="17" fill={HAND} />
          {[-11, -3, 5].map((dy) => (
            <path key={dy} d={`M${g.fist[0] + 14},${g.fist[1] + dy} q-12,-3 -15,4`} fill="none" stroke={HAND} strokeWidth="6.5" strokeLinecap="round" />
          ))}
          <path d={`M${g.fist[0] + 16},${g.fist[1] + 15} q-9,4 -14,-1`} fill="none" stroke={HAND} strokeWidth="7" strokeLinecap="round" />
          <circle cx={g.fist[0]} cy={g.fist[1]} r="22" fill="none" stroke={GOLD} strokeWidth="2" strokeDasharray="4 4" opacity={dragging ? 1 : 0.7} />
        </g>
      )}
      {showLabels && (
        <g fontSize="11" fontWeight="700" fontFamily="inherit">
          <text x="168" y="30" fill={BICEPS} stroke="#fff" strokeWidth="3" paintOrder="stroke">{words.labels.biceps}</text>
          <line x1="166" y1="27" x2={(g.bO[0] + g.bI[0]) / 2 + 6} y2={(g.bO[1] + g.bI[1]) / 2 - 22} stroke={BICEPS} strokeWidth="1" />
          <text x="14" y="118" fill={TRICEPS} stroke="#fff" strokeWidth="3" paintOrder="stroke">{words.labels.triceps}</text>
          <text x="14" y="40" fill={INK} stroke="#fff" strokeWidth="3" paintOrder="stroke">{words.labels.tendon}</text>
          <line x1="58" y1="42" x2={g.tO[0] - 2} y2={g.tO[1] - 4} stroke={INK} strokeWidth="1" />
          <text x="14" y="200" fill={INK} stroke="#fff" strokeWidth="3" paintOrder="stroke">{words.labels.elbow}</text>
          <line x1="54" y1="196" x2={ELBOW[0] - 10} y2={ELBOW[1]} stroke={INK} strokeWidth="1" />
        </g>
      )}
    </>
  )
}

function Tabs({ tab, setTab, labels }) {
  const keys = ['move', 'stretch', 'signal']
  return (
    <div role="tablist" className="mb-4 flex flex-wrap gap-2">
      {keys.map((k) => (
        <button
          key={k}
          type="button"
          role="tab"
          aria-selected={tab === k}
          onClick={() => setTab(k)}
          className={`rounded-sm px-4 py-2 text-sm font-medium ${tab === k ? 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-gold)] hover:border-[var(--color-gold)]'}`}
        >
          {labels[`tab_${k}`]}
        </button>
      ))}
    </div>
  )
}

function Panel({ children }) {
  return <div className="rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/60 p-4 text-base leading-relaxed text-[var(--color-titanium)]">{children}</div>
}

function Prompts({ prompts, Inline, labels }) {
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState(null)
  if (i >= prompts.length) return <p className="mt-3 font-medium text-[var(--color-paper)]">{labels.promptsDone}</p>
  const p = prompts[i]
  return (
    <div className="mt-4 border-t border-[var(--color-gold)]/20 pt-3">
      <p className="font-semibold text-[var(--color-paper)]">{p.q}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {p.options.map((o, j) => (
          <button
            key={o}
            type="button"
            onClick={() => setPicked(j)}
            disabled={picked !== null}
            className={`rounded-sm px-3 py-1.5 text-sm ${picked === j ? (j === p.answer ? 'bg-emerald-700 text-white' : 'bg-[#7a2a22] text-white') : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)] hover:border-[var(--color-gold)]'}`}
          >
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <p className="mt-2" aria-live="polite">
          <Inline text={picked === p.answer ? p.right : p.wrong} />{' '}
          <button
            type="button"
            className="ml-1 text-sm text-[var(--color-gold)] underline underline-offset-2"
            onClick={() => {
              setI(i + 1)
              setPicked(null)
            }}
          >
            {labels.next}
          </button>
        </p>
      )}
    </div>
  )
}

function MoveTab({ block, Inline }) {
  const { labels, move } = block
  const [theta, setTheta] = useState(10)
  const [dir, setDir] = useState(0) // +1 bending, -1 straightening
  const [moves, setMoves] = useState(0)
  const [dragging, setDragging] = useState(false)
  const svgRef = useRef(null)
  const last = useRef({ theta: 10, dir: 0 })

  function update(next) {
    const t = Math.max(0, Math.min(MAX, next))
    const d = t > last.current.theta + 0.5 ? 1 : t < last.current.theta - 0.5 ? -1 : last.current.dir
    if (d !== last.current.dir && d !== 0) setMoves((m) => m + 1)
    last.current = { theta: t, dir: d }
    setDir(d)
    setTheta(t)
  }

  function fromPointer(e) {
    const svg = svgRef.current
    if (!svg) return
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    const p = pt.matrixTransform(svg.getScreenCTM().inverse())
    // 0 degrees points straight down from the elbow; bending swings the
    // forearm forward and up (toward +x)
    update((Math.atan2(p.x - ELBOW[0], p.y - ELBOW[1]) * 180) / Math.PI)
  }

  useEffect(() => {
    if (!dragging) return undefined
    const move = (e) => fromPointer(e)
    const up = () => setDragging(false)
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
    }
  }, [dragging])

  const bend = theta / MAX
  const bicepsWork = dir === 1 ? 0.4 + bend * 0.6 : dir === 0 ? 0 : 0.1
  const tricepsWork = dir === -1 ? 0.4 + (1 - bend) * 0.6 : 0
  const status = dir === 1 ? move.bending : dir === -1 ? move.straightening : move.start

  return (
    <div className="grid gap-5">
      <svg ref={svgRef} viewBox="0 0 320 345" role="img" aria-label={block.alt} className="mx-auto block h-auto w-full max-w-md rounded-sm bg-white" style={{ touchAction: dragging ? 'none' : 'auto' }}>
        <Arm
          theta={theta}
          words={block}
          bicepsWork={bicepsWork}
          tricepsWork={tricepsWork}
          dragging={dragging}
          onFistDown={(e) => {
            e.preventDefault()
            setDragging(true)
          }}
        />
      </svg>
      <label className="block text-sm text-[var(--color-titanium)]">
        <span className="mb-1 flex justify-between">
          <span>{labels.straight}</span>
          <span className="font-semibold text-[var(--color-paper)]">{labels.elbowAngle}</span>
          <span>{labels.bent}</span>
        </span>
        <input type="range" min="0" max={MAX} value={Math.round(theta)} onChange={(e) => update(Number(e.target.value))} className="w-full accent-[var(--color-gold)]" aria-label={labels.elbowAngle} />
      </label>
      <Panel>
        <p aria-live="polite">
          <Inline text={status} />
        </p>
        {moves >= 4 && <Prompts prompts={block.prompts} Inline={Inline} labels={labels} />}
      </Panel>
    </div>
  )
}

function StretchTab({ block, Inline }) {
  const { labels, stretch } = block
  const [s, setS] = useState(0)
  const band = s < 0.34 ? 'relaxed' : s < 0.7 ? 'tight' : 'stretched'
  const theta = 40 * (1 - s)
  return (
    <div className="grid gap-5">
      <svg viewBox="0 0 320 345" role="img" aria-label={stretch.alt} className="mx-auto block h-auto w-full max-w-md rounded-sm bg-white">
        <Arm theta={theta} words={block} bicepsWork={s > 0.34 ? s * 0.9 : 0} tricepsWork={0} partnerHand={false} />
      </svg>
      <label className="block text-sm text-[var(--color-titanium)]">
        <span className="mb-1 flex justify-between">
          <span>{labels.relaxed}</span>
          <span>{labels.tight}</span>
          <span>{labels.stretched}</span>
        </span>
        <input type="range" min="0" max="100" value={Math.round(s * 100)} onChange={(e) => setS(Number(e.target.value) / 100)} className="w-full accent-[var(--color-gold)]" aria-label={labels.stretchSlider} />
      </label>
      <Panel>
        <p aria-live="polite">
          <Inline text={stretch[band]} />
        </p>
        <p className="mt-3 border-t border-[var(--color-gold)]/20 pt-3 text-sm">
          <Inline text={stretch.safety} />
        </p>
      </Panel>
    </div>
  )
}

function SignalTab({ block, Inline, reduced }) {
  const { signal } = block
  const [step, setStep] = useState(-1)
  const [theta, setTheta] = useState(10)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  function run() {
    timers.current.forEach(clearTimeout)
    if (reduced) {
      setStep(4)
      setTheta(120)
      return
    }
    setTheta(10)
    setStep(0)
    const ts = []
    for (let i = 1; i <= 4; i += 1) ts.push(setTimeout(() => setStep(i), i * 900))
    // the arm moves once the signal reaches the bone
    for (let k = 1; k <= 12; k += 1) ts.push(setTimeout(() => setTheta(10 + k * 9.2), 3 * 900 + k * 45))
    timers.current = ts
  }

  const NODE_X = [34, 96, 160, 224, 286]
  return (
    <div className="grid gap-5">
      <svg viewBox="0 0 320 110" role="img" aria-label={signal.alt} className="block h-auto w-full rounded-sm bg-white">
        <line x1={NODE_X[0]} y1="40" x2={NODE_X[4]} y2="40" stroke="#d8d2c4" strokeWidth="4" />
        {step >= 0 && <line x1={NODE_X[0]} y1="40" x2={NODE_X[Math.min(step, 4)]} y2="40" stroke="#ffd34d" strokeWidth="5" />}
        {NODE_X.map((x, i) => (
          <g key={x}>
            <circle cx={x} cy="40" r="18" fill={step >= i ? '#ffe68a' : '#f4f1ea'} stroke={step >= i ? GOLD : '#b9b3a6'} strokeWidth="2.5" />
            <text x={x} y="45" textAnchor="middle" fontSize="13" fontWeight="800" fill={INK} fontFamily="inherit">
              {i + 1}
            </text>
            <text x={x} y="82" textAnchor="middle" fontSize="11" fontWeight="700" fill={INK} fontFamily="inherit">
              {signal.nodes[i]}
            </text>
          </g>
        ))}
      </svg>
      <svg viewBox="0 0 320 345" role="img" aria-label={block.alt} className="mx-auto block h-auto w-full max-w-xs rounded-sm bg-white">
        <Arm theta={theta} words={block} bicepsWork={step >= 2 ? 0.8 : 0} tricepsWork={0} glow={step >= 2 ? 'biceps' : null} partnerHand={false} showLabels={false} />
      </svg>
      <Panel>
        <button type="button" onClick={run} className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]">
          {signal.button}
        </button>
        <p className="mt-3" aria-live="polite">
          <Inline text={step < 0 ? signal.intro : signal.steps[Math.min(step, 4)]} />
        </p>
      </Panel>
    </div>
  )
}

export default function MuscleLab({ block, Inline }) {
  const reduced = usePrefersReducedMotion()
  const [tab, setTab] = useState('move')
  return (
    <div className="rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/40 p-4 md:p-5">
      {block.title && <h3 className="mb-3 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <Tabs tab={tab} setTab={setTab} labels={block.labels} />
      {tab === 'move' && <MoveTab block={block} Inline={Inline} />}
      {tab === 'stretch' && <StretchTab block={block} Inline={Inline} />}
      {tab === 'signal' && <SignalTab block={block} Inline={Inline} reduced={reduced} />}
    </div>
  )
}
