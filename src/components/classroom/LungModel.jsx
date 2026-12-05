import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'

/**
 * "Hands on: build a lung model" (2026-12-05, Hero: visuals for the exercise).
 * One drawing per step of the bottle-and-balloon model. The last step is a
 * working model: pull the knot down and the lung balloon fills; push it up
 * and it empties. The bottle stands for the chest, its neck for the
 * windpipe, the inner balloon for a lung, and the stretched balloon for the
 * diaphragm.
 *
 * Block shape:
 *   { type: 'lungmodel', steps: [4 strings],
 *     labels: { lung, diaphragm, chest, windpipe, airIn, airOut, pull, push, slider },
 *     alts: [4 strings], status: { full, empty } }
 * Every word is in the block, so it stays editable with the rest of the
 * lesson copy.
 *
 * Drawn in code, no images: the figures stay sharp at any size, and the
 * colors follow the course (lung pink, diaphragm teal) on a white panel.
 */

const INK = '#1d2433'
const GLASS = '#6b8aa3'
const GLASS_FILL = 'rgba(160, 205, 230, 0.22)'
const LUNG = '#ec8f9c'
const LUNG_EDGE = '#b3342b'
const DIA = '#3f8f8a'
const DIA_EDGE = '#245e5a'
const CUT = '#b3342b'

// The bottle, upright, centered at x = cx. Full height has a rounded base;
// cut bottles end open at y = 150.
function bottlePath(cx, full) {
  const l = cx - 42
  const r = cx + 42
  const nl = cx - 10
  const nr = cx + 10
  const top = `M${l} 150 L${l} 72 C${l} 56 ${nl} 52 ${nl} 40 L${nl} 25 L${nr} 25 L${nr} 40 C${nr} 52 ${r} 56 ${r} 72 L${r} 150`
  return full ? `${top} L${r} 170 Q${r} 180 ${r - 10} 180 L${l + 10} 180 Q${l} 180 ${l} 170 Z` : top
}

function Bottle({ cx = 120, full = false }) {
  return (
    <g>
      <path d={`${bottlePath(cx, full)}${full ? '' : ' Z'}`} fill={GLASS_FILL} stroke="none" />
      <path d={bottlePath(cx, full)} fill="none" stroke={GLASS} strokeWidth="2.5" strokeLinejoin="round" />
      <rect x={cx - 12} y="20" width="24" height="6" rx="2" fill="none" stroke={GLASS} strokeWidth="2.5" />
      {!full && <ellipse cx={cx} cy="150" rx="42" ry="4" fill="none" stroke={GLASS} strokeWidth="2" />}
    </g>
  )
}

// The lung balloon: lip stretched over the bottle mouth, a neck, and a body
// whose size is set by rx and ry.
function LungBalloon({ cx = 120, rx, ry }) {
  const top = 50
  const cy = top + ry
  return (
    <g>
      <path d={`M${cx - 5} 26 L${cx - 4} ${top + 2} L${cx + 4} ${top + 2} L${cx + 5} 26 Z`} fill={LUNG} stroke={LUNG_EDGE} strokeWidth="1.5" />
      <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill={LUNG} stroke={LUNG_EDGE} strokeWidth="2" />
      <ellipse cx={cx - rx * 0.35} cy={cy - ry * 0.4} rx={rx * 0.18} ry={ry * 0.22} fill="#fff" opacity="0.45" />
      <rect x={cx - 13} y="18.5" width="26" height="8" rx="3" fill={LUNG} stroke={LUNG_EDGE} strokeWidth="1.5" />
    </g>
  )
}

// The diaphragm: the cut balloon stretched over the open bottom. `sag` moves
// its middle (negative = pushed up, positive = pulled down).
function Diaphragm({ cx = 120, sag = 6 }) {
  const midY = 150 + sag / 2
  return (
    <g>
      <path d={`M${cx - 44} 150 Q${cx} ${150 + sag} ${cx + 44} 150`} fill={DIA} fillOpacity="0.35" stroke={DIA} strokeWidth="5" strokeLinecap="round" />
      <line x1={cx} y1={midY} x2={cx} y2={midY + 12} stroke={DIA_EDGE} strokeWidth="3" strokeLinecap="round" />
      <circle cx={cx} cy={midY + 15} r="4.5" fill={DIA} stroke={DIA_EDGE} strokeWidth="2" />
    </g>
  )
}

function Label({ x, y, to, children, anchor = 'start' }) {
  return (
    <g>
      {to && <line x1={to[0]} y1={to[1]} x2={anchor === 'end' ? x + 3 : x - 3} y2={y - 3.5} stroke={INK} strokeWidth="1" />}
      <text x={x} y={y} fontSize="10.5" fontWeight="600" fill={INK} textAnchor={anchor} fontFamily="inherit">
        {children}
      </text>
    </g>
  )
}

function Panel({ alt, children, viewBox = '0 0 240 200' }) {
  return (
    <div className="rounded-sm bg-white p-2">
      <svg viewBox={viewBox} role="img" aria-label={alt} className="block h-auto w-full">
        {children}
      </svg>
    </div>
  )
}

function Step1({ alt }) {
  // A whole bottle with a dashed cut line near the base, and scissors.
  return (
    <Panel alt={alt}>
      <Bottle full />
      <line x1="70" y1="150" x2="170" y2="150" stroke={CUT} strokeWidth="2.5" strokeDasharray="7 5" />
      <g stroke="#4a4f5c" strokeWidth="2.5" fill="none" strokeLinecap="round">
        <circle cx="198" cy="141" r="6" />
        <circle cx="198" cy="159" r="6" />
        <line x1="193" y1="145" x2="172" y2="151.5" />
        <line x1="193" y1="155" x2="172" y2="148.5" />
      </g>
    </Panel>
  )
}

function Step2({ alt, labels }) {
  // The cut bottle with a balloon hanging inside, its lip over the mouth.
  return (
    <Panel alt={alt}>
      <g transform="translate(-20 0)">
        <Bottle />
        <LungBalloon cx={120} rx={11} ry={17} />
      </g>
      <path d="M100 4 Q100 12 100 16" stroke={INK} strokeWidth="2" fill="none" markerEnd="url(#lm-arrow)" />
      <Label x={168} y={80} to={[113, 70]}>{labels.lung}</Label>
      <defs>
        <marker id="lm-arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
    </Panel>
  )
}

function Step3({ alt, labels }) {
  // Left: a knotted balloon with its wide end cut off. Right: stretched over
  // the bottle's open bottom.
  return (
    <Panel alt={alt}>
      <g>
        <ellipse cx="40" cy="86" rx="22" ry="28" fill={DIA} fillOpacity="0.85" stroke={DIA_EDGE} strokeWidth="2" />
        <path d="M35 113 L45 113 L40 121 Z" fill={DIA} stroke={DIA_EDGE} strokeWidth="1.5" />
        <circle cx="40" cy="124" r="4" fill={DIA} stroke={DIA_EDGE} strokeWidth="1.5" />
        <line x1="12" y1="72" x2="68" y2="72" stroke={CUT} strokeWidth="2.5" strokeDasharray="6 4" />
        <path d="M74 100 Q84 100 92 100" stroke={INK} strokeWidth="2" fill="none" markerEnd="url(#lm-arrow3)" />
      </g>
      <g transform="translate(36 0)">
        <Bottle cx={120} />
        <LungBalloon cx={120} rx={11} ry={17} />
        <Diaphragm cx={120} sag={6} />
      </g>
      <Label x={172} y={190} to={[160, 172]}>{labels.diaphragm}</Label>
      <defs>
        <marker id="lm-arrow3" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill={INK} />
        </marker>
      </defs>
    </Panel>
  )
}

// Slider value v: 0 = pushed up, 35 = resting, 100 = pulled down.
const REST = 35
function shape(v) {
  const t = v / 100
  return {
    sag: -22 + t * 66,
    rx: 8 + t * 22,
    ry: 13 + t * 22,
  }
}

function WorkingModel({ alt, labels, status }) {
  const reduced = usePrefersReducedMotion()
  const [v, setV] = useState(REST)
  const [flow, setFlow] = useState(null) // 'in' | 'out' | null
  const raf = useRef(0)
  const quiet = useRef(0)
  const last = useRef(REST)

  useEffect(() => () => {
    cancelAnimationFrame(raf.current)
    clearTimeout(quiet.current)
  }, [])

  function set(next) {
    const dir = next > last.current ? 'in' : next < last.current ? 'out' : null
    last.current = next
    setV(next)
    if (dir) {
      setFlow(dir)
      clearTimeout(quiet.current)
      quiet.current = setTimeout(() => setFlow(null), 900)
    }
  }

  function go(target) {
    cancelAnimationFrame(raf.current)
    if (reduced) return set(target)
    const from = last.current
    const start = performance.now()
    const dur = 1100
    const tick = (now) => {
      const t = Math.min(1, (now - start) / dur)
      const e = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2
      set(Math.round(from + (target - from) * e))
      if (t < 1) raf.current = requestAnimationFrame(tick)
    }
    raf.current = requestAnimationFrame(tick)
  }

  const s = shape(v)
  const full = v >= 70
  const empty = v <= 15
  const air = flow === 'in' ? labels.airIn : flow === 'out' ? labels.airOut : null

  return (
    <div>
      <Panel alt={alt} viewBox="0 0 240 205">
        <Bottle />
        <LungBalloon rx={s.rx} ry={s.ry} />
        <Diaphragm sag={s.sag} />
        {/* Air moving through the mouth of the bottle */}
        {air && (
          <g>
            <path
              d={flow === 'in' ? 'M120 2 L120 15' : 'M120 15 L120 2'}
              stroke="#c9a24b"
              strokeWidth="3"
              fill="none"
              markerEnd="url(#lm-air)"
            />
            <text x="130" y="12" fontSize="10.5" fontWeight="700" fill="#8a6420" fontFamily="inherit">
              {air}
            </text>
          </g>
        )}
        <Label x={58} y={36} to={[108, 33]} anchor="end">{labels.windpipe}</Label>
        <Label x={62} y={112} to={[78, 108]} anchor="end">{labels.chest}</Label>
        <Label x={172} y={92} to={[120 + s.rx * 0.8, 50 + s.ry * 1.2]}>{labels.lung}</Label>
        <Label x={170} y={196} to={[150, 152 + Math.max(0, s.sag / 3)]}>{labels.diaphragm}</Label>
        <defs>
          <marker id="lm-air" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto">
            <path d="M0 0 L10 5 L0 10 Z" fill="#c9a24b" />
          </marker>
        </defs>
      </Panel>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => go(100)}
          className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
        >
          {labels.pull}
        </button>
        <button
          type="button"
          onClick={() => go(0)}
          className="rounded-sm border border-[var(--color-gold)]/50 px-4 py-2 text-sm text-[var(--color-gold)] hover:border-[var(--color-gold)]"
        >
          {labels.push}
        </button>
      </div>
      <label className="mt-3 block text-sm text-[var(--color-titanium)]">
        <span className="mb-1 block">{labels.slider}</span>
        <input
          type="range"
          min="0"
          max="100"
          value={v}
          onChange={(e) => {
            cancelAnimationFrame(raf.current)
            set(Number(e.target.value))
          }}
          className="w-full accent-[var(--color-gold)]"
        />
      </label>
      <p className="sr-only" aria-live="polite">
        {full ? status.full : empty ? status.empty : ''}
      </p>
    </div>
  )
}

export default function LungModel({ block, Inline }) {
  const { steps, labels, alts, status } = block
  const figures = [Step1, Step2, Step3]
  return (
    <ol className="grid gap-5 sm:grid-cols-2">
      {steps.map((text, i) => {
        const Fig = figures[i]
        const last = i === steps.length - 1
        return (
          <li key={i}>
            {last ? <WorkingModel alt={alts[i]} labels={labels} status={status} /> : <Fig alt={alts[i]} labels={labels} />}
            <p className="mt-3 flex gap-3 text-base leading-relaxed text-[var(--color-titanium)]">
              <span className="w-5 shrink-0 font-semibold text-[var(--color-gold)]">{i + 1}.</span>
              <span>
                <Inline text={text} />
              </span>
            </p>
          </li>
        )
      })}
    </ol>
  )
}
