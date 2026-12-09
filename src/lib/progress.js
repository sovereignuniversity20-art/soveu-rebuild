/**
 * Which modules a scholar has finished, worked out from their saved vault
 * (Portfolio) entries (rule set by Hero, 2026-12-08).
 *
 * A Human Body style module is finished when four things are saved:
 *   - the quick check (entry_type 'quiz'),
 *   - the exit ticket (a reflection whose prompt id has "exit" in it),
 *   - and at least two other written responses. Any other saved entry
 *     counts here: reflections, a System Web, a notepad note or a lab
 *     activity. Modules with only one written prompt (Human Body 1 and 2)
 *     reach two through their System Web.
 * Repeat saves of the same prompt count once.
 *
 * A module can also be marked finished outright: the Almanac's "Mark as
 * finished" button saves an entry with prompt_id 'module-finished'
 * (MarkFinished.jsx), since those modules don't have a quick check and exit
 * ticket.
 *
 * Only scholars on paid paths can save, so for everyone else this comes
 * back empty, and every book reads as not started.
 */
export function classProgress(entries, classSlug) {
  const byModule = new Map()
  for (const e of entries || []) {
    if (e.class_slug !== classSlug || e.module_order == null) continue
    const order = Number(e.module_order)
    if (!byModule.has(order)) byModule.set(order, { quiz: false, exit: false, written: new Set(), marked: false })
    const m = byModule.get(order)
    const pid = String(e.prompt_id || '')
    if (pid === 'module-finished') m.marked = true
    else if (e.entry_type === 'quiz') m.quiz = true
    else if (e.entry_type === 'reflection' && /exit/i.test(pid)) m.exit = true
    else m.written.add(pid || e.id)
  }
  const result = new Map()
  for (const [order, m] of byModule) {
    const finished = m.marked || (m.quiz && m.exit && m.written.size >= 2)
    result.set(order, { finished, started: true })
  }
  return result
}
