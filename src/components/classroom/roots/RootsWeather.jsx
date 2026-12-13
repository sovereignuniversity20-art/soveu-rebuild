import { useState } from 'react'

import { BODY, BTN, PILL_OFF, PILL_ON, useLabSave } from './RootsLabs'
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
