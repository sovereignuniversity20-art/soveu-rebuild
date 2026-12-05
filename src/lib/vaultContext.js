import { supabase } from './supabase'

/**
 * Where each vault entry came from (2026-12-05, Hero: "I want to be able to
 * look at one note and have context to understand it in case I forgot the
 * info or haven't reviewed notes in a while").
 *
 * For every entry this finds the module's title and the place in the lesson
 * the work was done: the lesson section (a phase, such as "Check your
 * thinking"), the heading under it if there is one, and the activity's own
 * title (such as "Quick check"). It reads the lesson itself, so entries saved
 * before this existed get their context too.
 *
 * Entries are matched by prompt id; work saved by an embedded app is matched
 * to the activity block that shows that app. Anything the scholar can no
 * longer open (row-level security) or that has moved simply gets no context.
 */
function indexBlocks(blocks) {
  const index = {}
  let section = null
  let heading = null
  for (const b of blocks) {
    if (!b || typeof b !== 'object') continue
    if (b.type === 'phase') {
      section = b.title || null
      heading = null
      continue
    }
    if (b.type === 'heading') {
      heading = b.text || null
      continue
    }
    const place = { section, heading, blockTitle: b.title || null }
    if (b.promptId && !index[b.promptId]) index[b.promptId] = place
    if (b.type === 'activity' && b.componentKey && !index[`app:${b.componentKey}`]) index[`app:${b.componentKey}`] = place
  }
  return index
}

export async function fetchEntryContexts(entries) {
  const slugs = [...new Set(entries.map((e) => e.class_slug).filter(Boolean))]
  if (!slugs.length) return {}

  const { data: classes, error: classError } = await supabase.from('classes').select('id, slug, title').in('slug', slugs)
  if (classError || !classes?.length) return {}
  const classBySlug = Object.fromEntries(classes.map((c) => [c.slug, c]))

  const { data: modules, error: moduleError } = await supabase
    .from('modules')
    .select('id, class_id, order_index, title')
    .in(
      'class_id',
      classes.map((c) => c.id)
    )
  if (moduleError || !modules?.length) return {}
  const moduleFor = (entry) => {
    const klass = classBySlug[entry.class_slug]
    if (!klass || !Number.isInteger(entry.module_order)) return null
    return modules.find((m) => m.class_id === klass.id && m.order_index === entry.module_order) || null
  }

  const needed = [...new Set(entries.map((e) => moduleFor(e)?.id).filter(Boolean))]
  const lessons = {}
  if (needed.length) {
    const { data: rows } = await supabase.from('module_content').select('module_id, body').in('module_id', needed)
    for (const row of rows || []) lessons[row.module_id] = indexBlocks(row.body?.blocks || [])
  }

  const out = {}
  for (const e of entries) {
    const m = moduleFor(e)
    if (!m) continue
    const index = lessons[m.id] || {}
    const place = index[e.prompt_id] || index[`app:${e.source_app}`] || index[`app:${e.component_key}`] || {}
    out[e.id] = { moduleOrder: m.order_index, moduleTitle: m.title, ...place }
  }
  return out
}
