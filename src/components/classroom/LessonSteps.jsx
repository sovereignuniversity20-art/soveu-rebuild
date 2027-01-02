import { useEffect, useMemo, useRef, useState } from 'react'

import ContentBlocks, { PHASES } from './ContentBlocks'

/**
 * One phase at a time (2026-12-01, Hero: "too much text, needs more
 * visuals and possible interactivity"). A lesson whose blocks include
 * `phase` blocks is split into steps: whatever comes before the first
 * phase becomes "Start" (the at-a-glance card and the opening ritual), then
 * one step per phase. A progress bar shows where the scholar is, and
 * Back / Next move between steps.
 *
 * Every step stays mounted and the others are just hidden, so an embedded
 * app (an iframe) keeps its place when a scholar steps away and back.
 * The current step is remembered per module, and "Show the whole lesson"
 * flips to the old single scroll for teachers, printing, or scholars who
 * prefer it.
 */
const VIEW_KEY = 'soveu_lesson_view' // 'steps' | 'all'

function readStorage(key, fallback) {
  try {
    return localStorage.getItem(key) ?? fallback
  } catch {
    return fallback
  }
}
function writeStorage(key, value) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // Storage unavailable: the choice still works for this visit.
  }
}

export function splitIntoSteps(blocks) {
  const steps = []
  let current = { key: 'start', label: 'Start', blocks: [] }
  for (const block of blocks) {
    if (block.type === 'phase') {
      if (current.blocks.length) steps.push(current)
      current = { key: block.phase, label: PHASES[block.phase] || block.phase, blocks: [block] }
    } else {
      current.blocks.push(block)
    }
  }
  if (current.blocks.length) steps.push(current)
  return steps
}

// A page refresh keeps the step you were on; every other way into a module starts at step 1.
// The flag is used once, by the first module shown after the browser reloads the page.
let restoreOnReload = typeof performance !== 'undefined' && performance.getEntriesByType?.('navigation')?.[0]?.type === 'reload'

export default function LessonSteps({ blocks, layer, where }) {
  const steps = useMemo(() => splitIntoSteps(blocks), [blocks])
  const stepKey = `soveu_lesson_step_${where?.classSlug}_${where?.moduleOrder}`
  const [view, setView] = useState(() => readStorage(VIEW_KEY, 'steps'))
  // Entering a module starts at step 1 (Hero, 2027-01-01). Refreshing the page returns to the same step (Hero, 2027-01-02).
  const [index, setIndex] = useState(() => {
    if (!restoreOnReload) return 0
    restoreOnReload = false
    const saved = parseInt(readStorage(stepKey, '0'), 10)
    return Number.isInteger(saved) && saved > 0 && saved < steps.length ? saved : 0
  })
  const topRef = useRef(null)
  const firstRender = useRef(true)

  useEffect(() => writeStorage(stepKey, String(index)), [stepKey, index])
  useEffect(() => writeStorage(VIEW_KEY, view), [view])

  // Bring the top of the new step into view (not on first load).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [index])

  if (view === 'all') {
    return (
      <div>
        <div className="mb-6 flex justify-end">
          <button type="button" onClick={() => setView('steps')} className="text-xs text-[var(--color-gold)] hover:underline">
            Show one step at a time
          </button>
        </div>
        <ContentBlocks blocks={blocks} layer={layer} where={where} />
      </div>
    )
  }

  const prev = steps[index - 1]
  const next = steps[index + 1]
  const btn = 'inline-flex items-center gap-2 rounded-sm px-5 py-3 text-sm transition-colors disabled:opacity-40'

  return (
    <div ref={topRef} className="scroll-mt-24">
      {/* Progress: one segment per step, each one a shortcut to that step. */}
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <p className="text-xs text-[var(--color-titanium)]" aria-live="polite">
          Step {index + 1} of {steps.length}: <span className="text-[var(--color-paper)]">{steps[index].label}</span>
        </p>
        <button type="button" onClick={() => setView('all')} className="text-xs text-[var(--color-titanium)] hover:text-[var(--color-gold)]">
          Show the whole lesson
        </button>
      </div>
      <ol className="mb-8 flex gap-1.5" aria-label="Lesson steps">
        {steps.map((s, i) => (
          <li key={s.key + i} className="flex-1">
            <button
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Step ${i + 1}: ${s.label}`}
              aria-current={i === index ? 'step' : undefined}
              className={`block h-2 w-full rounded-full transition-colors ${
                i === index ? 'bg-[var(--color-gold)]' : i < index ? 'bg-[var(--color-gold)]/45' : 'bg-[var(--color-titanium)]/25 hover:bg-[var(--color-titanium)]/45'
              }`}
            />
          </li>
        ))}
      </ol>

      {steps.map((s, i) => (
        <section key={s.key + i} hidden={i !== index} aria-label={s.label}>
          <ContentBlocks blocks={s.blocks} layer={layer} where={where} />
        </section>
      ))}

      <div className="mt-10 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setIndex(index - 1)}
          disabled={!prev}
          className={`${btn} border border-[var(--color-titanium)]/30 text-[var(--color-titanium)] hover:border-[var(--color-gold)]/60`}
        >
          Back
        </button>
        {next && (
          <button type="button" onClick={() => setIndex(index + 1)} className={`${btn} bg-[var(--color-gold)] font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]`}>
            Next: {next.label}
          </button>
        )}
      </div>
    </div>
  )
}
