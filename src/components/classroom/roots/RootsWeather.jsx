import { useState } from 'react'

import { BODY, BTN, PILL_OFF, PILL_ON, useLabSave, useReducedMotion } from './RootsLabs'
import { Choices } from './RootsCare'
import { Shell } from './RootsPlants'

/**
 * Roots and Resilience Module 8, "Weather Literacy: Reading the Sky"
 * (2026-12-13). Four small interactives, all data driven from the draft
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
/* 1. Weather or climate sorter                                         */

/** { type: 'weathersort', title, intro, promptId, items: [{ id, text, answer: 'weather'|'climate', why }], done } */
export function WeatherSort({ block, where }) {
  const [picks, setPicks] = useState({})
  const [checked, setChecked] = useState(false)
  const { status, setStatus, save, note } = useLabSave(where)
  const bins = [
    { id: 'weather', label: 'Weather' },
    { id: 'climate', label: 'Climate' },
  ]
  const ready = block.items.every((i) => picks[i.id])
  const score = block.items.filter((i) => picks[i.id] === i.answer).length
  return (
    <Shell block={block}>
      <div className="mt-4 space-y-4">
        {block.items.map((i) => (
          <div key={i.id} className="rounded border border-white/15 p-3">
            <p className="font-semibold text-[var(--color-paper)]">{i.text}</p>
            <Choices
              label={`Weather or climate: ${i.text}`}
              items={bins}
              value={picks[i.id]}
              onPick={(v) => {
                setPicks((p) => ({ ...p, [i.id]: v }))
                setChecked(false)
                status === 'saved' && setStatus(null)
              }}
            />
            {checked && (
              <p className="mt-2 text-sm text-[var(--color-titanium)]" aria-live="polite">
                <span className="font-semibold text-[var(--color-paper)]">{picks[i.id] === i.answer ? 'Yes.' : `This one is ${i.answer}.`}</span> {i.why}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={BTN} disabled={!ready} onClick={() => setChecked(true)}>
          Check my sorting
        </button>
        {checked && (
          <span className="text-sm text-[var(--color-titanium)]" aria-live="polite">
            {score} of {block.items.length} sorted correctly.
          </span>
        )}
      </div>
      {checked && (
        <div aria-live="polite">
          <p className={`${BODY} mt-3`}>{block.done}</p>
          <Saver
            save={save}
            status={status}
            note={note}
            promptId={block.promptId}
            payload={{ lab: block.title, weather_or_climate: block.items.map((i) => ({ item: i.text, my_pick: picks[i.id] })) }}
          />
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Sky choice: open the clue cards, then make a farm decision        */

/**
 * { type: 'skychoice', title, intro, promptId, cards: [{ id, title, text }], question,
 *   options: [{ id, label, result, best }], done }
 */
export function SkyChoice({ block, where }) {
  const [open, setOpen] = useState(block.cards?.[0]?.id || null)
  const [pick, setPick] = useState(null)
  const { status, setStatus, save, note } = useLabSave(where)
  const chosen = block.options.find((o) => o.id === pick)
  return (
    <Shell block={block}>
      {block.cards?.length > 0 && (
        <div className="mt-4 space-y-2">
          {block.cards.map((c) => {
            const on = open === c.id
            return (
              <div key={c.id} className="rounded border border-white/15">
                <button
                  type="button"
                  aria-expanded={on}
                  onClick={() => setOpen(on ? null : c.id)}
                  className={`flex w-full items-center justify-between rounded px-3 py-2 text-left font-semibold ${on ? PILL_ON : 'text-[var(--color-paper)]'}`}
                >
                  <span>{c.title}</span>
                  <span aria-hidden="true">{on ? 'Hide' : 'Open'}</span>
                </button>
                {on && <p className={`${BODY} px-3 py-3`}>{c.text}</p>}
              </div>
            )
          })}
        </div>
      )}
      <p className="mt-5 font-semibold text-[var(--color-paper)]">{block.question}</p>
      <Choices
        label={block.question}
        items={block.options}
        value={pick}
        onPick={(v) => {
          setPick(v)
          status === 'saved' && setStatus(null)
        }}
      />
      {chosen && (
        <div aria-live="polite" className="mt-3 rounded border border-[#c9a24b]/40 p-3 text-sm text-[var(--color-titanium)]">
          <span className="font-semibold text-[var(--color-paper)]">{block.noRank ? 'Here is what that tells you.' : chosen.best ? 'A strong choice.' : 'Think about it again.'}</span> {chosen.result}
        </div>
      )}
      {chosen && block.done && <p className={`${BODY} mt-3`}>{block.done}</p>}
      {chosen && <Saver save={save} status={status} note={note} promptId={block.promptId} payload={{ lab: block.title, question: block.question, my_choice: chosen.label }} />}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Sign match: sign, what it may mean, what a farmer might do         */

/**
 * { type: 'signmatch', title, intro, promptId, midLabel, rightLabel, means: [{id,label}], actions: [{id,label}],
 *   signs: [{ id, sign, means, action, why }], caution, done }
 */
export function SignMatch({ block, where }) {
  const [picks, setPicks] = useState({})
  const [checked, setChecked] = useState(false)
  const { status, setStatus, save, note } = useLabSave(where)
  const set = (sid, key, v) => {
    setPicks((p) => ({ ...p, [sid]: { ...p[sid], [key]: v } }))
    setChecked(false)
    status === 'saved' && setStatus(null)
  }
  const ready = block.signs.every((s) => picks[s.id]?.means && picks[s.id]?.action)
  const okOf = (s) => picks[s.id]?.means === s.means && picks[s.id]?.action === s.action
  const score = block.signs.filter(okOf).length
  const lab = (list, id) => list.find((x) => x.id === id)?.label
  return (
    <Shell block={block}>
      <div className="mt-4 space-y-5">
        {block.signs.map((s, n) => (
          <div key={s.id} className="rounded border border-white/15 p-3">
            <p className="font-semibold text-[var(--color-paper)]">
              {n + 1}. {s.sign}
            </p>
            <p className="mt-2 text-sm text-[var(--color-titanium)]">{block.midLabel}</p>
            <Choices label={`${block.midLabel} ${s.sign}`} items={block.means} value={picks[s.id]?.means} onPick={(v) => set(s.id, 'means', v)} />
            <p className="mt-3 text-sm text-[var(--color-titanium)]">{block.rightLabel}</p>
            <Choices label={`${block.rightLabel} ${s.sign}`} items={block.actions} value={picks[s.id]?.action} onPick={(v) => set(s.id, 'action', v)} />
            {checked && (
              <p className="mt-3 rounded border border-[#c9a24b]/40 p-2 text-sm text-[var(--color-titanium)]" aria-live="polite">
                <span className="font-semibold text-[var(--color-paper)]">{okOf(s) ? 'That match holds.' : `A stronger match: ${lab(block.means, s.means)}, so ${lab(block.actions, s.action)}.`}</span>{' '}
                {s.why}
              </p>
            )}
          </div>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" className={BTN} disabled={!ready} onClick={() => setChecked(true)}>
          Check my matches
        </button>
        {checked && (
          <span className="text-sm text-[var(--color-titanium)]" aria-live="polite">
            {score} of {block.signs.length} matches hold.
          </span>
        )}
      </div>
      {block.caution && <p className="mt-3 text-sm text-[var(--color-titanium)]">{block.caution}</p>}
      {checked && (
        <div aria-live="polite">
          <p className={`${BODY} mt-3`}>{block.done}</p>
          <Saver
            save={save}
            status={status}
            note={note}
            promptId={block.promptId}
            payload={{
              lab: block.title,
              sign_matches: block.signs.map((s) => ({ sign: s.sign, my_meaning: lab(block.means, picks[s.id].means), my_action: lab(block.actions, picks[s.id].action) })),
            }}
          />
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Seasonal planting simulator                                       */

/**
 * { type: 'seasonsim', title, intro, promptId, seasons: [{id,label}], rains: [{id,label}],
 *   crops: [{ id, label, seasons: [ids], rains: [ids], note }], caution, done }
 * Success needs both a fitting season and a fitting rain level. One of the two is a risk. Neither is a failure.
 */
export function SeasonSim({ block, where }) {
  const [season, setSeason] = useState(null)
  const [crop, setCrop] = useState(null)
  const [rain, setRain] = useState(null)
  const { status, setStatus, save, note } = useLabSave(where)
  const c = block.crops.find((x) => x.id === crop)
  const ready = season && crop && rain
  let verdict = null
  if (ready) {
    const s = c.seasons.includes(season)
    const r = c.rains.includes(rain)
    verdict = s && r ? 'High success' : s || r ? 'Risk' : 'Failure'
  }
  const why = !ready
    ? ''
    : verdict === 'High success'
      ? 'The season and the rain both suit this crop.'
      : verdict === 'Risk'
        ? c.seasons.includes(season)
          ? 'The season is right, but the rain level is not what this crop likes.'
          : 'The rain level is right, but this is not a good time of the season to sow it.'
        : 'Neither the season nor the rain level suits this crop.'
  const tone = verdict === 'High success' ? '#6fae55' : verdict === 'Risk' ? '#e0b85a' : '#c96b4b'
  const touch = (fn) => (v) => {
    fn(v)
    status === 'saved' && setStatus(null)
  }
  return (
    <Shell block={block}>
      <p className="mt-4 text-sm text-[var(--color-titanium)]">1. When in the season are you sowing?</p>
      <Choices label="Season" items={block.seasons} value={season} onPick={touch(setSeason)} />
      <p className="mt-3 text-sm text-[var(--color-titanium)]">2. Which crop?</p>
      <Choices label="Crop" items={block.crops} value={crop} onPick={touch(setCrop)} />
      <p className="mt-3 text-sm text-[var(--color-titanium)]">3. How much rain falls?</p>
      <Choices label="Rain level" items={block.rains} value={rain} onPick={touch(setRain)} />
      <div className="mt-4 rounded border border-white/15 p-3" aria-live="polite">
        {ready ? (
          <>
            <p className="text-lg font-semibold" style={{ color: tone }}>
              {verdict}
            </p>
            <p className={`${BODY} mt-1`}>
              {why} {c.note}
            </p>
          </>
        ) : (
          <p className={BODY}>Make all three choices to see what happens.</p>
        )}
      </div>
      {block.caution && <p className="mt-3 text-sm text-[var(--color-titanium)]">{block.caution}</p>}
      {ready && (
        <Saver
          save={save}
          status={status}
          note={note}
          promptId={block.promptId}
          payload={{
            lab: block.title,
            season: block.seasons.find((x) => x.id === season).label,
            crop: c.label,
            rain: block.rains.find((x) => x.id === rain).label,
            result: verdict,
          }}
        />
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 5. Sky scene: a layered sky that changes as the scholar slides time  */

const mix = (a, b, t) => a + (b - a) * t
function hexMix(a, b, t) {
  const p = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))
  const [x, y] = [p(a), p(b)]
  return `rgb(${x.map((v, i) => Math.round(mix(v, y[i], t))).join(',')})`
}

/**
 * { type: 'skyscene', title, intro, states: [{ id, label, top, bottom, sun, cloud, tower, rain, plant, soil, see, do }], done }
 * sun, cloud, tower, rain, plant are 0 to 1. top, bottom, soil are hex colors.
 */
export function SkyScene({ block }) {
  const reduced = useReducedMotion()
  const [pos, setPos] = useState(0)
  const n = block.states.length
  const i = Math.min(n - 1, Math.floor(pos))
  const j = Math.min(n - 1, i + 1)
  const f = pos - i
  const A = block.states[i]
  const Bs = block.states[j]
  const v = (k) => mix(A[k], Bs[k], f)
  const near = Math.round(pos)
  const cur = block.states[Math.min(n - 1, near)]
  const rain = v('rain')
  const lines = Array.from({ length: 26 }, (_, k) => k)
  return (
    <Shell block={block}>
      <style>{`
        @keyframes m8rain { from { transform: translate(0,-30px) } to { transform: translate(-22px,60px) } }
        .m8-rain { animation: m8rain 0.9s linear infinite }
        .m8-layer { transition: transform .5s ease-out, opacity .5s ease-out }
        @media (prefers-reduced-motion: reduce) { .m8-rain { animation: none } .m8-layer { transition: none } }
      `}</style>
      <svg viewBox="0 0 800 400" className="mt-4 w-full rounded border border-white/15" role="img" aria-label={`A farm sky. ${cur.label}. ${cur.see}`}>
        <defs>
          <linearGradient id="m8sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={hexMix(A.top, Bs.top, f)} />
            <stop offset="1" stopColor={hexMix(A.bottom, Bs.bottom, f)} />
          </linearGradient>
        </defs>
        <rect width="800" height="400" fill="url(#m8sky)" />
        <g className="m8-layer" style={{ opacity: v('sun'), transform: `translate(${pos * -30}px, ${pos * 14}px)` }}>
          <circle cx="170" cy="90" r="42" fill="#f2cf72" />
        </g>
        <g className="m8-layer" style={{ opacity: mix(0.9, 0.55, Math.min(1, v('tower'))), transform: `translate(${pos * -26}px,0)` }} fill="#f4f1ea">
          <ellipse cx="260" cy="80" rx="80" ry="22" />
          <ellipse cx="560" cy="60" rx="90" ry="20" />
        </g>
        <g className="m8-layer" style={{ opacity: v('cloud'), transform: `translate(${pos * -70}px,0)` }} fill={hexMix('#f4f1ea', '#8e98a8', Math.min(1, v('tower')))}>
          <ellipse cx="420" cy="120" rx="110" ry="30" />
          <ellipse cx="500" cy="105" rx="70" ry="28" />
          <ellipse cx="200" cy="140" rx="80" ry="24" />
        </g>
        <g className="m8-layer" style={{ opacity: v('tower'), transform: `translate(${pos * -40}px, ${(1 - v('tower')) * 40}px)` }} fill={hexMix('#dfe3ea', '#454f63', Math.min(1, v('rain') * 1.5))}>
          <ellipse cx="560" cy="140" rx="150" ry="42" />
          <ellipse cx="560" cy="95" rx="100" ry="42" />
          <ellipse cx="560" cy="55" rx="62" ry="36" />
          <ellipse cx="620" cy="110" rx="120" ry="38" />
        </g>
        <g style={{ opacity: rain }} stroke="#bcd3e8" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
          <g className={reduced ? '' : 'm8-rain'}>
            {lines.map((k) => (
              <path key={k} d={`M${380 + k * 14} ${150 + (k % 5) * 18} l-8 22`} />
            ))}
          </g>
        </g>
        <g className="m8-layer" style={{ transform: `translate(${pos * -8}px,0)` }}>
          <path d="M-20 300 Q150 250 330 285 T700 270 T860 285 V400 H-20Z" fill="#6a8a58" opacity="0.9" />
        </g>
        <g className="m8-layer" style={{ transform: `translate(${pos * -16}px,0)` }}>
          <path d="M-20 335 Q200 300 420 330 T860 322 V400 H-20Z" fill="#587a3b" />
        </g>
        <rect y="352" width="800" height="48" fill={hexMix(A.soil, Bs.soil, f)} />
        {[70, 160, 250, 340, 430, 520, 610, 700].map((x, k) => {
          const h = 14 + v('plant') * 44
          return (
            <g key={x} className="m8-layer" style={{ transform: `translate(${pos * -22}px,0)` }}>
              <path d={`M${x} 360 V${360 - h}`} stroke="#4f9a3f" strokeWidth="4" strokeLinecap="round" />
              <path d={`M${x} ${360 - h * 0.55} q-14 -4 -18 -${10 + (k % 3)} M${x} ${360 - h * 0.8} q14 -4 18 -${10 + (k % 2)}`} stroke="#4f9a3f" strokeWidth="3.4" fill="none" strokeLinecap="round" />
            </g>
          )
        })}
      </svg>
      <label className="mt-4 block text-[var(--color-titanium)]">
        <span className="font-semibold text-[var(--color-paper)]">Slide through the day:</span> {cur.label}
        <input
          type="range"
          min="0"
          max={n - 1}
          step="0.01"
          value={pos}
          onChange={(e) => setPos(parseFloat(e.target.value))}
          aria-valuetext={cur.label}
          className="mt-2 block w-full accent-[#e0b85a]"
        />
      </label>
      <div role="radiogroup" aria-label="Jump to a sky" className="mt-2 flex flex-wrap gap-2">
        {block.states.map((s, k) => (
          <button key={s.id} type="button" role="radio" aria-checked={near === k} onClick={() => setPos(k)} className={`rounded-full border px-3 py-1.5 text-sm ${near === k ? PILL_ON : PILL_OFF}`}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded border border-white/15 p-3" aria-live="polite">
        <p className={BODY}>
          <span className="font-semibold text-[var(--color-paper)]">What you see:</span> {cur.see}
        </p>
        <p className={`${BODY} mt-2`}>
          <span className="font-semibold text-[var(--color-paper)]">What a farmer does:</span> {cur.do}
        </p>
      </div>
      {block.done && <p className={`${BODY} mt-3`}>{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 6. Sky watch challenge: gather clues, then make the call             */

/**
 * { type: 'skywatch', title, intro, promptId, minClues, levels: [{ min, title }],
 *   rounds: [{ id, place, setup, question, clues: [{ id, label, text, lean }], options: [{ id, label }], truth, explain }], done }
 */
export function SkyWatch({ block, where }) {
  const [r, setR] = useState(0)
  const [seen, setSeen] = useState({})
  const [calls, setCalls] = useState({})
  const [revealed, setRevealed] = useState({})
  const { status, save, note } = useLabSave(where)
  const round = block.rounds[r]
  const finished = r >= block.rounds.length
  const score = block.rounds.reduce((s, x) => s + (revealed[x.id] && calls[x.id] === x.truth ? 2 : 0), 0)
  const max = block.rounds.length * 2
  const level = [...block.levels].sort((a, b) => b.min - a.min).find((l) => score >= l.min)
  const got = round ? Object.keys(seen[round.id] || {}).length : 0
  const need = Math.min(block.minClues, round?.clues.length || 0)
  const tone = { rain: '#6fa8d8', dry: '#e0b85a', mixed: '#b9a6d6' }
  return (
    <Shell block={block}>
      <p className="mt-3 text-sm text-[var(--color-titanium)]" aria-live="polite">
        {finished ? 'Challenge complete.' : `Round ${r + 1} of ${block.rounds.length}`} Score: {score} of {max}
      </p>
      {!finished && (
        <div className="mt-3 rounded border border-white/15 p-3">
          <p className="font-semibold text-[var(--color-paper)]">{round.place}</p>
          <p className={`${BODY} mt-1`}>{round.setup}</p>
          <p className="mt-3 text-sm text-[var(--color-titanium)]">Tap to look for clues. Check at least {need}.</p>
          <div className="mt-2 grid gap-2 sm:grid-cols-3">
            {round.clues.map((c) => {
              const on = seen[round.id]?.[c.id]
              return (
                <button
                  key={c.id}
                  type="button"
                  aria-pressed={!!on}
                  onClick={() => setSeen((s) => ({ ...s, [round.id]: { ...s[round.id], [c.id]: true } }))}
                  className={`rounded border p-2 text-left text-sm ${on ? PILL_ON : PILL_OFF}`}
                  style={on ? { borderColor: tone[c.lean] } : undefined}
                >
                  <span className="font-semibold text-[var(--color-paper)]">{c.label}</span>
                  {on && <span className="mt-1 block text-[var(--color-titanium)]">{c.text}</span>}
                </button>
              )
            })}
          </div>
          <p className="mt-4 font-semibold text-[var(--color-paper)]">{round.question}</p>
          <Choices label={round.question} items={round.options} value={calls[round.id]} onPick={(v) => !revealed[round.id] && setCalls((c) => ({ ...c, [round.id]: v }))} />
          {!revealed[round.id] ? (
            <button type="button" className={`${BTN} mt-3`} disabled={got < need || !calls[round.id]} onClick={() => setRevealed((x) => ({ ...x, [round.id]: true }))}>
              {got < need ? `Check ${need - got} more clue${need - got === 1 ? '' : 's'}` : 'Make my call'}
            </button>
          ) : (
            <div aria-live="polite" className="mt-3 rounded border border-[#c9a24b]/40 p-3 text-sm text-[var(--color-titanium)]">
              <span className="font-semibold text-[var(--color-paper)]">{calls[round.id] === round.truth ? 'Good call. +2' : 'Not this time. +0'}</span> {round.explain}
              <div className="mt-3">
                <button type="button" className={BTN} onClick={() => setR((x) => x + 1)}>
                  {r + 1 < block.rounds.length ? 'Next round' : 'See my result'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {finished && (
        <div aria-live="polite" className="mt-3 rounded border border-white/15 p-3">
          <p className="text-lg font-semibold text-[var(--color-paper)]">{level?.title}</p>
          <p className={`${BODY} mt-1`}>
            You scored {score} of {max}. {block.done}
          </p>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              className={BTN}
              disabled={status === 'saving'}
              onClick={() =>
                save(block.promptId, {
                  lab: block.title,
                  score,
                  out_of: max,
                  level: level?.title,
                  calls: block.rounds.map((x) => ({ round: x.place, my_call: x.options.find((o) => o.id === calls[x.id])?.label })),
                })
              }
            >
              {status === 'saving' ? 'Saving' : 'Save to my Portfolio'}
            </button>
            <button
              type="button"
              className={`${PILL_OFF} rounded-full border px-4 py-2 text-sm`}
              onClick={() => {
                setR(0)
                setSeen({})
                setCalls({})
                setRevealed({})
              }}
            >
              Try again
            </button>
            {note}
          </div>
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 7. Haze slider: watch the Pleiades fade behind thin cloud            */

/** { type: 'hazeslider', title, intro, src, alt, levels: [{ label, haze, read }], done } */
export function HazeSlider({ block }) {
  const [k, setK] = useState(0)
  const lv = block.levels[k]
  return (
    <Shell block={block}>
      <div className="relative mt-4 overflow-hidden rounded border border-white/15 bg-black">
        <img src={block.src} alt={block.alt} loading="lazy" className="w-full transition-[filter] duration-500" style={{ filter: `blur(${lv.haze * 5}px) brightness(${1 - lv.haze * 0.18})` }} />
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{ opacity: lv.haze * 0.28, background: 'radial-gradient(ellipse at 40% 40%, #dfe6f0, transparent 75%)' }}
          aria-hidden="true"
        />
      </div>
      <label className="mt-4 block text-[var(--color-titanium)]">
        <span className="font-semibold text-[var(--color-paper)]">Add thin high cloud:</span> {lv.label}
        <input
          type="range"
          min="0"
          max={block.levels.length - 1}
          step="1"
          value={k}
          onChange={(e) => setK(parseInt(e.target.value, 10))}
          aria-valuetext={lv.label}
          className="mt-2 block w-full accent-[#e0b85a]"
        />
      </label>
      <p className={`${BODY} mt-2`} aria-live="polite">
        {lv.read}
      </p>
      {block.done && <p className={`${BODY} mt-2`}>{block.done}</p>}
    </Shell>
  )
}
