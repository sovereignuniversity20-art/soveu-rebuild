import { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../lib/AuthContext'
import { cleanSketch } from '../../lib/sketch'
import SketchSurface, { SketchTools, useSketchState } from '../sketch/SketchSurface'

/**
 * The whiteboard at the front of each module's room (2026-12-03, Hero's
 * direction: "a board where you put a lesson for each module"). It closes
 * the long-open bookshelf/whiteboard/assessment scene from the 2026-11-23
 * Classroom plan.
 *
 * Stored in module_content.whiteboard_activity (jsonb, one board per module):
 *   { v: 1, title, lines: [string], textWidth, sketch: { strokes }, sketchAlt }
 * `textWidth` (percent, default 100) keeps the lines on the left so a
 * drawing can sit on the right; the title always spans the board.
 * Lines starting with "- " get a bullet. Words wrapped in **stars** are
 * written in red marker, the way a teacher circles the big idea.
 *
 * The board is laid out like a slide (fixed 4:3, text sized to the board's
 * width), so a drawing made around the words lines up on every screen.
 *
 * Editing is admin-only (profiles.is_admin): the "admins manage
 * module_content" RLS policy is what actually allows the save; the button
 * only hides from everyone else.
 */
const MARKERS = [
  { color: '#1d2433', name: 'Black' },
  { color: '#1f4fa8', name: 'Blue' },
  { color: '#b3342b', name: 'Red' },
  { color: '#2e6b45', name: 'Green' },
]
const ALUMINUM = 'linear-gradient(145deg, #e4e7ea, #9ea5ad 35%, #eef0f2 55%, #8d949c)'

export function cleanBoard(raw) {
  if (!raw || typeof raw !== 'object') return null
  const title = typeof raw.title === 'string' ? raw.title.slice(0, 120) : ''
  const lines = Array.isArray(raw.lines) ? raw.lines.filter((l) => typeof l === 'string').slice(0, 14).map((l) => l.slice(0, 200)) : []
  const sketch = cleanSketch(raw.sketch)
  const sketchAlt = typeof raw.sketchAlt === 'string' ? raw.sketchAlt.slice(0, 400) : ''
  const tw = Math.round(Number(raw.textWidth))
  const textWidth = Number.isFinite(tw) ? Math.max(40, Math.min(100, tw)) : 100
  if (!title && !lines.some((l) => l.trim()) && !sketch.strokes.length) return null
  return { v: 1, title, lines, textWidth, sketch, sketchAlt }
}

function MarkerWords({ text }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, i) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={i} style={{ color: '#b3342b', fontWeight: 700 }}>
        {part.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    )
  )
}

/** The board itself: frame, surface, words, drawing, marker tray. */
function Board({ board, drawing, onOverflow }) {
  const textRef = useRef(null)
  const lines = board?.lines || []

  useLayoutEffect(() => {
    const el = textRef.current
    if (el && onOverflow) onOverflow(el.scrollHeight > el.clientHeight + 2)
  })

  return (
    <div className="rounded-[6px] p-[6px] shadow-[0_22px_40px_-20px_rgba(0,0,0,0.95)] md:p-2" style={{ background: ALUMINUM }}>
      <div
        className="relative aspect-[4/3] overflow-hidden rounded-[2px]"
        style={{ containerType: 'inline-size', background: 'linear-gradient(165deg, #ffffff 0%, #f3f5f4 55%, #e7ebe9 100%)' }}
      >
        {/* Old marker ghosts and the shine of a real board. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 30% 12% at 72% 78%, rgba(29,36,51,0.035), transparent 70%), radial-gradient(ellipse 22% 9% at 24% 64%, rgba(31,79,168,0.03), transparent 70%), linear-gradient(115deg, transparent 32%, rgba(255,255,255,0.75) 40%, transparent 48%)',
          }}
        />
        <div
          ref={textRef}
          className="absolute inset-0 overflow-hidden"
          style={{ fontFamily: 'var(--font-hand)', color: '#1d2433', padding: '5cqw 6.5cqw' }}
        >
          {board?.title && (
            <h2 style={{ fontSize: '6cqw', lineHeight: 1.12, fontWeight: 700, color: '#1f4fa8' }}>
              <MarkerWords text={board.title} />
            </h2>
          )}
          {lines.length > 0 && (
            <div
              style={{
                fontSize: '4.6cqw',
                lineHeight: 1.38,
                marginTop: board?.title ? '2.4cqw' : 0,
                width: `${board?.textWidth || 100}%`,
              }}
            >
              {lines.map((line, i) => {
                const bullet = line.startsWith('- ')
                const words = bullet ? line.slice(2) : line
                if (!words.trim()) return <div key={i} style={{ height: '2.4cqw' }} aria-hidden="true" />
                return (
                  <p key={i} style={bullet ? { paddingLeft: '4cqw', textIndent: '-4cqw' } : undefined}>
                    {bullet && (
                      <span aria-hidden="true" style={{ display: 'inline-block', width: '4cqw', textIndent: 0 }}>
                        •
                      </span>
                    )}
                    <MarkerWords text={words} />
                  </p>
                )
              })}
            </div>
          )}
        </div>
        {drawing ?? <SketchSurface strokes={board?.sketch?.strokes || []} label={board?.sketchAlt || undefined} />}
      </div>
      {/* Marker tray */}
      <div aria-hidden="true" className="relative mx-[6%] mt-[6px] h-2.5 rounded-b-[3px]" style={{ background: ALUMINUM }}>
        <div className="absolute -top-2.5 left-[6%] flex items-end gap-2">
          {MARKERS.map((m) => (
            <span key={m.color} className="flex h-2.5 w-11 overflow-hidden rounded-full bg-[#f2f3f4] shadow-[0_1px_1px_rgba(0,0,0,0.35)]">
              <span className="h-full w-3.5" style={{ background: m.color }} />
            </span>
          ))}
        </div>
        <span className="absolute -top-3 right-[8%] h-3 w-10 rounded-[2px] bg-[#2b2d33] shadow-[0_1px_1px_rgba(0,0,0,0.4)]">
          <span className="absolute inset-x-0 bottom-0 h-1 rounded-b-[2px] bg-[#9aa0a6]" />
        </span>
      </div>
    </div>
  )
}

export default function Whiteboard({ board: rawBoard, contentId }) {
  const { profile } = useAuth()
  const isAdmin = profile?.is_admin === true && Boolean(contentId)
  const [saved, setSaved] = useState(() => cleanBoard(rawBoard))
  const [editing, setEditing] = useState(false)

  useEffect(() => {
    setSaved(cleanBoard(rawBoard))
    setEditing(false)
  }, [rawBoard, contentId])

  if (!saved && !isAdmin) return null

  return (
    <section aria-label="Whiteboard" className="mt-8">
      {editing ? (
        <BoardEditor
          initial={saved}
          contentId={contentId}
          onCancel={() => setEditing(false)}
          onSaved={(b) => {
            setSaved(b)
            setEditing(false)
          }}
        />
      ) : (
        <>
          {saved ? (
            <Board board={saved} />
          ) : (
            <div className="rounded-sm border border-dashed border-[var(--color-titanium)]/30 px-5 py-6 text-center text-sm text-[var(--color-titanium)]">
              This module has no whiteboard lesson yet. Only admins see this.
            </div>
          )}
          {isAdmin && (
            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-sm border border-[var(--color-gold)]/40 px-3 py-1.5 text-xs text-[var(--color-gold)] hover:border-[var(--color-gold)]"
              >
                {saved ? 'Edit board' : 'Add a whiteboard lesson'}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

/** Admin-only: write the lesson, draw on the board with markers, save. */
function BoardEditor({ initial, contentId, onCancel, onSaved }) {
  const [title, setTitle] = useState(initial?.title || '')
  const [linesText, setLinesText] = useState((initial?.lines || []).join('\n'))
  const [sketchAlt, setSketchAlt] = useState(initial?.sketchAlt || '')
  const [roomForDrawing, setRoomForDrawing] = useState((initial?.textWidth || 100) < 100)
  const ink = useSketchState(initial?.sketch?.strokes || [])
  const [mode, setMode] = useState('write')
  const [color, setColor] = useState(MARKERS[0].color)
  const [eraser, setEraser] = useState(false)
  const [overflow, setOverflow] = useState(false)
  const [status, setStatus] = useState(null) // saving | error

  const draft = {
    v: 1,
    title: title.trim(),
    lines: linesText.split('\n').map((l) => l.replace(/\s+$/, '')),
    textWidth: roomForDrawing ? 64 : 100,
    sketch: { strokes: ink.strokes },
    sketchAlt: sketchAlt.trim(),
  }

  async function save() {
    setStatus('saving')
    const board = cleanBoard(draft)
    const { error } = await supabase.from('module_content').update({ whiteboard_activity: board }).eq('id', contentId)
    if (error) {
      setStatus('error')
      return
    }
    setStatus(null)
    onSaved(board)
  }

  const field =
    'mt-1 w-full rounded-sm border border-[var(--color-titanium)]/30 bg-[var(--color-onyx)] p-2.5 text-sm text-[var(--color-paper)] focus:border-[var(--color-gold)] focus:outline-none'

  return (
    <div>
      <Board
        board={draft}
        onOverflow={setOverflow}
        drawing={
          <SketchSurface
            strokes={ink.strokes}
            onChange={mode === 'draw' ? ink.change : undefined}
            color={color}
            width={9}
            eraser={eraser}
          />
        }
      />
      {overflow && <p className="mt-2 text-xs text-amber-300">Some words run off the bottom of the board. Shorten a line or two.</p>}

      <div className="mt-4 flex gap-1">
        {['write', 'draw'].map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            aria-pressed={mode === m}
            className={`rounded-full px-3 py-1 text-xs ${mode === m ? 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'text-[var(--color-titanium)] hover:text-[var(--color-paper)]'}`}
          >
            {m === 'write' ? 'Write' : 'Draw'}
          </button>
        ))}
      </div>

      {mode === 'write' ? (
        <div className="mt-3 space-y-3 text-sm text-[var(--color-titanium)]">
          <label className="block">
            Title
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className={field} />
          </label>
          <label className="block">
            Lesson, one line per row
            <textarea value={linesText} onChange={(e) => setLinesText(e.target.value)} rows={7} className={field} />
            <span className="mt-1 block text-xs text-[var(--color-titanium)]/70">
              Start a row with - and a space for a bullet. Put **two stars** around words to write them in red.
            </span>
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={roomForDrawing} onChange={(e) => setRoomForDrawing(e.target.checked)} />
            Leave room on the right for a drawing
          </label>
          <label className="block">
            Describe your drawing for scholars who use screen readers
            <input value={sketchAlt} onChange={(e) => setSketchAlt(e.target.value)} maxLength={400} className={field} />
          </label>
        </div>
      ) : (
        <div className="mt-3 rounded-sm bg-[#f3f5f4] p-3">
          <SketchTools
            inks={MARKERS}
            tone="board"
            color={color}
            eraser={eraser}
            onPick={(c) => {
              setColor(c)
              setEraser(false)
            }}
            onEraser={() => setEraser((e) => !e)}
            onUndo={ink.undo}
            onClear={ink.clear}
            canUndo={ink.canUndo}
            hasStrokes={ink.strokes.length > 0}
          />
        </div>
      )}

      <div className="mt-4 flex items-center justify-end gap-3">
        {status === 'error' && <p className="mr-auto text-xs text-red-400">The board could not be saved. Please try again.</p>}
        <button type="button" onClick={onCancel} className="rounded-sm px-3 py-2 text-sm text-[var(--color-titanium)] hover:text-[var(--color-paper)]">
          Cancel
        </button>
        <button
          type="button"
          onClick={save}
          disabled={status === 'saving'}
          className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)] disabled:opacity-40"
        >
          {status === 'saving' ? 'Saving...' : 'Save board'}
        </button>
      </div>
    </div>
  )
}
