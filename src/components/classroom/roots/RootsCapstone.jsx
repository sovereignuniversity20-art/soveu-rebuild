import { useEffect, useState } from 'react'

import { getProgress, onProgress, setProgress } from '../../../lib/moduleProgress'
import { BODY, BTN, CARD, FIELD, H, PILL_OFF, PILL_ON, readLedger, useLabSave } from './RootsLabs'
import { Shell } from './RootsPlants'

/**
 * Roots and Resilience Module 10, "Systems Design for Liberation" (2026-12-13).
 * The capstone: the scholar picks a role and a challenge, builds a solution
 * plan and a systems map, chooses design principles, makes an action
 * commitment, then completes the final Systems Ledger. Work in progress is
 * kept in this browser tab (sessionStorage) so a refresh does not lose it;
 * each step saves to the Portfolio only when the scholar presses Save.
 * Progress flags (moduleProgress) unlock the Systems Steward badge. No Make
 * webhook, no audio, no name collected (the certificate has a blank line to
 * write a name by hand).
 */

const mem = {}
const KEY = (pk) => `soveu-capstone:${pk}`

function load(pk) {
  try {
    return { ...(mem[pk] || {}), ...JSON.parse(sessionStorage.getItem(KEY(pk)) || '{}') }
  } catch {
    return mem[pk] || {}
  }
}

function put(pk, patch) {
  const next = { ...load(pk), ...patch }
  mem[pk] = next
  try {
    sessionStorage.setItem(KEY(pk), JSON.stringify(next))
  } catch {
    /* kept in memory for this visit */
  }
  window.dispatchEvent(new CustomEvent('soveu:capstone', { detail: { pk } }))
  return next
}

function useStore(pk) {
  const [s, setS] = useState(() => load(pk))
  useEffect(() => {
    const h = (e) => e.detail?.pk === pk && setS(load(pk))
    window.addEventListener('soveu:capstone', h)
    return () => window.removeEventListener('soveu:capstone', h)
  }, [pk])
  return s
}

const words = (s) => (s || '').trim().split(/\s+/).filter(Boolean).length

function SaveRow({ where, promptId, payload, disabled, label = 'Save to my Portfolio' }) {
  const { status, save, note } = useLabSave(where)
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <button type="button" className={BTN} disabled={disabled || status === 'saving'} onClick={() => save(promptId, payload)}>
        {status === 'saving' ? 'Saving' : label}
      </button>
      {note}
    </div>
  )
}

function Summary({ pk, show }) {
  const s = useStore(pk)
  const bits = []
  if (show.includes('role') && s.roleLabel) bits.push(['Your role', s.roleLabel])
  if (show.includes('challenge') && s.challengeLabel) bits.push(['Your challenge', s.challengeLabel])
  if (!bits.length) return null
  return (
    <p className="mt-3 rounded border border-[#e0b85a]/40 bg-[#e0b85a]/10 px-3 py-2 text-sm text-[var(--color-paper)]">
      {bits.map(([k, v], i) => (
        <span key={k}>
          {i > 0 && <span aria-hidden="true"> · </span>}
          <span className="font-semibold">{k}:</span> {v}
        </span>
      ))}
    </p>
  )
}

/* ------------------------------------------------------------------ */
/* 1. Pick a role or a challenge                                        */

/** { type: 'capstonepick', field: 'role' | 'challenge', progressKey, flag, promptId, title, intro, options: [{ id, label, text }], done } */
export function CapstonePick({ block, where }) {
  const s = useStore(block.progressKey)
  const chosen = s[block.field]
  const opt = block.options.find((o) => o.id === chosen)
  const pick = (o) => {
    put(block.progressKey, { [block.field]: o.id, [`${block.field}Label`]: o.label })
    setProgress(block.progressKey, block.flag)
  }
  return (
    <Shell block={block}>
      <div role="radiogroup" aria-label={block.title} className="mt-4 grid gap-2 sm:grid-cols-2">
        {block.options.map((o) => (
          <button key={o.id} type="button" role="radio" aria-checked={chosen === o.id} onClick={() => pick(o)} className={`rounded border p-3 text-left ${chosen === o.id ? PILL_ON : PILL_OFF}`}>
            <span className="block font-semibold text-[var(--color-paper)]">{o.label}</span>
            <span className="mt-1 block text-sm text-[var(--color-titanium)]">{o.text}</span>
          </button>
        ))}
      </div>
      {opt && (
        <div aria-live="polite">
          <p className={`${BODY} mt-3`}>{block.done}</p>
          <SaveRow where={where} promptId={block.promptId} payload={{ activity: block.title, choice: opt.label }} />
        </div>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 2. Solution plan builder                                             */

/** { type: 'planbuilder', progressKey, flag, promptId, title, intro, fields: [{ key, label, prompt, starter, example }], done } */
export function PlanBuilder({ block, where }) {
  const s = useStore(block.progressKey)
  const plan = s.plan || {}
  const set = (k, v) => {
    const next = { ...plan, [k]: v }
    put(block.progressKey, { plan: next })
    if (block.fields.every((f) => words(next[f.key]) >= 3)) setProgress(block.progressKey, block.flag)
  }
  const filled = block.fields.filter((f) => words(plan[f.key]) >= 3).length
  return (
    <Shell block={block}>
      <Summary pk={block.progressKey} show={['role', 'challenge']} />
      <p className="mt-3 text-sm text-[var(--color-titanium)]" aria-live="polite">
        {filled} of {block.fields.length} parts filled in
      </p>
      <div className="mt-3 space-y-4">
        {block.fields.map((f, i) => (
          <label key={f.key} className="block">
            <span className="font-semibold text-[var(--color-paper)]">
              {i + 1}. {f.label}
            </span>
            <span className="block text-sm text-[var(--color-titanium)]">{f.prompt}</span>
            <textarea rows={2} value={plan[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} placeholder={f.starter} className={FIELD} />
            {f.example && <span className="mt-1 block text-xs text-[var(--color-titanium)]">Example: {f.example}</span>}
          </label>
        ))}
      </div>
      {filled === block.fields.length && <p className={`${BODY} mt-3`}>{block.done}</p>}
      <SaveRow
        where={where}
        promptId={block.promptId}
        disabled={filled === 0}
        payload={{
          activity: block.title,
          role: s.roleLabel || null,
          challenge: s.challengeLabel || null,
          plan: Object.fromEntries(block.fields.map((f) => [f.label, (plan[f.key] || '').trim()])),
        }}
      />
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 3. Systems map                                                       */

/** { type: 'stewardmap', progressKey, flag, promptId, title, intro, columns: [{ key, label, hint }], leverageKey, leverageAsk, done } */
export function StewardMap({ block, where }) {
  const s = useStore(block.progressKey)
  const map = s.map || {}
  const [draft, setDraft] = useState({})
  const [why, setWhy] = useState(s.leverageWhy || '')
  const leverage = s.leverage || null
  const add = (key) => {
    const text = (draft[key] || '').trim()
    if (!text) return
    const list = map[key] || []
    if (list.length >= 3 || list.includes(text)) return
    put(block.progressKey, { map: { ...map, [key]: [...list, text] } })
    setDraft({ ...draft, [key]: '' })
  }
  const remove = (key, text) => {
    put(block.progressKey, { map: { ...map, [key]: (map[key] || []).filter((t) => t !== text) } })
    if (key === block.leverageKey && leverage === text) put(block.progressKey, { leverage: null })
  }
  const allFilled = block.columns.every((c) => (map[c.key] || []).length > 0)
  const complete = allFilled && leverage && words(why) >= 3
  useEffect(() => {
    if (complete) setProgress(block.progressKey, block.flag)
  }, [complete, block.progressKey, block.flag])
  return (
    <Shell block={block}>
      <Summary pk={block.progressKey} show={['challenge']} />
      <ol className="mt-4 grid gap-3 md:grid-cols-5" aria-label="Systems map columns">
        {block.columns.map((c, ci) => (
          <li key={c.key} className="rounded border border-white/15 bg-[#14100b]/60 p-3">
            <p className="font-semibold text-[var(--color-paper)]">
              {c.label}
              {ci < block.columns.length - 1 && (
                <span aria-hidden="true" className="ml-1 text-[#e0b85a]">
                  →
                </span>
              )}
            </p>
            <p className="text-xs text-[var(--color-titanium)]">{c.hint}</p>
            <ul className="mt-2 space-y-1">
              {(map[c.key] || []).map((t) => (
                <li key={t} className="flex items-start justify-between gap-1 rounded bg-[#e0b85a]/10 px-2 py-1 text-sm text-[var(--color-paper)]">
                  <span>{t}</span>
                  <button type="button" onClick={() => remove(c.key, t)} aria-label={`Remove ${t}`} className="text-[var(--color-titanium)]">
                    ×
                  </button>
                </li>
              ))}
            </ul>
            {(map[c.key] || []).length < 3 && (
              <div className="mt-2 flex gap-1">
                <input
                  value={draft[c.key] || ''}
                  onChange={(e) => setDraft({ ...draft, [c.key]: e.target.value })}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), add(c.key))}
                  aria-label={`Add to ${c.label}`}
                  maxLength={80}
                  className={`${FIELD} !mt-0 min-w-0 flex-1 !p-2 text-sm`}
                />
                <button type="button" onClick={() => add(c.key)} className="rounded border border-[#e0b85a]/60 px-2 text-sm text-[var(--color-paper)]">
                  Add
                </button>
              </div>
            )}
          </li>
        ))}
      </ol>
      {allFilled && (
        <div className="mt-5" aria-live="polite">
          <p className="font-semibold text-[var(--color-paper)]">{block.leverageAsk}</p>
          <div role="radiogroup" aria-label="Most powerful leverage point" className="mt-2 flex flex-wrap gap-2">
            {(map[block.leverageKey] || []).map((t) => (
              <button
                key={t}
                type="button"
                role="radio"
                aria-checked={leverage === t}
                onClick={() => put(block.progressKey, { leverage: t })}
                className={`rounded-full border px-3 py-1.5 text-sm ${leverage === t ? PILL_ON : PILL_OFF}`}
              >
                {t}
              </button>
            ))}
          </div>
          {leverage && (
            <label className="mt-3 block text-[var(--color-titanium)]">
              <span className="font-semibold text-[var(--color-paper)]">Why is that the most powerful place?</span>
              <textarea
                rows={2}
                value={why}
                onChange={(e) => (setWhy(e.target.value), put(block.progressKey, { leverageWhy: e.target.value }))}
                placeholder="It is powerful because..."
                className={FIELD}
              />
            </label>
          )}
        </div>
      )}
      {complete && <p className={`${BODY} mt-3`}>{block.done}</p>}
      <SaveRow
        where={where}
        promptId={block.promptId}
        disabled={!allFilled}
        payload={{ activity: block.title, challenge: s.challengeLabel || null, map, most_powerful_leverage_point: leverage, why: why.trim() }}
      />
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 4. Design principles                                                 */

/** { type: 'principlespick', progressKey, flag, promptId, title, intro, principles: [{ id, label, text, example }], ask, done } */
export function PrinciplesPick({ block, where }) {
  const s = useStore(block.progressKey)
  const picked = s.principles || []
  const [how, setHow] = useState(s.principlesHow || '')
  const toggle = (id) => put(block.progressKey, { principles: picked.includes(id) ? picked.filter((p) => p !== id) : [...picked, id] })
  const complete = picked.length > 0 && words(how) >= 3
  useEffect(() => {
    if (complete) setProgress(block.progressKey, block.flag)
  }, [complete, block.progressKey, block.flag])
  return (
    <Shell block={block}>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {block.principles.map((p) => {
          const on = picked.includes(p.id)
          return (
            <button key={p.id} type="button" aria-pressed={on} onClick={() => toggle(p.id)} className={`rounded border p-3 text-left ${on ? PILL_ON : PILL_OFF}`}>
              <span className="block font-semibold text-[var(--color-paper)]">{p.label}</span>
              <span className="mt-1 block text-sm text-[var(--color-titanium)]">{p.text}</span>
              <span className="mt-1 block text-xs text-[var(--color-titanium)]">From the course: {p.example}</span>
            </button>
          )
        })}
      </div>
      {picked.length > 0 && (
        <label className="mt-4 block text-[var(--color-titanium)]">
          <span className="font-semibold text-[var(--color-paper)]">{block.ask}</span>
          <textarea
            rows={2}
            value={how}
            onChange={(e) => (setHow(e.target.value), put(block.progressKey, { principlesHow: e.target.value }))}
            placeholder="In my plan, this shows up when..."
            className={FIELD}
          />
        </label>
      )}
      {complete && <p className={`${BODY} mt-3`}>{block.done}</p>}
      <SaveRow
        where={where}
        promptId={block.promptId}
        disabled={!picked.length}
        payload={{
          activity: block.title,
          principles: block.principles.filter((p) => picked.includes(p.id)).map((p) => p.label),
          how_they_guide_my_plan: how.trim(),
        }}
      />
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 5. Action commitment                                                 */

/** { type: 'commitment', progressKey, flag, promptId, title, intro, fields: [{ key, label, starter }], done } */
export function Commitment({ block, where }) {
  const s = useStore(block.progressKey)
  const c = s.commit || {}
  const set = (k, v) => {
    const next = { ...c, [k]: v }
    put(block.progressKey, { commit: next })
    if (words(next[block.fields[0].key]) >= 3) setProgress(block.progressKey, block.flag)
  }
  const ready = words(c[block.fields[0].key]) >= 3
  return (
    <Shell block={block}>
      <div className="mt-4 space-y-3">
        {block.fields.map((f) => (
          <label key={f.key} className="block text-[var(--color-titanium)]">
            <span className="font-semibold text-[var(--color-paper)]">{f.label}</span>
            <textarea rows={2} value={c[f.key] || ''} onChange={(e) => set(f.key, e.target.value)} placeholder={f.starter} className={FIELD} />
          </label>
        ))}
      </div>
      {ready && <p className={`${BODY} mt-3`}>{block.done}</p>}
      <SaveRow
        where={where}
        promptId={block.promptId}
        disabled={!ready}
        payload={{ activity: block.title, commitment: Object.fromEntries(block.fields.map((f) => [f.label, (c[f.key] || '').trim()])) }}
      />
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 6. Certificate (no name)                                             */

function wrap(ctx, text, x, y, maxW, lh) {
  const ws = text.split(/\s+/)
  let line = ''
  let yy = y
  for (const w of ws) {
    const test = line ? `${line} ${w}` : w
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, yy)
      line = w
      yy += lh
    } else line = test
  }
  if (line) ctx.fillText(line, x, yy)
  return yy + lh
}

function drawCertificate(canvas, block, s) {
  const W = 1600
  const H = 1100
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#f3e7cf'
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = '#6b4a22'
  ctx.lineWidth = 10
  ctx.strokeRect(40, 40, W - 80, H - 80)
  ctx.strokeStyle = '#c9a24b'
  ctx.lineWidth = 3
  ctx.strokeRect(62, 62, W - 124, H - 124)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#3d2914'
  ctx.font = '600 34px Georgia, serif'
  ctx.fillText('SOVEREIGN UNIVERSITY', W / 2, 150)
  ctx.font = '600 28px Georgia, serif'
  ctx.fillText(block.course, W / 2, 195)
  ctx.font = 'bold 84px Georgia, serif'
  ctx.fillStyle = '#2f5a22'
  ctx.fillText(block.certTitle, W / 2, 330)
  ctx.fillStyle = '#3d2914'
  ctx.font = '36px Georgia, serif'
  ctx.fillText(block.certLine, W / 2, 400)
  ctx.strokeStyle = '#3d2914'
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(480, 520)
  ctx.lineTo(1120, 520)
  ctx.stroke()
  ctx.font = '24px Georgia, serif'
  ctx.fillText('Name', W / 2, 555)
  ctx.font = '30px Georgia, serif'
  let y = 640
  const lines = []
  if (s.roleLabel) lines.push(`Role: ${s.roleLabel}`)
  if (s.challengeLabel) lines.push(`Challenge: ${s.challengeLabel}`)
  const act = s.commit?.[block.commitKey]
  if (act) lines.push(`My action: ${act.trim()}`)
  for (const l of lines) y = wrap(ctx, l, W / 2, y, 1100, 44) + 6
  ctx.font = 'italic 28px Georgia, serif'
  ctx.fillStyle = '#6b4a22'
  ctx.fillText(block.footer, W / 2, H - 120)
}

/** { type: 'stewardcert', progressKey, requires: [flags], title, lockedText, course, certTitle, certLine, commitKey, footer, button } */
export function StewardCertificate({ block }) {
  const s = useStore(block.progressKey)
  const [flags, setFlags] = useState(() => getProgress(block.progressKey))
  useEffect(() => onProgress(block.progressKey, setFlags), [block.progressKey])
  const ready = block.requires.every((f) => flags[f])
  const download = () => {
    const canvas = document.createElement('canvas')
    drawCertificate(canvas, block, s)
    const a = document.createElement('a')
    a.href = canvas.toDataURL('image/png')
    a.download = 'systems-steward-certificate.png'
    a.click()
  }
  return (
    <Shell block={block}>
      {ready ? (
        <div aria-live="polite">
          <div className="mt-4 rounded border-4 border-double border-[#c9a24b] bg-[#f3e7cf] p-6 text-center text-[#3d2914]">
            <p className="font-display text-sm tracking-wide">SOVEREIGN UNIVERSITY · {block.course}</p>
            <p className="mt-2 font-display text-3xl font-bold text-[#2f5a22]">{block.certTitle}</p>
            <p className="mt-2">{block.certLine}</p>
            <div className="mx-auto mt-5 w-2/3 border-t border-[#3d2914] pt-1 text-sm">Name</div>
            {s.roleLabel && <p className="mt-4 text-sm">Role: {s.roleLabel}</p>}
            {s.challengeLabel && <p className="text-sm">Challenge: {s.challengeLabel}</p>}
            {s.commit?.[block.commitKey] && <p className="text-sm">My action: {s.commit[block.commitKey]}</p>}
          </div>
          <button type="button" className={`${BTN} mt-4`} onClick={download}>
            {block.button}
          </button>
          <p className="mt-2 text-sm text-[var(--color-titanium)]">{block.note}</p>
        </div>
      ) : (
        <p className={`${BODY} mt-3`}>{block.lockedText}</p>
      )}
    </Shell>
  )
}

/* ------------------------------------------------------------------ */
/* 7. Ledger recap across the whole course                              */

/** { type: 'ledgerrecap', title, intro, empty, modules: [{ order, title, levels: [{ key, label }] }], note } */
export function LedgerRecap({ block }) {
  const [all] = useState(() => readLedger())
  const filled = block.modules.filter((m) => Object.keys(all[m.order]?.levels || {}).length > 0).length
  return (
    <section className={`${CARD} my-8 p-5`}>
      <p className={H}>{block.title}</p>
      {block.intro && <p className={`${BODY} mt-1`}>{block.intro}</p>}
      <ol className="mt-4 space-y-3">
        {block.modules.map((m) => {
          const lv = all[m.order]?.levels || {}
          const has = Object.keys(lv).length > 0
          return (
            <li key={m.order} className="rounded border border-white/15 bg-[#14100b]/60 p-3">
              <p className="font-semibold text-[var(--color-paper)]">
                Module {m.order}: {m.title}
              </p>
              {has ? (
                <ul className="mt-2 flex flex-wrap gap-2">
                  {m.levels
                    .filter((l) => lv[l.key])
                    .map((l) => (
                      <li key={l.key} className="rounded-full border border-[#e0b85a]/50 bg-[#e0b85a]/10 px-3 py-1 text-sm text-[var(--color-paper)]">
                        {l.label}: <span className="font-semibold">{lv[l.key]}</span>
                      </li>
                    ))}
                </ul>
              ) : (
                <p className="mt-1 text-sm text-[var(--color-titanium)]">{block.empty}</p>
              )}
            </li>
          )
        })}
      </ol>
      <p className={`${BODY} mt-4`} aria-live="polite">
        {filled === 0 ? block.noneNote : block.note}
      </p>
    </section>
  )
}
