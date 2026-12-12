import { useState } from 'react'

import { cleanSketch, MAX_SKETCH_CHARS, sketchSize } from '../../lib/sketch'
import { updateVaultEntry } from '../../lib/vault'
import Notepad, { INK, LINE, PaperSheet, rules } from '../classroom/Notepad'
import SketchSurface, { useSketchState } from '../sketch/SketchSurface'
import { EDITABLE_TYPES, entryFields, entryKind, entrySketch, entryTitle, formatDate } from './entryContent'

/**
 * One saved entry in My Vault, drawn as a page from the same notebook the
 * scholar wrote in during the lesson (2026-12-03, Hero: "show the completed
 * responses as note papers mimicking the in-course input"). Notes and app
 * entries open for editing in place; quiz scores stay as they were.
 */
const hand = { fontFamily: 'var(--font-hand)', lineHeight: `${LINE}px` }

/**
 * Where a note came from (2026-12-05, Hero: one note should carry enough
 * context to understand it later): the module's title, then the lesson
 * section and the activity it was written in.
 */
function Context({ context, className = '' }) {
  if (!context) return null
  const path = []
  for (const part of [context.section, context.heading, context.blockTitle]) {
    if (part && !path.includes(part)) path.push(part)
  }
  if (!context.moduleTitle && !path.length) return null
  return (
    <div className={`text-[11px] leading-snug text-[#1f2240]/70 ${className}`}>
      {context.moduleTitle && <p>{context.moduleTitle}</p>}
      {path.length > 0 && <p className="text-[#1f2240]/60">{path.join(' › ')}</p>}
    </div>
  )
}

function Meta({ entry, where, context }) {
  return (
    <div className="pl-14 pr-4 pt-3">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-[11px] text-[#1f2240]/65">
        <span>
          <span className="font-semibold text-[#1f2240]/85">{entryTitle(entry)}</span>
          {where ? `, ${where}` : ''}
        </span>
        <span>
          {formatDate(entry.created_at)}
          {entry.updated_at && entry.updated_at !== entry.created_at ? `, edited ${formatDate(entry.updated_at)}` : ''}
        </span>
      </div>
      <Context context={context} className="mt-0.5" />
    </div>
  )
}

/** A quick check's questions and the scholar's answers, when they were saved. */
function Answers({ answers }) {
  const rows = Array.isArray(answers) ? answers.filter((a) => a && typeof a.question === 'string') : []
  if (!rows.length) return null
  return (
    <ol className="mt-3 space-y-2.5 text-[13px] leading-snug text-[#1f2240]/85">
      {rows.map((a, i) => (
        <li key={i} className="flex gap-2">
          <span className="font-semibold text-[#1f2240]/60">{i + 1}.</span>
          <div>
            <p>{a.question}</p>
            {typeof a.chosen === 'string' && (
              <p className="mt-0.5 text-[17px]" style={{ ...hand, lineHeight: 1.25 }}>
                <span aria-hidden="true" className={a.correct ? 'text-[#2f6b2b]' : 'text-[#b3342b]'}>
                  {a.correct ? '✓ ' : '✗ '}
                </span>
                <span className="sr-only">{a.correct ? 'Correct: ' : 'Not quite: '}</span>
                {a.chosen}
              </p>
            )}
            {!a.correct && typeof a.answer === 'string' && <p className="mt-0.5 text-[11px] text-[#1f2240]/65">Right answer: {a.answer}</p>}
          </div>
        </li>
      ))}
    </ol>
  )
}

function Prompt({ text }) {
  if (!text) return null
  return <p className="pl-14 pr-4 pt-2 text-[13px] italic leading-snug text-[#1f2240]/75">{text}</p>
}

function SavedNote({ entry }) {
  const response = typeof entry.content?.response === 'string' ? entry.content.response.trim() : ''
  const sketch = entrySketch(entry)
  return (
    <>
      {response && (
        <p className="whitespace-pre-line pb-2 pl-14 pr-4 pt-1 text-[20px]" style={{ ...hand, ...rules(0), color: INK }}>
          {response}
        </p>
      )}
      {sketch && (
        <div className="px-3 pb-3">
          <div className="relative aspect-[4/3] w-full" style={rules(0)}>
            <SketchSurface strokes={sketch.strokes} label="Your sketch" />
          </div>
        </div>
      )}
    </>
  )
}

function SavedFields({ entry }) {
  return (
    <dl className="pb-3 pl-14 pr-4 pt-1">
      {entryFields(entry).map((f) => (
        <div key={f.key} style={rules(0)}>
          <dt className="pt-1 text-[11px] text-[#1f2240]/60">{f.label}</dt>
          <dd className="whitespace-pre-line text-[19px]" style={hand}>
            {f.value}
          </dd>
        </div>
      ))}
    </dl>
  )
}

/** Editing a classroom note: the same Write and Sketch notepad as the lesson. */
function EditNote({ entry, onCancel, onSaved }) {
  const [text, setText] = useState(typeof entry.content?.response === 'string' ? entry.content.response : '')
  const sketch = useSketchState(entrySketch(entry)?.strokes || [])
  const [status, setStatus] = useState(null)

  async function save() {
    const drawing = sketch.strokes.length ? cleanSketch({ strokes: sketch.strokes }) : null
    if (drawing && sketchSize(drawing) > MAX_SKETCH_CHARS) {
      setStatus('toobig')
      return
    }
    const content = { ...entry.content, response: text.trim() }
    if (drawing) content.sketch = drawing
    else delete content.sketch
    setStatus('saving')
    try {
      onSaved(await updateVaultEntry(entry.id, content))
    } catch {
      setStatus('error')
    }
  }

  return (
    <div>
      <p className="text-sm italic text-[var(--color-paper)]/85">{entry.content?.prompt}</p>
      <Notepad id={`edit-${entry.id}`} text={text} onText={setText} sketch={sketch} placeholder="Write your thinking here..." />
      <EditActions status={status} onCancel={onCancel} onSave={save} disabled={!text.trim() && !sketch.strokes.length} />
    </div>
  )
}

/** Editing an app entry: each written field becomes a line to rewrite. */
function EditFields({ entry, context, onCancel, onSaved }) {
  const fields = entryFields(entry, { includeEmpty: true }).filter((f) => f.editable)
  const [values, setValues] = useState(() => Object.fromEntries(fields.map((f) => [f.key, entry.content[f.key]])))
  const [status, setStatus] = useState(null)

  async function save() {
    setStatus('saving')
    try {
      onSaved(await updateVaultEntry(entry.id, { ...entry.content, ...values }))
    } catch {
      setStatus('error')
    }
  }

  return (
    <div>
      <PaperSheet>
        <Meta entry={entry} context={context} />
        <div className="space-y-1 pb-4 pl-14 pr-4 pt-2">
          {fields.map((f) => (
            <label key={f.key} className="block">
              <span className="text-[11px] text-[#1f2240]/60">{f.label}</span>
              <textarea
                value={values[f.key]}
                onChange={(e) => setValues((v) => ({ ...v, [f.key]: e.target.value }))}
                rows={Math.min(4, Math.max(1, Math.ceil((values[f.key] || '').length / 34)))}
                maxLength={2000}
                className="block w-full resize-y bg-transparent text-[19px] focus:outline-none"
                style={{ ...hand, ...rules(0), backgroundAttachment: 'local', color: INK }}
              />
            </label>
          ))}
        </div>
      </PaperSheet>
      <EditActions status={status} onCancel={onCancel} onSave={save} />
    </div>
  )
}

function EditActions({ status, onCancel, onSave, disabled }) {
  return (
    <div className="mt-3 flex items-center justify-end gap-3">
      <p aria-live="polite" className="mr-auto text-xs text-[var(--color-titanium)]">
        {status === 'error' && 'That could not be saved. Please try again.'}
        {status === 'toobig' && 'This sketch is too big to save. Erase a few lines and try again.'}
      </p>
      <button type="button" onClick={onCancel} className="px-2 py-2 text-sm text-[var(--color-titanium)] hover:text-[var(--color-paper)]">
        Cancel
      </button>
      <button
        type="button"
        onClick={onSave}
        disabled={disabled || status === 'saving'}
        className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)] disabled:opacity-40"
      >
        {status === 'saving' ? 'Saving...' : 'Save changes'}
      </button>
    </div>
  )
}

export default function VaultNoteCard({ entry, where, context, canEdit, onSaved, onDelete, tilt = 0, onPaper = false }) {
  const [editing, setEditing] = useState(false)
  const [confirming, setConfirming] = useState(false)
  const kind = entryKind(entry)
  const editable = canEdit && EDITABLE_TYPES.has(entry.entry_type) && (kind === 'note' || (kind === 'fields' && entryFields(entry).some((f) => f.editable)))

  if (editing) {
    const done = (row) => {
      setEditing(false)
      onSaved(row)
    }
    return kind === 'note' ? (
      <EditNote entry={entry} onCancel={() => setEditing(false)} onSaved={done} />
    ) : (
      <EditFields entry={entry} context={context} onCancel={() => setEditing(false)} onSaved={done} />
    )
  }

  return (
    <article>
      {kind === 'score' || kind === 'card' ? (
        // An index card, not a notebook page: a result, not writing.
        <div className="rounded-[3px] bg-[#fdfbf5] px-5 pb-5 pt-4 shadow-[0_14px_30px_-14px_rgba(0,0,0,0.8)]" style={{ color: INK, transform: tilt ? `rotate(${tilt}deg)` : undefined }}>
          <div className="border-b-2 border-[#c0504a]/45 pb-2">
            <div className="flex flex-wrap items-baseline justify-between gap-2 text-[11px] text-[#1f2240]/65">
              <span>
                <span className="font-semibold text-[#1f2240]/85">{entryTitle(entry)}</span>
                {where ? `, ${where}` : ''}
              </span>
              <span>{formatDate(entry.created_at)}</span>
            </div>
            <Context context={context} className="mt-0.5" />
          </div>
          {kind === 'score' ? (
            <>
              <p className="mt-3 text-[28px]" style={hand}>
                Score: {entry.content.score} of {entry.content.total}
              </p>
              <Answers answers={entry.content.answers} />
            </>
          ) : (
            <p className="mt-3 text-[20px]" style={hand}>
              {entry.content?.activity || 'Saved activity'}
            </p>
          )}
        </div>
      ) : (
        <PaperSheet tilt={tilt}>
          <Meta entry={entry} where={where} context={context} />
          <Prompt text={typeof entry.content?.prompt === 'string' ? entry.content.prompt : null} />
          {kind === 'note' ? <SavedNote entry={entry} /> : <SavedFields entry={entry} />}
        </PaperSheet>
      )}

      {onPaper ? (
        // On the Portfolio's cream pages (2026-12-12): labelled ink buttons, and Undo replaces "for good".
        <div className="mt-3 flex flex-wrap justify-end gap-2 text-xs">
          {confirming ? (
            <>
              <span className="self-center text-[#5a4026]">Delete this page?</span>
              <button type="button" onClick={() => onDelete(entry.id)} className="rounded-full bg-[#8a2a1c] px-3 py-1 font-semibold text-white hover:bg-[#6d1f14]">
                Delete
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="rounded-full border border-[#7a5530]/60 px-3 py-1 font-semibold text-[#3a230c] hover:bg-white/40">
                Keep it
              </button>
            </>
          ) : (
            <>
              {editable && (
                <button type="button" onClick={() => setEditing(true)} className="rounded-full border border-[#7a5530]/60 px-3 py-1 font-semibold text-[#3a230c] hover:bg-white/40">
                  Edit
                </button>
              )}
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="rounded-full border border-[#7a5530]/60 px-3 py-1 font-semibold text-[#3a230c] hover:border-[#8a2a1c] hover:text-[#8a2a1c]"
              >
                Delete
              </button>
            </>
          )}
        </div>
      ) : (
        <div className="mt-3 flex justify-end gap-4 text-xs">
          {confirming ? (
            <>
              <span className="text-[var(--color-titanium)]">Delete this entry for good?</span>
              <button type="button" onClick={() => onDelete(entry.id)} className="text-red-400 hover:underline">
                Delete
              </button>
              <button type="button" onClick={() => setConfirming(false)} className="text-[var(--color-titanium)] hover:underline">
                Keep it
              </button>
            </>
          ) : (
            <>
              {editable && (
                <button type="button" onClick={() => setEditing(true)} className="text-[var(--color-gold)] hover:underline">
                  Edit
                </button>
              )}
              <button type="button" onClick={() => setConfirming(true)} className="text-[var(--color-titanium)]/70 hover:text-red-400">
                Delete
              </button>
            </>
          )}
        </div>
      )}
    </article>
  )
}
