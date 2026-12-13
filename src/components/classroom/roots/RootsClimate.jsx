import { useState } from 'react'

import { BODY, BTN, PILL_OFF, PILL_ON, useLabSave } from './RootsLabs'
import { Shell } from './RootsPlants'

/**
 * Roots and Resilience Module 9, "Climate Change & Climate Justice"
 * (2026-12-13). Three small interactives, all data driven from the draft
 * JSON. Nothing leaves the page except a Portfolio save the scholar chooses.
 */

function Saver({ save, status, note, promptId, payload, label = 'Save to my Portfolio', disabled }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-3">
      <button type="button" className={BTN} disabled={disabled || status === 'saving'} onClick={() => save(promptId, payload)}>
        {status === 'saving' ? 'Saving' : label}
      </button>
      {note}
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* 1. Climate chain: build the chain one link at a time                  */

/**
 * { type: 'climatechain', title, intro, promptId, chain: [{ id, label, why, hint }], pool: [ids in a scrambled order],
 *   wrong, breaks: [{ id, label, idea }] (one for each link, link i joins chain[i] to chain[i+1]), breakAsk, done }
 */
export function ClimateChain({ block, where }) {
  const { chain } = block
  const [built, setBuilt] = useState([chain[0].id])
  const [msg, setMsg] = useState(null)
  const [brk, setBrk] = useState(null)
  const { status, setStatus, save, note } = useLabSave(where)
  const complete = built.length === chain.length
  const next = chain[built.length]
  const choices = block.pool.filter((id) => !built.includes(id)).map((id) => chain.find((c) => c.id === id))
  const pick = (c) => {
    if (c.id === next.id) {
      setBuilt([...built, c.id])
      setMsg({ ok: true, text: c.why })
    } else {
      setMsg({ ok: false, text: `${block.wrong} ${chain[built.length - 1].hint}` })
    }
  }
  const chosen = block.breaks.find((b) => b.id === brk)
  return (
    <Shell block={block}>
      <ol className="mt-4 flex flex-wrap items-center gap-2" aria-label="Your chain so far">
        {built.map((id, i) => {
          const c = chain.find((x) => x.id === id)
          return (
            <li key={id} className="flex items-center gap-2">
              <span className={`rounded border px-3 py-2 text-sm font-semibold ${PILL_ON}`}>{c.label}</span>
              {i < built.length - 1 && (
                <span aria-hidden="true" className="text-[#e0b85a]">
                  →
                </span>
              )}
            </li>
          )
        })}
        {!complete && (
          <li className="flex items-center gap-2">
            <span aria-hidden="true" className="text-[#e0b85a]">
              →
            </span>
            <span className="rounded border border-dashed border-white/30 px-3 py-2 text-sm text-[var(--color-titanium)]">?</span>
          </li>
        )}
      </ol>
      {!complete && (
        <div className="mt-4">
          <p className="font-semibold text-[var(--color-paper)]">What happens next after “{chain[built.length - 1].label}”?</p>
          <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Pick the next link">
            {choices.map((c) => (
              <button key={c.id} type="button" onClick={() => pick(c)} className={`rounded-full border px-3 py-1.5 text-sm ${PILL_OFF}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      )}
      {msg && (
        <p aria-live="polite" className={`mt-3 rounded border p-3 text-sm ${msg.ok ? 'border-[#c9a24b]/40 text-[var(--color-titanium)]' : 'border-white/15 text-[var(--color-titanium)]'}`}>
          <span className="font-semibold text-[var(--color-paper)]">{msg.ok ? 'Connected. ' : 'Not yet. '}</span>
          {msg.text}
        </p>
      )}
      {complete && (
        <div className="mt-5">
          <p className="font-semibold text-[var(--color-paper)]">{block.breakAsk}</p>
          <div className="mt-2 flex flex-wrap gap-2" role="radiogroup" aria-label="Where to break the chain">
            {block.breaks.map((b) => (
              <button
                key={b.id}
                type="button"
                role="radio"
                aria-checked={brk === b.id}
                onClick={() => {
                  setBrk(b.id)
                  status === 'saved' && setStatus(null)
                }}
                className={`rounded-full border px-3 py-1.5 text-sm ${brk === b.id ? PILL_ON : PILL_OFF}`}
              >
                {b.label}
              </button>
            ))}
          </div>
          {chosen && (
            <div aria-live="polite" className="mt-3 rounded border border-[#c9a24b]/40 p-3 text-sm text-[var(--color-titanium)]">
              {chosen.idea}
            </div>
          )}
          {chosen && block.done && <p className={`${BODY} mt-3`}>{block.done}</p>}
          {chosen && <Saver save={save} status={status} note={note} promptId={block.promptId} payload={{ lab: block.title, chain: chain.map((c) => c.label), where_i_would_break_it: chosen.label }} />}
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Heat layers: an illustrated neighborhood, four layers               */

const GRADE = { A: '#5fa65a', B: '#5b8fc7', C: '#d9bf4a', D: '#c9503c' }

function mixHex(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`
}

function word(v, low, mid, high) {
  return v < 0.34 ? low : v < 0.67 ? mid : high
}

/**
 * { type: 'heatlayers', title, intro, note, layers: [{id,label}], cells: [[ [grade, trees 0-1, pavement 0-1], ... ] x rows ],
 *   notes: { A, B, C, D }, done }
 * This is an invented neighborhood used as an illustration. It shows a pattern, not real measurements.
 */
export function HeatLayers({ block }) {
  const [layer, setLayer] = useState('map')
  const [seen, setSeen] = useState({ map: true })
  const [sel, setSel] = useState(null)
  const rows = block.cells.length
  const cols = block.cells[0].length
  const W = 100
  const Hh = 80
  const heatOf = (t, p) => Math.max(0, Math.min(1, (p * 0.62 + (1 - t) * 0.5) / 1.0))
  const go = (id) => {
    setLayer(id)
    setSeen((s) => ({ ...s, [id]: true }))
  }
  const cur = sel ? { g: block.cells[sel[0]][sel[1]][0], t: block.cells[sel[0]][sel[1]][1], p: block.cells[sel[0]][sel[1]][2] } : null
  return (
    <Shell block={block}>
      <div role="radiogroup" aria-label="Map layer" className="mt-3 flex flex-wrap gap-2">
        {block.layers.map((l) => (
          <button
            key={l.id}
            type="button"
            role="radio"
            aria-checked={layer === l.id}
            onClick={() => go(l.id)}
            className={`rounded-full border px-3 py-1.5 text-sm ${layer === l.id ? PILL_ON : PILL_OFF}`}
          >
            {l.label}
          </button>
        ))}
      </div>
      <svg
        viewBox={`0 0 ${cols * W} ${rows * Hh}`}
        className="mt-3 w-full rounded border border-white/15"
        role="img"
        aria-label={`An invented neighborhood of ${rows * cols} blocks shown with the layer: ${block.layers.find((l) => l.id === layer).label}.`}
      >
        {block.cells.map((row, r) =>
          row.map(([g, t, p], c) => {
            const heat = heatOf(t, p)
            const fill = layer === 'map' ? GRADE[g] : layer === 'trees' ? mixHex('#3a3a30', '#4f9a3f', t) : layer === 'pave' ? mixHex('#3d4a38', '#9a9aa0', p) : mixHex('#e8c76a', '#c13d2a', heat)
            const on = sel && sel[0] === r && sel[1] === c
            return (
              <g key={`${r}-${c}`}>
                <rect
                  x={c * W + 3}
                  y={r * Hh + 3}
                  width={W - 6}
                  height={Hh - 6}
                  rx="6"
                  fill={fill}
                  stroke={on ? '#f4f1ea' : 'transparent'}
                  strokeWidth="3"
                  style={{ cursor: 'pointer', transition: 'fill .4s' }}
                  onClick={() => setSel([r, c])}
                />
                {layer === 'trees' &&
                  Array.from({ length: Math.round(t * 5) }, (_, k) => <circle key={k} cx={c * W + 18 + k * 15} cy={r * Hh + 24 + (k % 2) * 22} r="7" fill="#2f6b2f" pointerEvents="none" />)}
                {layer === 'pave' && <rect x={c * W + 14} y={r * Hh + 18} width={(W - 28) * p} height="12" rx="3" fill="#2d2f33" opacity="0.55" pointerEvents="none" />}
                <text x={c * W + W / 2} y={r * Hh + Hh / 2 + 22} textAnchor="middle" fontSize="15" fontWeight="700" fill={layer === 'map' ? '#1b1b16' : '#f4f1ea'} pointerEvents="none">
                  {layer === 'map' ? g : ''}
                </text>
              </g>
            )
          })
        )}
      </svg>
      <p className="mt-1 text-xs text-[var(--color-titanium)]">{block.note}</p>
      <div className="mt-3 rounded border border-white/15 p-3" aria-live="polite">
        {cur ? (
          <>
            <p className="font-semibold text-[var(--color-paper)]">
              Block graded {cur.g} on the old map: {word(cur.t, 'few trees', 'some trees', 'many trees')}, {word(cur.p, 'little pavement', 'some pavement', 'lots of pavement')},{' '}
              {word(heatOf(cur.t, cur.p), 'cooler afternoons', 'warm afternoons', 'the hottest afternoons')}.
            </p>
            <p className={`${BODY} mt-1 text-sm`}>{block.notes[cur.g]}</p>
          </>
        ) : (
          <p className={`${BODY} text-sm`}>Tap any block to read what it is like. Then switch layers and compare.</p>
        )}
      </div>
      {Object.keys(seen).length >= block.layers.length && <p className={`${BODY} mt-3`}>{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Community action lab with a city that changes over ten years       */

function CityScene({ years, a }) {
  const t = years / 10
  const trees = Math.min(1, 0.1 + a.scene.trees * t)
  const garden = Math.min(1, 0.05 + a.scene.garden * t)
  const air = Math.min(1, 0.15 + a.scene.air * t)
  const waste = Math.max(0, 0.85 - a.scene.waste * t)
  const cool = Math.min(1, trees * 0.7 + garden * 0.3)
  const skyTop = mixHex('#d88a4c', '#6fb2e0', cool * 0.8 + air * 0.2)
  const skyBottom = mixHex('#f1c27a', '#d7ebf5', cool * 0.8 + air * 0.2)
  const treeSpots = [60, 150, 250, 330, 430, 520, 610, 700]
  const nTrees = Math.round(trees * 8)
  const plots = [120, 230, 340, 450]
  const nPlots = Math.round(garden * 4)
  return (
    <svg viewBox="0 0 800 330" className="mt-3 w-full rounded border border-white/15" role="img" aria-label={`A city street after ${years} years. ${nTrees} trees, ${nPlots} garden plots.`}>
      <defs>
        <linearGradient id="m9sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={skyTop} />
          <stop offset="1" stopColor={skyBottom} />
        </linearGradient>
      </defs>
      <rect width="800" height="330" fill="url(#m9sky)" style={{ transition: 'all .5s' }} />
      <circle cx="680" cy="60" r={46 - cool * 12} fill="#f6d36e" opacity="0.95" />
      <rect width="800" height="330" fill="#9a8a78" opacity={0.42 * (1 - air)} style={{ transition: 'opacity .5s' }} />
      {[40, 130, 230, 330, 430, 540, 640].map((x, i) => (
        <rect key={x} x={x} y={90 + (i % 3) * 22} width={70 + (i % 2) * 14} height={170 - (i % 3) * 22} fill="#5b5f6a" opacity="0.9" />
      ))}
      <rect x="95" y="10" width="14" height="90" fill="#4a4d56" />
      <g opacity={0.25 + 0.55 * (1 - air)} fill="#555" style={{ transition: 'opacity .5s' }}>
        <ellipse cx="102" cy="8" rx="34" ry="12" />
        <ellipse cx="128" cy="-4" rx="30" ry="10" />
      </g>
      <rect y="258" width="800" height="72" fill="#4a4a4e" />
      <rect y="258" width="800" height="6" fill="#6a6a6e" />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <rect key={i} x={20 + i * 100} y="296" width="46" height="5" fill="#d9d2b0" opacity="0.7" />
      ))}
      {plots.slice(0, nPlots).map((x) => (
        <g key={x} style={{ transition: 'opacity .5s' }}>
          <rect x={x} y="262" width="80" height="22" rx="3" fill="#6a4a2c" />
          {[0, 1, 2, 3, 4].map((k) => (
            <path key={k} d={`M${x + 10 + k * 15} 266 v-12 m-4 5 l4 -5 l4 5`} stroke="#5fb34a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
          ))}
        </g>
      ))}
      {treeSpots.slice(0, nTrees).map((x) => (
        <g key={x} style={{ transition: 'opacity .5s' }}>
          <rect x={x - 3} y="226" width="6" height="36" fill="#6a4a2c" />
          <circle cx={x} cy="214" r="24" fill="#3f8a3c" />
          <circle cx={x - 12} cy="224" r="15" fill="#4f9a3f" />
          <circle cx={x + 12} cy="224" r="15" fill="#4f9a3f" />
        </g>
      ))}
      {Array.from({ length: Math.round(waste * 7) }, (_, i) => (
        <rect key={i} x={30 + i * 105} y={310 + (i % 2) * 4} width="12" height="8" rx="2" fill="#b9a78a" opacity="0.9" />
      ))}
    </svg>
  )
}

/**
 * { type: 'actionlab', title, intro, promptId, actions: [{ id, label, now, later, needs, example, scene: { trees, garden, air, waste } }],
 *   sliderLabel, ask, done }
 * scene values are 0 to 1: how much that action changes the street after ten years.
 */
export function ActionLab({ block, where }) {
  const [pickId, setPickId] = useState(null)
  const [years, setYears] = useState(0)
  const { status, setStatus, save, note } = useLabSave(where)
  const a = block.actions.find((x) => x.id === pickId) || { scene: { trees: 0, garden: 0, air: 0, waste: 0 } }
  return (
    <Shell block={block}>
      <div role="radiogroup" aria-label="Choose an action" className="mt-3 flex flex-wrap gap-2">
        {block.actions.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={pickId === x.id}
            onClick={() => {
              setPickId(x.id)
              setYears(10)
              status === 'saved' && setStatus(null)
            }}
            className={`rounded-full border px-3 py-1.5 text-sm ${pickId === x.id ? PILL_ON : PILL_OFF}`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <CityScene years={pickId ? years : 0} a={a} />
      {pickId && (
        <label className="mt-3 block text-[var(--color-titanium)]">
          <span className="font-semibold text-[var(--color-paper)]">{block.sliderLabel}</span> {years === 0 ? 'Today' : `Year ${years}`}
          <input
            type="range"
            min="0"
            max="10"
            step="1"
            value={years}
            onChange={(e) => setYears(parseInt(e.target.value, 10))}
            aria-valuetext={years === 0 ? 'Today' : `Year ${years}`}
            className="mt-2 block w-full accent-[#e0b85a]"
          />
        </label>
      )}
      {!pickId && <p className={`${BODY} mt-3 text-sm`}>{block.ask}</p>}
      {pickId && (
        <div className="mt-3 grid gap-3 sm:grid-cols-2" aria-live="polite">
          <div className="rounded border border-white/15 p-3">
            <p className="font-semibold text-[var(--color-paper)]">Soon</p>
            <p className={`${BODY} mt-1 text-sm`}>{a.now}</p>
          </div>
          <div className="rounded border border-white/15 p-3">
            <p className="font-semibold text-[var(--color-paper)]">Over many years</p>
            <p className={`${BODY} mt-1 text-sm`}>{a.later}</p>
          </div>
          <div className="rounded border border-white/15 p-3">
            <p className="font-semibold text-[var(--color-paper)]">What it takes</p>
            <p className={`${BODY} mt-1 text-sm`}>{a.needs}</p>
          </div>
          <div className="rounded border border-[#c9a24b]/40 p-3">
            <p className="font-semibold text-[var(--color-paper)]">Example</p>
            <p className={`${BODY} mt-1 text-sm`}>{a.example}</p>
          </div>
        </div>
      )}
      {pickId && <p className={`${BODY} mt-3`}>{block.done}</p>}
      {pickId && <Saver save={save} status={status} note={note} promptId={block.promptId} payload={{ lab: block.title, my_action: a.label, soon: a.now, over_many_years: a.later }} />}
    </Shell>
  )
}
