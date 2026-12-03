import { useState } from 'react'
import SketchSurface, { SketchTools } from '../sketch/SketchSurface'

/**
 * The scholar's notepad (2026-12-03, Hero's direction): every place a
 * scholar writes something that saves to their vault looks like a page in
 * their own notebook, where they can write or sketch. The parent owns the
 * words and the drawing (and saving); this is the paper.
 *
 * Writing is the keyboard-friendly way in, so it is always the first tab.
 */
export const PAPER = '#fbf8f0'
export const INK = '#1f2240'
export const LINE = 32 // px between ruled lines
const PENS = [
  { color: '#1f2240', name: 'Black' },
  { color: '#2b4fb3', name: 'Blue' },
  { color: '#b3342b', name: 'Red' },
  { color: '#2e7d4f', name: 'Green' },
  { color: '#9a6a1f', name: 'Bronze' },
]

export const rules = (offset) => ({
  backgroundImage: `linear-gradient(to bottom, transparent ${LINE - 1}px, rgba(43, 79, 179, 0.2) ${LINE - 1}px)`,
  backgroundSize: `100% ${LINE}px`,
  backgroundPositionY: `${offset}px`,
})

export default function Notepad({ id, text, onText, sketch, placeholder, labelledBy, mode: modeProp, onMode }) {
  // Mode can be owned by the parent (so it survives view switches) or kept here.
  const [ownMode, setOwnMode] = useState('write')
  const mode = modeProp ?? ownMode
  const setMode = onMode ?? setOwnMode
  const [color, setColor] = useState(PENS[0].color)
  const [eraser, setEraser] = useState(false)

  return (
    <PaperSheet className="mt-3">
        <div className="relative flex justify-end gap-1 px-3 pt-2">
          {['write', 'sketch'].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`rounded-full px-3 py-1 text-xs transition-colors ${
                mode === m ? 'bg-[#1f2240] text-white' : 'text-[#1f2240]/70 hover:bg-[#1f2240]/10'
              }`}
            >
              {m === 'write' ? 'Write' : 'Sketch'}
            </button>
          ))}
        </div>

        {mode === 'write' ? (
          <textarea
            id={id}
            aria-labelledby={labelledBy}
            value={text}
            onChange={(e) => onText(e.target.value)}
            rows={5}
            maxLength={4000}
            placeholder={placeholder}
            className="block w-full resize-y bg-transparent pb-3 pl-14 pr-4 pt-1 text-[20px] placeholder:text-[#1f2240]/40 focus:outline-none"
            style={{
              ...rules(0),
              backgroundAttachment: 'local',
              lineHeight: `${LINE}px`,
              fontFamily: 'var(--font-hand)',
              minHeight: `${LINE * 5 + 16}px`,
            }}
          />
        ) : (
          <div id={`${id}-sketch`} className="px-3 pb-3 pt-1">
            <div className="relative aspect-[4/3] w-full" style={rules(0)}>
              <SketchSurface
                strokes={sketch.strokes}
                onChange={sketch.change}
                color={color}
                width={5}
                eraser={eraser}
                label="Your sketch"
              />
            </div>
            <div className="relative mt-3 pl-10">
              <SketchTools
                inks={PENS}
                color={color}
                eraser={eraser}
                onPick={(c) => {
                  setColor(c)
                  setEraser(false)
                }}
                onEraser={() => setEraser((e) => !e)}
                onUndo={sketch.undo}
                onClear={sketch.clear}
                canUndo={sketch.canUndo}
                hasStrokes={sketch.strokes.length > 0}
              />
            </div>
          </div>
        )}
    </PaperSheet>
  )
}

/**
 * One page of the scholar's notebook: the pad's top band with spiral holes,
 * then cream paper with a red margin line. Shared by the notepad in lessons
 * and the saved notes in My Vault, so both read as the same notebook.
 */
export function PaperSheet({ children, className = '', tilt = 0 }) {
  return (
    <div
      className={`overflow-hidden rounded-[3px] shadow-[0_14px_30px_-14px_rgba(0,0,0,0.8)] focus-within:ring-2 focus-within:ring-[var(--color-gold)]/70 ${className}`}
      style={tilt ? { transform: `rotate(${tilt}deg)` } : undefined}
    >
      <div
        aria-hidden="true"
        className="h-5 border-b-2 border-dashed border-[#1f2240]/25 bg-[#26285a]"
        style={{
          backgroundImage: 'radial-gradient(circle at 50% 55%, #0b0b0d 0 3.5px, transparent 4px)',
          backgroundSize: '22px 100%',
          backgroundPosition: 'center',
        }}
      />
      <div className="relative" style={{ background: PAPER, color: INK }}>
        <span aria-hidden="true" className="pointer-events-none absolute bottom-0 left-11 top-0 w-px bg-[#c0504a]/45" />
        {children}
      </div>
    </div>
  )
}

/** A saved sketch, shown back on notebook paper (the vault page uses this). */
export function SketchOnPaper({ strokes, label }) {
  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[3px]" style={{ background: PAPER, ...rules(0) }}>
      <span aria-hidden="true" className="absolute bottom-0 left-8 top-0 w-px bg-[#c0504a]/40" />
      <SketchSurface strokes={strokes} label={label} />
    </div>
  )
}
