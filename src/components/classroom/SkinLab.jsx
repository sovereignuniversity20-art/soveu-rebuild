import { useEffect, useRef, useState } from 'react'

import { usePrefersReducedMotion } from './MediaBlocks'

/**
 * Skin Explorer Lab (2026-12-05), Human Body Module 6. Built natively in the
 * site from the course's "Skin Explorer Lab" spec, with the melanin layer
 * from the course plan added:
 *
 *   Explore  A skin cross-section drawn in code on deep brown skin. Tap a
 *            layer or a part to read about it. A melanin slider shows how
 *            melanin stops sunlight (UV) near the surface, protecting folate
 *            in the blood, while less melanin lets more UV through to make
 *            vitamin D. A "protection" switch shows germs bouncing off the
 *            skin, then what a cut changes and why cleaning helps.
 *   Build    Build-a-Skin: pick a layer or a part, then tap where it goes.
 *            Tap-to-place instead of drag, so it works on phones and with a
 *            keyboard. When the skin is complete, "Activate" plays touch,
 *            heat and germ-shield moments.
 *
 * Block shape (every word lives in the block, so it stays editable with the
 * rest of the lesson copy):
 *   { type: 'skinlab', alt, labels: {...}, layers: { epidermis, dermis,
 *     hypodermis: { name, does, inside, why, deeper } }, parts: { melanocyte,
 *     hair, sweat, vessel, nerve, fat: { name, does, home } }, melanin:
 *     { more, middle, less }, protection: { on, cut, clean }, build: {...},
 *     activate: { touch, heat, shield } }
 */

const W = 360
const SURFACE = 44
const EPI_BOTTOM = 74
const DERM_BOTTOM = 158
const BOTTOM = 226

const INK = '#1d2433'
const DERMIS = '#e7a9a0'
const DERMIS_EDGE = '#c97f76'
const HYPO = '#f0d27a'
const HYPO_EDGE = '#d6b14f'
const FAT = '#f7e3a1'
const ARTERY = '#c0392b'
const VEIN = '#3f5fa8'
const NERVE = '#e2a514'
const SKY = '#eef3f7'
const GOLD = '#c9a24b'

const LAYERS = ['epidermis', 'dermis', 'hypodermis']
const PARTS = ['melanocyte', 'hair', 'sweat', 'vessel', 'nerve', 'fat']

// Skin tone for a melanin amount m in [0, 1]: light tan to deep brown.
function tone(m) {
  const a = [233, 196, 160]
  const b = [74, 44, 28]
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * m))
  return `rgb(${c[0]},${c[1]},${c[2]})`
}

function edgePath(y0, amp = 5, period = 18) {
  const pts = []
  for (let x = 0; x <= W; x += 6) pts.push(`${x},${(y0 + amp * Math.sin(x / period)).toFixed(1)}`)
  return pts
}
const EPI_EDGE = edgePath(EPI_BOTTOM)
const epidermisPath = `M0,${SURFACE} L${W},${SURFACE} L${EPI_EDGE.slice().reverse().join(' L')} Z`
const dermisPath = `M${EPI_EDGE.join(' L')} L${W},${DERM_BOTTOM} L0,${DERM_BOTTOM} Z`
const hypoPath = `M0,${DERM_BOTTOM} L${W},${DERM_BOTTOM} L${W},${BOTTOM} L0,${BOTTOM} Z`
const LAYER_PATH = { epidermis: epidermisPath, dermis: dermisPath, hypodermis: hypoPath }
const LAYER_FILL = { dermis: DERMIS, hypodermis: HYPO }
const LAYER_LABEL_Y = { epidermis: 62, dermis: 100, hypodermis: 196 }

const MELANOCYTE_X = [30, 95, 160, 225, 290, 345]

// ---------- the drawing ----------

function Melanocytes({ m }) {
  return (
    <g>
      {MELANOCYTE_X.map((x) => {
        const y = EPI_BOTTOM - 4 + 5 * Math.sin(x / 18)
        return (
          <g key={x}>
            <path d={`M${x - 9},${y - 9} L${x},${y} L${x + 8},${y - 11} M${x},${y} L${x + 1},${y - 13}`} stroke="#2b1a10" strokeWidth="1.6" fill="none" strokeLinecap="round" />
            <ellipse cx={x} cy={y} rx="5" ry="3.6" fill="#2b1a10" />
            <circle cx={x - 1} cy={y - 0.5} r="1.3" fill="#6b4a33" />
          </g>
        )
      })}
      {/* melanin granules passed up into the skin cells */}
      {Array.from({ length: Math.round(6 + m * 46) }, (_, i) => {
        const x = (i * 53.7) % W
        const y = SURFACE + 6 + ((i * 17.3) % (EPI_BOTTOM - SURFACE - 14))
        return <circle key={i} cx={x} cy={y} r="1.3" fill="#2b1a10" opacity={0.35 + m * 0.5} />
      })}
    </g>
  )
}

function Hair() {
  return (
    <g>
      <path d="M58,146 C54,120 60,80 62,46 L74,46 C76,80 82,120 78,146 C76,154 60,154 58,146 Z" fill="#c98d6f" stroke="#8e5a42" strokeWidth="1.2" />
      <ellipse cx="68" cy="146" rx="9" ry="7" fill="#9a5f45" />
      <path d="M68,146 C67,110 68,70 68,40 C68,26 76,14 86,6" stroke="#1f140e" strokeWidth="3.2" fill="none" strokeLinecap="round" />
    </g>
  )
}

function Sweat() {
  return (
    <g>
      <path d="M300,44 L300,58 C298,80 304,100 300,128" stroke="#4f8fb8" strokeWidth="2.4" fill="none" />
      <path d="M300,128 c-10,0 -14,6 -8,12 c6,6 18,2 16,-6 c-2,-8 -16,-6 -18,2 c-2,8 10,14 18,8 c8,-6 2,-16 -8,-16" stroke="#4f8fb8" strokeWidth="2.6" fill="#cfe5f2" fillOpacity="0.6" />
      <ellipse cx="300" cy="44" rx="3" ry="1.6" fill="#2f6f99" />
    </g>
  )
}

function Vessels() {
  return (
    <g fill="none" strokeLinecap="round">
      <path d="M0,112 C40,104 70,122 110,112 C150,102 190,122 230,112 C270,102 310,122 360,112" stroke={ARTERY} strokeWidth="4.5" />
      <path d="M0,126 C40,118 70,136 110,126 C150,116 190,136 230,126 C270,116 310,136 360,126" stroke={VEIN} strokeWidth="4.5" />
      {/* capillary loops reaching up toward the epidermis */}
      {[110, 230].map((x) => (
        <path key={x} d={`M${x},112 C${x - 4},96 ${x + 8},84 ${x + 12},96 C${x + 14},106 ${x + 6},118 ${x + 2},126`} stroke="#b0556b" strokeWidth="1.8" />
      ))}
    </g>
  )
}

function Nerve({ glow }) {
  return (
    <g fill="none" strokeLinecap="round">
      <path d="M150,226 C150,190 168,170 176,140 C182,118 178,100 184,84" stroke={glow ? '#ffd34d' : NERVE} strokeWidth={glow ? 4 : 2.6} />
      <path d="M176,120 C168,108 162,96 160,84 M180,104 C192,98 200,92 204,82" stroke={glow ? '#ffd34d' : NERVE} strokeWidth={glow ? 3 : 2} />
      {[
        [184, 82],
        [160, 82],
        [204, 80],
      ].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r={glow ? 4.5 : 3.2} fill={glow ? '#ffe68a' : '#f6d06a'} stroke={NERVE} strokeWidth="1.2" />
      ))}
    </g>
  )
}

function Fat() {
  const blobs = []
  for (let r = 0; r < 3; r += 1)
    for (let c = 0; c < 9; c += 1) {
      const x = 14 + c * 42 + (r % 2) * 20
      const y = 172 + r * 19
      if (x < W - 8) blobs.push(<ellipse key={`${r}${c}`} cx={x} cy={y} rx="17" ry="8.5" fill={FAT} stroke={HYPO_EDGE} strokeWidth="1" />)
    }
  return <g>{blobs}</g>
}

const PART_DRAW = {
  melanocyte: ({ m }) => <Melanocytes m={m} />,
  hair: () => <Hair />,
  sweat: () => <Sweat />,
  vessel: () => <Vessels />,
  nerve: ({ glow }) => <Nerve glow={glow} />,
  fat: () => <Fat />,
}
// Where each part sits, for its tap target and label.
const PART_HIT = {
  melanocyte: { x: 205, y: 58, w: 50, h: 18, lx: 230, ly: 62 },
  hair: { x: 54, y: 4, w: 34, h: 152, lx: 92, ly: 30 },
  sweat: { x: 284, y: 44, w: 34, h: 104, lx: 226, ly: 152 },
  vessel: { x: 0, y: 100, w: 120, h: 32, lx: 4, ly: 100 },
  nerve: { x: 146, y: 76, w: 64, h: 70, lx: 214, ly: 92 },
  fat: { x: 200, y: 162, w: 120, h: 56, lx: 240, ly: 222 },
}
const PART_ORDER = ['fat', 'vessel', 'nerve', 'sweat', 'hair', 'melanocyte']

function Drawing({ m, show, placedParts, highlight, labels, words, overlay, glowNerve, onPick, alt, children }) {
  const has = (k) => show.includes(k)
  return (
    <svg viewBox={`0 0 ${W} ${BOTTOM + 6}`} role="img" aria-label={alt} className="block h-auto w-full rounded-sm bg-white">
      <rect x="0" y="0" width={W} height={SURFACE} fill={SKY} />
      {LAYERS.map((k) =>
        has(k) ? (
          <path
            key={k}
            d={LAYER_PATH[k]}
            fill={k === 'epidermis' ? tone(m) : LAYER_FILL[k]}
            stroke={k === 'epidermis' ? 'rgba(0,0,0,0.25)' : k === 'dermis' ? DERMIS_EDGE : HYPO_EDGE}
            strokeWidth="1"
          />
        ) : (
          <path key={k} d={LAYER_PATH[k]} fill="#f6f6f4" stroke="#b9b9b4" strokeWidth="1.2" strokeDasharray="5 4" />
        ),
      )}
      {/* the thin, tougher top of the epidermis */}
      {has('epidermis') && <line x1="0" y1={SURFACE + 1} x2={W} y2={SURFACE + 1} stroke="rgba(255,255,255,0.35)" strokeWidth="2" />}
      {PART_ORDER.filter((p) => placedParts.includes(p)).map((p) => {
        const Draw = PART_DRAW[p]
        return <Draw key={p} m={m} glow={p === 'nerve' && glowNerve} />
      })}
      {highlight && LAYERS.includes(highlight) && <path d={LAYER_PATH[highlight]} fill="none" stroke={GOLD} strokeWidth="3.5" />}
      {highlight && PART_HIT[highlight] && (
        <rect x={PART_HIT[highlight].x} y={PART_HIT[highlight].y} width={PART_HIT[highlight].w} height={PART_HIT[highlight].h} rx="6" fill="none" stroke={GOLD} strokeWidth="3" />
      )}
      {overlay}
      {labels && (
        <g fontSize="11" fontWeight="700" fill={INK} fontFamily="inherit">
          {LAYERS.filter(has).map((k) => (
            <text key={k} x={W - 8} y={LAYER_LABEL_Y[k]} textAnchor="end" stroke="#fff" strokeWidth="3" paintOrder="stroke" fill={k === 'epidermis' && m > 0.45 ? '#fff' : INK} style={k === 'epidermis' && m > 0.45 ? { stroke: 'rgba(0,0,0,0.5)' } : undefined}>
              {words.layers[k].name}
            </text>
          ))}
          {PART_ORDER.filter((p) => placedParts.includes(p) && p !== 'melanocyte').map((p) => (
            <text key={p} x={PART_HIT[p].lx} y={PART_HIT[p].ly} fontSize="10" stroke="#fff" strokeWidth="3" paintOrder="stroke">
              {words.parts[p].name}
            </text>
          ))}
        </g>
      )}
      {/* tap targets (invisible), parts above layers */}
      {onPick && (
        <g>
          {LAYERS.map((k) => (
            <path key={k} d={LAYER_PATH[k]} fill="transparent" className="cursor-pointer" onClick={() => onPick(k)} />
          ))}
          {PART_ORDER.filter((p) => placedParts.includes(p)).map((p) => {
            const h = PART_HIT[p]
            return <rect key={p} x={h.x} y={h.y} width={h.w} height={h.h} fill="transparent" className="cursor-pointer" onClick={() => onPick(p)} />
          })}
        </g>
      )}
      {children}
    </svg>
  )
}

// ---------- sunlight and melanin ----------

function SunOverlay({ m, words }) {
  // Deeper UV with less melanin. Folate rides in the blood vessels (y ~112).
  const depth = SURFACE + 10 + (1 - m) * 86
  const reachesBlood = depth > 104
  const xs = [40, 115, 190, 265, 330]
  const dCount = Math.round(1 + (1 - m) * 4)
  return (
    <g>
      <circle cx="16" cy="10" r="9" fill="#f5c542" />
      {xs.map((x) => (
        <g key={x}>
          <line x1={x - 14} y1={2} x2={x} y2={depth} stroke="#8e44ad" strokeWidth="2.2" strokeDasharray="5 3" />
          <circle cx={x} cy={depth} r="3.5" fill="#8e44ad" opacity="0.8" />
        </g>
      ))}
      <text x={W - 6} y={14} textAnchor="end" fontSize="10.5" fontWeight="700" fill="#6b2f86" fontFamily="inherit">
        {words.labels.uv}
      </text>
      {/* vitamin D forms in the epidermis */}
      {Array.from({ length: dCount }, (_, i) => (
        <g key={i}>
          <circle cx={40 + i * 44} cy={SURFACE + 16} r="7" fill="#fff6d6" stroke="#d4a017" strokeWidth="1.2" />
          <text x={40 + i * 44} y={SURFACE + 19.5} textAnchor="middle" fontSize="9" fontWeight="800" fill="#8a6420" fontFamily="inherit">
            D
          </text>
        </g>
      ))}
      {/* folate in the blood: safe (green) or broken down (purple) */}
      {[130, 200, 250].map((x) => (
        <g key={x}>
          <circle cx={x} cy={118} r="5" fill={reachesBlood ? '#c39bd3' : '#7bc96f'} stroke={reachesBlood ? '#8e44ad' : '#3c8d2f'} strokeWidth="1.2" />
          {reachesBlood && <path d={`M${x - 4},${114} L${x + 4},${122} M${x + 4},${114} L${x - 4},${122}`} stroke="#5b2a72" strokeWidth="1.4" />}
        </g>
      ))}
      <text x="130" y="146" textAnchor="middle" fontSize="9.5" fontWeight="700" fill={INK} stroke="#fff" strokeWidth="3" paintOrder="stroke" fontFamily="inherit">
        {words.labels.folate}
      </text>
      <text x={40 + (dCount - 1) * 44 + 13} y={SURFACE + 20} fontSize="9.5" fontWeight="700" fill="#fff" stroke="rgba(0,0,0,0.55)" strokeWidth="3" paintOrder="stroke" fontFamily="inherit">
        {words.labels.vitaminD}
      </text>
    </g>
  )
}

// ---------- germs ----------

function Germ({ x, y, color = '#7d5ba6' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r="5" fill={color} opacity="0.85" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <line key={a} x1={Math.cos((a * Math.PI) / 180) * 5} y1={Math.sin((a * Math.PI) / 180) * 5} x2={Math.cos((a * Math.PI) / 180) * 8} y2={Math.sin((a * Math.PI) / 180) * 8} stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      ))}
    </g>
  )
}

function GermsOverlay({ cut, cleaned, reduced }) {
  const xs = [40, 110, 180, 320]
  const CUTX = 252
  return (
    <g>
      {xs.map((x, i) => (
        <g key={x}>
          {!reduced && <animateTransform attributeName="transform" type="translate" values={`0 0; 0 ${SURFACE - 20}; 0 0`} dur={`${1.6 + i * 0.3}s`} repeatCount="indefinite" />}
          <Germ x={x} y={12} color={i % 2 ? '#5a8f3c' : '#7d5ba6'} />
        </g>
      ))}
      {cut && !cleaned && (
        <g>
          <path d={`M${CUTX - 12},${SURFACE - 1} L${CUTX},${EPI_BOTTOM + 8} L${CUTX + 12},${SURFACE - 1} Z`} fill={DERMIS} stroke="#b3342b" strokeWidth="1.5" />
          <g>
            {!reduced && <animateTransform attributeName="transform" type="translate" values="0 0; 0 64" dur="2.4s" repeatCount="indefinite" />}
            <Germ x={CUTX} y={18} color="#b3342b" />
          </g>
        </g>
      )}
      {cut && cleaned && (
        <g>
          <rect x={CUTX - 26} y={SURFACE - 10} width="52" height="14" rx="5" fill="#e9c8a0" stroke="#b88d5e" strokeWidth="1.2" />
          {[0, 1, 2, 3].map((i) => (
            <circle key={i} cx={CUTX - 9 + i * 6} cy={SURFACE - 3} r="0.9" fill="#b88d5e" />
          ))}
        </g>
      )}
    </g>
  )
}

// ---------- activate ----------

function ActivateOverlay({ step, reduced }) {
  if (step === 'touch')
    return (
      <g>
        <path d="M184,8 C176,8 172,18 176,30 L180,42 L190,42 L194,30 C198,18 192,8 184,8 Z" fill="#8a5a3c" stroke="#5c3a24" strokeWidth="1.2">
          {!reduced && <animateTransform attributeName="transform" type="translate" values="0 -6; 0 0; 0 -6" dur="1.2s" repeatCount="indefinite" />}
        </path>
      </g>
    )
  if (step === 'heat')
    return (
      <g>
        <circle cx="330" cy="14" r="9" fill="#f39c12" />
        {[0, 1, 2].map((i) => (
          <path key={i} d={`M${296 + i * 4},40 c-3,-4 -3,-8 0,-11 c3,3 3,7 0,11 Z`} fill="#6fb7e3" stroke="#2f6f99" strokeWidth="0.8">
            {!reduced && <animateTransform attributeName="transform" type="translate" values="0 6; 0 -12" dur={`${1 + i * 0.35}s`} repeatCount="indefinite" />}
          </path>
        ))}
      </g>
    )
  if (step === 'shield') return <GermsOverlay cut={false} cleaned={false} reduced={reduced} />
  return null
}

// ---------- the block ----------

function Tabs({ tab, setTab, labels }) {
  const btn = (k, text) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === k}
      onClick={() => setTab(k)}
      className={`rounded-sm px-4 py-2 text-sm font-medium ${tab === k ? 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-gold)] hover:border-[var(--color-gold)]'}`}
    >
      {text}
    </button>
  )
  return (
    <div role="tablist" className="mb-4 flex flex-wrap gap-2">
      {btn('explore', labels.explore)}
      {btn('build', labels.build)}
    </div>
  )
}

function Toggle({ on, onChange, children }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={() => onChange(!on)}
      className={`rounded-sm px-3 py-1.5 text-sm ${on ? 'bg-[var(--color-gold)]/90 text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-titanium)] hover:border-[var(--color-gold)]'}`}
    >
      {children}
    </button>
  )
}

function InfoPanel({ pick, words, Inline, explorer }) {
  if (!pick) return <p className="text-base leading-relaxed text-[var(--color-titanium)]">{words.labels.tapPrompt}</p>
  const layer = words.layers[pick]
  const part = words.parts[pick]
  const item = layer || part
  return (
    <div className="text-base leading-relaxed text-[var(--color-titanium)]">
      <h4 className="font-impact text-xl uppercase tracking-wide text-[var(--color-paper)]">{item.name}</h4>
      <p className="mt-2">
        <Inline text={item.does} />
      </p>
      {layer?.inside && (
        <p className="mt-2">
          <span className="font-semibold text-[var(--color-paper)]">{words.labels.inside} </span>
          <Inline text={layer.inside} />
        </p>
      )}
      {layer?.why && (
        <p className="mt-2">
          <span className="font-semibold text-[var(--color-paper)]">{words.labels.why} </span>
          <Inline text={layer.why} />
        </p>
      )}
      {explorer && layer?.deeper && (
        <p className="mt-3 border-l-2 border-[var(--color-gold)]/60 pl-3">
          <span className="font-semibold text-[var(--color-gold)]">{words.labels.deeper} </span>
          <Inline text={layer.deeper} />
        </p>
      )}
    </div>
  )
}

function Explore({ words, Inline, reduced }) {
  const [m, setM] = useState(0.8)
  const [pick, setPick] = useState(null)
  const [labels, setLabels] = useState(false)
  const [sun, setSun] = useState(false)
  const [germs, setGerms] = useState(false)
  const [cut, setCut] = useState(false)
  const [cleaned, setCleaned] = useState(false)
  const [explorer, setExplorer] = useState(false)
  const band = m > 0.66 ? 'more' : m < 0.33 ? 'less' : 'middle'

  const overlay = (
    <>
      {sun && <SunOverlay m={m} words={words} />}
      {germs && <GermsOverlay cut={cut} cleaned={cleaned} reduced={reduced} />}
    </>
  )
  const status = germs ? (cut ? (cleaned ? words.protection.clean : words.protection.cut) : words.protection.on) : null

  return (
    <div className="grid gap-5">
      <div>
        <Drawing
          m={m}
          show={LAYERS}
          placedParts={PARTS}
          highlight={pick}
          labels={labels}
          words={words}
          overlay={overlay}
          onPick={(k) => setPick(k)}
          alt={words.alt}
        />
        <label className="mt-3 block text-sm text-[var(--color-titanium)]">
          <span className="mb-1 flex justify-between">
            <span>{words.labels.melaninLess}</span>
            <span className="font-semibold text-[var(--color-paper)]">{words.labels.melanin}</span>
            <span>{words.labels.melaninMore}</span>
          </span>
          <input type="range" min="0" max="100" value={Math.round(m * 100)} onChange={(e) => setM(Number(e.target.value) / 100)} className="w-full accent-[var(--color-gold)]" aria-label={words.labels.melanin} />
        </label>
        <div className="mt-3 flex flex-wrap gap-2">
          <Toggle on={labels} onChange={setLabels}>{words.labels.showLabels}</Toggle>
          <Toggle on={sun} onChange={setSun}>{words.labels.sun}</Toggle>
          <Toggle
            on={germs}
            onChange={(v) => {
              setGerms(v)
              if (!v) {
                setCut(false)
                setCleaned(false)
              }
            }}
          >
            {words.labels.protection}
          </Toggle>
          {germs && !cut && (
            <button type="button" onClick={() => setCut(true)} className="rounded-sm border border-[#b3342b]/60 px-3 py-1.5 text-sm text-[var(--color-titanium)] hover:border-[#b3342b]">
              {words.labels.cut}
            </button>
          )}
          {germs && cut && !cleaned && (
            <button type="button" onClick={() => setCleaned(true)} className="rounded-sm border border-[var(--color-gold)]/60 px-3 py-1.5 text-sm text-[var(--color-titanium)] hover:border-[var(--color-gold)]">
              {words.labels.clean}
            </button>
          )}
        </div>
        <p className="mt-3 text-sm text-[var(--color-titanium)]">{words.labels.partsList}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {[...LAYERS, ...PARTS].map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={pick === k}
              onClick={() => setPick(k)}
              className={`rounded-full px-3 py-1 text-xs ${pick === k ? 'bg-[var(--color-paper)] text-[var(--color-onyx)]' : 'border border-[var(--color-titanium)]/30 text-[var(--color-titanium)] hover:border-[var(--color-gold)]'}`}
            >
              {(words.layers[k] || words.parts[k]).name}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/60 p-4">
        <div className="mb-3 flex items-center justify-between gap-2">
          <span className="text-xs uppercase tracking-wider text-[var(--color-gold)]">{explorer ? words.labels.explorerMode : words.labels.foundationsMode}</span>
          <Toggle on={explorer} onChange={setExplorer}>{words.labels.learnMore}</Toggle>
        </div>
        <InfoPanel pick={pick} words={words} Inline={Inline} explorer={explorer} />
        {sun && (
          <p className="mt-4 border-t border-[var(--color-gold)]/20 pt-3 text-base leading-relaxed text-[var(--color-titanium)]">
            <Inline text={words.melanin[band]} />
          </p>
        )}
        {status && (
          <p className="mt-4 border-t border-[var(--color-gold)]/20 pt-3 text-base leading-relaxed text-[var(--color-titanium)]">
            <Inline text={status} />
          </p>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {sun ? words.melanin[band] : ''} {status || ''}
      </p>
    </div>
  )
}

function Build({ words, Inline, reduced }) {
  const b = words.build
  const [slots, setSlots] = useState([null, null, null]) // what sits in top, middle, bottom
  const [parts, setParts] = useState([])
  const [held, setHeld] = useState(null)
  const [msg, setMsg] = useState(b.intro)
  const [step, setStep] = useState(null)
  const timers = useRef([])
  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const layersDone = slots.every((s, i) => s === LAYERS[i])
  const allDone = layersDone && PARTS.every((p) => parts.includes(p))
  const tray = [...LAYERS.filter((l) => !slots.includes(l)), ...PARTS.filter((p) => !parts.includes(p))]

  function place(zone) {
    if (!held) {
      setMsg(b.pickFirst)
      return
    }
    if (LAYERS.includes(held)) {
      const i = LAYERS.indexOf(zone)
      if (slots[i]) return setMsg(b.slotFull)
      if (held === zone) {
        const next = slots.slice()
        next[i] = held
        setSlots(next)
        setMsg(b.correct[held])
        setHeld(null)
      } else setMsg(b.tryLayer)
      return
    }
    // a part
    const home = words.parts[held].home
    if (!slots[LAYERS.indexOf(home)]) return setMsg(b.layersFirst)
    if (zone === home) {
      setParts([...parts, held])
      setMsg(b.correct[held])
      setHeld(null)
    } else setMsg(b.tryPart)
  }

  function activate() {
    timers.current.forEach(clearTimeout)
    const seq = ['touch', 'heat', 'shield']
    seq.forEach((s, i) => timers.current.push(setTimeout(() => setStep(s), i * 3200)))
    timers.current.push(setTimeout(() => setStep('done'), seq.length * 3200))
  }

  function reset() {
    timers.current.forEach(clearTimeout)
    setSlots([null, null, null])
    setParts([])
    setHeld(null)
    setStep(null)
    setMsg(b.intro)
  }

  const shown = LAYERS.filter((l, i) => slots[i] === l)
  const caption = step && step !== 'done' ? words.activate[step] : step === 'done' ? b.complete : null

  return (
    <div className="grid gap-5">
      <div>
        <Drawing
          m={0.8}
          show={shown}
          placedParts={parts}
          labels
          words={words}
          glowNerve={step === 'touch'}
          overlay={<ActivateOverlay step={step} reduced={reduced} />}
          onPick={(k) => place(LAYERS.includes(k) ? k : words.parts[k].home)}
          alt={b.alt}
        />
        {tray.length > 0 && <p className="mt-3 text-sm text-[var(--color-titanium)]">{b.trayLabel}</p>}
        <div className="mt-2 flex flex-wrap gap-2">
          {tray.map((k) => (
            <button
              key={k}
              type="button"
              aria-pressed={held === k}
              onClick={() => {
                setHeld(k)
                setMsg(b.nowTap.replace('{item}', (words.layers[k] || words.parts[k]).name))
              }}
              className={`rounded-sm px-3 py-1.5 text-sm ${held === k ? 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border border-[var(--color-gold)]/40 text-[var(--color-paper)] hover:border-[var(--color-gold)]'}`}
            >
              {(words.layers[k] || words.parts[k]).name}
            </button>
          ))}
        </div>
        {/* keyboard route: the three layers as buttons */}
        <div className="mt-3 flex flex-wrap gap-2" aria-label={b.zonesLabel}>
          {LAYERS.map((z, i) => (
            <button key={z} type="button" onClick={() => place(z)} className="rounded-sm border border-[var(--color-titanium)]/30 px-3 py-1.5 text-xs text-[var(--color-titanium)] hover:border-[var(--color-gold)]">
              {b.zones[i]}
            </button>
          ))}
        </div>
      </div>
      <div className="rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/60 p-4 text-base leading-relaxed text-[var(--color-titanium)]">
        <p aria-live="polite">
          <Inline text={caption || (allDone ? b.complete : msg)} />
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {allDone && (
            <button type="button" onClick={activate} className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]">
              {b.activate}
            </button>
          )}
          <button type="button" onClick={reset} className="rounded-sm border border-[var(--color-gold)]/40 px-4 py-2 text-sm text-[var(--color-gold)] hover:border-[var(--color-gold)]">
            {b.reset}
          </button>
        </div>
      </div>
    </div>
  )
}

export default function SkinLab({ block, Inline }) {
  const reduced = usePrefersReducedMotion()
  const [tab, setTab] = useState('explore')
  return (
    <div className="rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/40 p-4 md:p-5">
      {block.title && <h3 className="mb-3 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <Tabs tab={tab} setTab={setTab} labels={block.labels} />
      {tab === 'explore' ? <Explore words={block} Inline={Inline} reduced={reduced} /> : <Build words={block} Inline={Inline} reduced={reduced} />}
    </div>
  )
}
