import { useState } from 'react'

import { WORLD_H, WORLD_LAND, WORLD_W, worldX, worldY } from '../../../content/worldLand'
import { BODY, BTN, FIELD, PILL_OFF, PILL_ON, useLabSave } from './RootsLabs'
import { Pill, Shell } from './RootsPlants'

/**
 * Roots and Resilience Module 6, "Foodways, Wellness and Plant Knowledge"
 * (2026-12-13). Eight small interactives drawn in code. No audio, no names,
 * no outside map service. Nothing leaves the page except a Portfolio save the
 * scholar chooses.
 */

const GOLD = '#e0b85a'

function Saver({ save, status, label = 'Save to my Portfolio', disabled, payload, promptId, note }) {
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
/* 1. Food map                                                          */

/**
 * { type: 'foodmap', title, intro, regions: [{id, name, where, pins: [[lon, lat]], staples, ways, story, thread}],
 *   threads: [{id, food, where: {regionId: text}}], threadAsk, sourceCheck: {title, text} }
 */
export function FoodMap({ block }) {
  const [open, setOpen] = useState(null)
  const [thread, setThread] = useState(null)
  const r = block.regions.find((x) => x.id === open)
  const t = block.threads.find((x) => x.id === thread)
  return (
    <Shell block={block}>
      <div className="relative mt-4 overflow-hidden rounded border border-white/15 bg-[#14202c]" style={{ aspectRatio: `${WORLD_W} / ${WORLD_H}` }}>
        <svg viewBox={`0 0 ${WORLD_W} ${WORLD_H}`} className="absolute inset-0 h-full w-full" role="img" aria-label="A flat map of the world with four food traditions marked">
          <path d={WORLD_LAND} fill="#5b7048" stroke="#7d9566" strokeWidth="0.6" />
        </svg>
        {block.regions.flatMap((x) =>
          x.pins.map(([lon, lat], i) => {
            const lit = open === x.id || (t && t.where[x.id])
            return (
              <button
                key={`${x.id}${i}`}
                type="button"
                onClick={() => setOpen(x.id)}
                aria-label={`${x.name}, ${x.where}`}
                aria-pressed={open === x.id}
                className="absolute grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center"
                style={{ left: `${(worldX(lon) / WORLD_W) * 100}%`, top: `${(worldY(lat) / WORLD_H) * 100}%` }}
              >
                <span className={`block h-4 w-4 rounded-full border-2 ${lit ? 'border-white bg-[#e0b85a]' : 'border-[#1d1610] bg-[#e0b85a]/80'} shadow`} />
              </button>
            )
          })
        )}
      </div>
      <p className="mt-2 text-sm text-[var(--color-titanium)]">Tap a gold dot. Or pick from the list:</p>
      <div className="mt-1 flex flex-wrap gap-2">
        {block.regions.map((x) => (
          <Pill key={x.id} on={open === x.id} onClick={() => setOpen(x.id)}>
            {x.name}
          </Pill>
        ))}
      </div>
      <div className="mt-4 min-h-[6rem] rounded border border-white/15 p-4" aria-live="polite">
        {r ? (
          <>
            <p className="font-display text-lg text-[var(--color-paper)]">
              {r.name} <span className="text-sm font-normal text-[#e0b85a]">{r.where}</span>
            </p>
            <dl className="mt-2 space-y-2 text-sm">
              {[
                ['Staple foods', r.staples],
                ['How people cook', r.ways],
                ['The story', r.story],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="font-semibold text-[#e0b85a]">{k}</dt>
                  <dd className="text-[var(--color-titanium)]">{v}</dd>
                </div>
              ))}
            </dl>
          </>
        ) : (
          <p className={BODY}>Pick a place to see what people there grow, cook and remember.</p>
        )}
      </div>
      <p className="mt-5 font-semibold text-[var(--color-paper)]">{block.threadAsk}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {block.threads.map((x) => (
          <Pill key={x.id} on={thread === x.id} onClick={() => setThread(thread === x.id ? null : x.id)}>
            {x.food}
          </Pill>
        ))}
      </div>
      {t && (
        <div className="mt-3 rounded border border-[#c9a24b]/40 p-3" aria-live="polite">
          <ul className="space-y-1 text-sm text-[var(--color-titanium)]">
            {block.regions
              .filter((x) => t.where[x.id])
              .map((x) => (
                <li key={x.id}>
                  <span className="font-semibold text-[var(--color-paper)]">{x.name}:</span> {t.where[x.id]}
                </li>
              ))}
          </ul>
          <p className={`${BODY} mt-2 text-sm`}>{t.note}</p>
        </div>
      )}
      {block.sourceCheck && (
        <div className="mt-5 rounded border border-white/15 p-3">
          <p className="font-semibold text-[#e0b85a]">{block.sourceCheck.title}</p>
          <p className={`${BODY} mt-1 text-sm`}>{block.sourceCheck.text}</p>
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Food as resistance timeline                                       */

/**
 * { type: 'foodtimeline', title, intro, cards: [{id, when, title, text, why}], ask, note }
 */
export function FoodTimeline({ block }) {
  const [open, setOpen] = useState(block.cards[0].id)
  const [seen, setSeen] = useState({ [block.cards[0].id]: true })
  const c = block.cards.find((x) => x.id === open)
  const go = (id) => {
    setOpen(id)
    setSeen((s) => ({ ...s, [id]: true }))
  }
  return (
    <Shell block={block}>
      <div className="mt-4 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Timeline">
        {block.cards.map((x) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={open === x.id}
            onClick={() => go(x.id)}
            className={`min-w-[8.5rem] shrink-0 rounded border px-3 py-2 text-left text-sm ${open === x.id ? PILL_ON : PILL_OFF}`}
          >
            <span className="block text-xs text-[#e0b85a]">{x.when}</span>
            <span className="block font-semibold text-[var(--color-paper)]">{x.title}</span>
            {seen[x.id] && open !== x.id && <span className="text-xs text-[var(--color-titanium)]">Read</span>}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded border border-white/15 p-4" role="tabpanel" aria-live="polite">
        <p className="font-display text-lg text-[var(--color-paper)]">
          {c.title} <span className="text-sm font-normal text-[#e0b85a]">{c.when}</span>
        </p>
        <p className={`${BODY} mt-2 text-sm`}>{c.text}</p>
        <p className="mt-2 text-sm text-[var(--color-titanium)]">
          <span className="font-semibold text-[#e0b85a]">{block.whyLabel || 'Food and power'}: </span>
          {c.why}
        </p>
      </div>
      {Object.keys(seen).length >= block.cards.length && (
        <div className="mt-4 rounded border border-[#c9a24b]/40 p-3" aria-live="polite">
          <p className="font-semibold text-[var(--color-paper)]">{block.ask}</p>
          <p className={`${BODY} mt-1 text-sm`}>{block.note}</p>
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Herb shelf                                                        */

const LEVEL_TONE = { supported: '#7fc47a', emerging: '#e0b85a', limited: '#d79a5a', cultural: '#8fb0c8' }

/**
 * { type: 'herbshelf', title, intro, herbs: [{id, name, where, uses, meaning, science: {level, label, text}, care}], reminder }
 */
export function HerbShelf({ block }) {
  const [open, setOpen] = useState(null)
  const h = block.herbs.find((x) => x.id === open)
  return (
    <Shell block={block}>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-5">
        {block.herbs.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setOpen(x.id)}
            aria-pressed={open === x.id}
            className={`rounded border px-2 py-3 text-center text-sm font-semibold ${open === x.id ? PILL_ON : PILL_OFF}`}
          >
            {x.name}
          </button>
        ))}
      </div>
      <div className="mt-4 min-h-[6rem] rounded border border-white/15 p-4" aria-live="polite">
        {h ? (
          <>
            <p className="font-display text-lg text-[var(--color-paper)]">
              {h.name} <span className="text-sm font-normal text-[#e0b85a]">{h.where}</span>
            </p>
            <dl className="mt-2 space-y-2 text-sm">
              <div>
                <dt className="font-semibold text-[#e0b85a]">Traditional uses</dt>
                <dd className="text-[var(--color-titanium)]">{h.uses}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#e0b85a]">Cultural meaning</dt>
                <dd className="text-[var(--color-titanium)]">{h.meaning}</dd>
              </div>
              <div>
                <dt className="font-semibold text-[#e0b85a]">What science says</dt>
                <dd className="text-[var(--color-titanium)]">
                  <span className="mr-2 inline-block rounded-full border px-2 py-0.5 text-xs" style={{ borderColor: LEVEL_TONE[h.science.level], color: LEVEL_TONE[h.science.level] }}>
                    {h.science.label}
                  </span>
                  {h.science.text}
                </dd>
              </div>
              <div>
                <dt className="font-semibold text-[#e0b85a]">Take care</dt>
                <dd className="text-[var(--color-titanium)]">{h.care}</dd>
              </div>
            </dl>
          </>
        ) : (
          <p className={BODY}>Tap an herb on the shelf.</p>
        )}
      </div>
      <p className={`${BODY} mt-3 text-sm`}>{block.reminder}</p>
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Sebi record trail                                                 */

/**
 * { type: 'recordtrail', title, intro, steps: [{id, label, kind: 'claim'|'record'|'science', title, text, source}], done }
 */
const KIND = { claim: ['What was claimed', '#d79a5a'], record: ['What the record shows', '#8fb0c8'], science: ['What research shows', '#7fc47a'], life: ['His life', GOLD] }

export function RecordTrail({ block }) {
  const [i, setI] = useState(0)
  const s = block.steps[i]
  const [kindLabel, tone] = KIND[s.kind] || KIND.life
  return (
    <Shell block={block}>
      <div className="mt-4 flex flex-wrap gap-2" role="tablist" aria-label="Steps">
        {block.steps.map((x, n) => (
          <button key={x.id} type="button" role="tab" aria-selected={i === n} onClick={() => setI(n)} className={`rounded-full border px-3 py-1.5 text-sm ${i === n ? PILL_ON : PILL_OFF}`}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="mt-3 rounded border border-white/15 p-4" role="tabpanel" aria-live="polite">
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: tone }}>
          {kindLabel}
        </p>
        <p className="font-display mt-1 text-lg text-[var(--color-paper)]">{s.title}</p>
        <p className={`${BODY} mt-2 text-sm`}>{s.text}</p>
        {s.source && <p className="mt-2 text-xs text-[var(--color-titanium)]">Source: {s.source}</p>}
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" className={`rounded-full border px-4 py-1.5 text-sm ${PILL_OFF}`} disabled={i === 0} onClick={() => setI(i - 1)}>
          Back
        </button>
        <button type="button" className={BTN} disabled={i === block.steps.length - 1} onClick={() => setI(i + 1)}>
          Next
        </button>
      </div>
      {i === block.steps.length - 1 && <p className={`${BODY} mt-3`}>{block.done}</p>}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 5. Sebi ideas                                                        */

/**
 * { type: 'sebiideas', title, intro, promptId, ideas: [{id, name, says, check, level, label}], ask, after }
 */
export function SebiIdeas({ block, where }) {
  const [picked, setPicked] = useState([])
  const [revealed, setRevealed] = useState(false)
  const { status, setStatus, save, note } = useLabSave(where)
  const toggle = (id) => {
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
    setRevealed(false)
    status === 'saved' && setStatus(null)
  }
  return (
    <Shell block={block}>
      <p className="mt-4 font-semibold text-[var(--color-paper)]">{block.ask}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-2">
        {block.ideas.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={picked.includes(x.id)}
            onClick={() => toggle(x.id)}
            className={`rounded border p-3 text-left text-sm ${picked.includes(x.id) ? PILL_ON : PILL_OFF}`}
          >
            <span className="block font-semibold text-[var(--color-paper)]">{x.name}</span>
            <span className="mt-1 block text-[var(--color-titanium)]">{x.says}</span>
          </button>
        ))}
      </div>
      <button type="button" className={`${BTN} mt-4`} disabled={!picked.length} onClick={() => setRevealed(true)}>
        See what can be checked
      </button>
      {revealed && (
        <div className="mt-4 space-y-3" aria-live="polite">
          {block.ideas
            .filter((x) => picked.includes(x.id))
            .map((x) => (
              <div key={x.id} className="rounded border border-white/15 p-3">
                <p className="font-semibold text-[var(--color-paper)]">
                  {x.name}
                  <span className="ml-2 inline-block rounded-full border px-2 py-0.5 text-xs font-normal" style={{ borderColor: LEVEL_TONE[x.level], color: LEVEL_TONE[x.level] }}>
                    {x.label}
                  </span>
                </p>
                <p className={`${BODY} mt-1 text-sm`}>{x.check}</p>
              </div>
            ))}
          <p className={BODY}>{block.after}</p>
          <Saver
            save={save}
            status={status}
            note={note}
            promptId={block.promptId}
            payload={{ lab: block.title, sebi_ideas_selected: block.ideas.filter((x) => picked.includes(x.id)).map((x) => x.name) }}
          />
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 6. Evidence check                                                    */

/**
 * { type: 'evidencecheck', title, intro, promptId, kinds: [{id, label, hint}], claims: [{id, text, answer, why}], done }
 */
export function EvidenceCheck({ block, where }) {
  const [sel, setSel] = useState(null)
  const [answers, setAnswers] = useState({})
  const { status, setStatus, save, note } = useLabSave(where)
  const claim = sel ? block.claims.find((c) => c.id === sel) : null
  const done = block.claims.every((c) => answers[c.id])
  const right = block.claims.filter((c) => answers[c.id] === c.answer).length
  const answer = (kind) => {
    if (!claim) return
    setAnswers((a) => ({ ...a, [claim.id]: kind }))
    status === 'saved' && setStatus(null)
  }
  const label = (id) => block.kinds.find((k) => k.id === id)?.label
  return (
    <Shell block={block}>
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {block.kinds.map((k) => (
          <div key={k.id} className="rounded border border-white/10 p-2">
            <dt className="font-semibold text-[#e0b85a]">{k.label}</dt>
            <dd className="text-[var(--color-titanium)]">{k.hint}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 font-semibold text-[var(--color-paper)]">1. Pick a claim</p>
      <ul className="mt-2 space-y-2">
        {block.claims.map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => setSel(c.id)} aria-pressed={sel === c.id} className={`w-full rounded border p-3 text-left text-sm ${sel === c.id ? PILL_ON : PILL_OFF}`}>
              {c.text}
              {answers[c.id] && <span className="ml-2 text-xs text-[#e0b85a]">Matched: {label(answers[c.id])}</span>}
            </button>
          </li>
        ))}
      </ul>
      {claim && (
        <div className="mt-4" aria-live="polite">
          <p className="font-semibold text-[var(--color-paper)]">2. Where does it belong?</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {block.kinds.map((k) => (
              <button key={k.id} type="button" onClick={() => answer(k.id)} className={`rounded-full border px-3 py-1.5 text-sm ${answers[claim.id] === k.id ? PILL_ON : PILL_OFF}`}>
                {k.label}
              </button>
            ))}
          </div>
          {answers[claim.id] && (
            <div className="mt-3 rounded border border-white/15 p-3">
              <p className="font-semibold text-[var(--color-paper)]">{answers[claim.id] === claim.answer ? 'That matches the evidence.' : `The evidence points to: ${label(claim.answer)}.`}</p>
              <p className={`${BODY} mt-1 text-sm`}>{claim.why}</p>
            </div>
          )}
        </div>
      )}
      {done && (
        <div className="mt-4 rounded border border-[#c9a24b]/40 p-3" aria-live="polite">
          <p className={BODY}>
            You matched {right} of {block.claims.length}. {block.done}
          </p>
          <Saver
            save={save}
            status={status}
            note={note}
            promptId={block.promptId}
            payload={{ lab: block.title, evidence_match_results: block.claims.map((c) => ({ claim: c.text, my_match: label(answers[c.id]) })) }}
          />
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 7. Meal builder                                                      */

const GROUPS = ['Vegetables and greens', 'Grains and roots', 'Beans, nuts and seeds', 'Fish and other protein', 'Herbs and spices']

/**
 * { type: 'mealbuilder', title, intro, promptId, foods: [{id, name, group, fiber, vitamins: [..], note}], goal, caveat, done }
 * fiber is 0 to 3. groups: indexes into GROUPS.
 */
export function MealBuilder({ block, where }) {
  const [plate, setPlate] = useState([])
  const { status, setStatus, save, note } = useLabSave(where)
  const items = block.foods.filter((f) => plate.includes(f.id))
  const toggle = (id) => {
    setPlate((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
    status === 'saved' && setStatus(null)
  }
  const fiber = items.reduce((n, f) => n + f.fiber, 0)
  const vit = [...new Set(items.flatMap((f) => f.vitamins))]
  const groups = new Set(items.map((f) => f.group))
  const level = fiber >= 6 ? 'high' : fiber >= 3 ? 'medium' : 'low'
  const balanced = groups.has(0) && groups.has(1) && (groups.has(2) || groups.has(3))
  return (
    <Shell block={block}>
      <div className="mt-4 space-y-4">
        {GROUPS.map((g, gi) => (
          <div key={g}>
            <p className="font-semibold text-[var(--color-paper)]">{g}</p>
            <div className="mt-1 flex flex-wrap gap-2">
              {block.foods
                .filter((f) => f.group === gi)
                .map((f) => (
                  <Pill key={f.id} on={plate.includes(f.id)} onClick={() => toggle(f.id)}>
                    {f.name}
                  </Pill>
                ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="rounded border border-white/15 p-3" aria-live="polite">
          <p className="font-display text-lg text-[var(--color-paper)]">Your plate</p>
          {items.length ? (
            <ul className="mt-1 list-disc pl-5 text-sm text-[var(--color-titanium)]">
              {items.map((f) => (
                <li key={f.id}>
                  <span className="font-semibold text-[var(--color-paper)]">{f.name}.</span> {f.note}
                </li>
              ))}
            </ul>
          ) : (
            <p className={`${BODY} mt-1 text-sm`}>Tap foods to build your plate.</p>
          )}
        </div>
        <div className="rounded border border-white/15 p-3" aria-live="polite">
          <p className="font-display text-lg text-[var(--color-paper)]">What your plate offers</p>
          <p className="mt-2 text-sm text-[var(--color-titanium)]">
            <span className="font-semibold text-[#e0b85a]">Fiber:</span> {items.length ? level : 'none yet'}
          </p>
          <p className="mt-1 text-sm text-[var(--color-titanium)]">
            <span className="font-semibold text-[#e0b85a]">Vitamins and minerals:</span> {vit.length ? vit.join(', ') : 'none yet'}
          </p>
          <p className="mt-1 text-sm text-[var(--color-titanium)]">
            <span className="font-semibold text-[#e0b85a]">Balance:</span> {items.length ? (balanced ? 'Greens, a grain or root, and a protein are all here.' : block.goal) : block.goal}
          </p>
        </div>
      </div>
      <p className={`${BODY} mt-3 text-sm`}>{block.caveat}</p>
      {items.length >= 4 && balanced && (
        <div aria-live="polite">
          <p className={`${BODY} mt-2`}>{block.done}</p>
          <Saver
            save={save}
            status={status}
            note={note}
            promptId={block.promptId}
            payload={{ lab: block.title, meal_builder_data: { foods: items.map((f) => f.name), fiber: level, vitamins_and_minerals: vit } }}
          />
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 8. Wellness wheel                                                    */

/**
 * { type: 'wellnesswheel', title, intro, promptId, spokes: [{id, name, text, examples: [..]}], ask, after }
 */
export function WellnessWheel({ block, where }) {
  const [open, setOpen] = useState(block.spokes[0].id)
  const [mine, setMine] = useState({})
  const { status, setStatus, save, note } = useLabSave(where)
  const s = block.spokes.find((x) => x.id === open)
  const R = 72
  const n = block.spokes.length
  const pos = (i, r) => [100 + r * Math.cos((i / n) * Math.PI * 2 - Math.PI / 2), 100 + r * Math.sin((i / n) * Math.PI * 2 - Math.PI / 2)]
  const toggle = (id, ex) => {
    setMine((m) => {
      const cur = m[id] || []
      return { ...m, [id]: cur.includes(ex) ? cur.filter((x) => x !== ex) : [...cur, ex] }
    })
    status === 'saved' && setStatus(null)
  }
  const total = Object.values(mine).reduce((a, b) => a + b.length, 0)
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-4 sm:grid-cols-[minmax(0,16rem)_minmax(0,1fr)]">
        <svg viewBox="0 0 200 200" className="w-full" role="img" aria-label="A wheel with five parts of wellness">
          <circle cx="100" cy="100" r="30" fill="#1d1610" stroke={GOLD} strokeWidth="1.5" />
          <text x="100" y="98" textAnchor="middle" fontSize="9" fill={GOLD}>
            Wellness
          </text>
          <text x="100" y="109" textAnchor="middle" fontSize="7" fill="#c9bfae">
            {total} chosen
          </text>
          {block.spokes.map((x, i) => {
            const [px, py] = pos(i, R)
            const count = (mine[x.id] || []).length
            return (
              <g key={x.id}>
                <line x1="100" y1="100" x2={px} y2={py} stroke="#c9a24b" strokeOpacity="0.4" />
                <g onClick={() => setOpen(x.id)} style={{ cursor: 'pointer' }} role="button" aria-label={x.name} aria-pressed={open === x.id}>
                  <circle cx={px} cy={py} r="24" fill={open === x.id ? GOLD : '#2c2118'} fillOpacity={open === x.id ? 0.25 : 1} stroke={GOLD} strokeWidth={open === x.id ? 2 : 1} />
                  <text x={px} y={py + 3} textAnchor="middle" fontSize="7" fill="#f4ead6">
                    {x.name}
                  </text>
                  {count > 0 && (
                    <text x={px} y={py + 13} textAnchor="middle" fontSize="7" fill={GOLD}>
                      {count}
                    </text>
                  )}
                </g>
              </g>
            )
          })}
        </svg>
        <div className="rounded border border-white/15 p-4" aria-live="polite">
          <p className="font-display text-lg text-[var(--color-paper)]">{s.name}</p>
          <p className={`${BODY} mt-1 text-sm`}>{s.text}</p>
          <p className="mt-3 text-sm font-semibold text-[var(--color-paper)]">Which of these are part of your life?</p>
          <div className="mt-1 flex flex-wrap gap-2">
            {s.examples.map((ex) => (
              <Pill key={ex} on={(mine[s.id] || []).includes(ex)} onClick={() => toggle(s.id, ex)}>
                {ex}
              </Pill>
            ))}
          </div>
        </div>
      </div>
      {total > 0 && (
        <div aria-live="polite">
          <p className={`${BODY} mt-3`}>{block.after}</p>
          <Saver
            save={save}
            status={status}
            note={note}
            promptId={block.promptId}
            payload={{ lab: block.title, wellness_wheel: Object.fromEntries(block.spokes.map((x) => [x.name, mine[x.id] || []])) }}
          />
        </div>
      )}
    </Shell>
  )
}

export { FIELD, PILL_OFF, PILL_ON }
