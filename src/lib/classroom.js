import { supabase } from './supabase'

/**
 * Data access for the real Classroom (build order step 6), ported into
 * React 2026-11-27. Schema/RLS applied 2026-11-26/27 -- see the Claude
 * Project plan doc for the full architecture writeup.
 *
 * Preview rule (confirmed with Hero 2026-11-27): a class's first module
 * (lowest order_index) is readable without signing up at all if the class
 * itself is Origins tier, and readable by any signed-in user regardless of
 * tier if the class is Rooted/Vanguard. This lives entirely in the
 * `module_content` RLS policies ("module_content gated by tier or preview" /
 * "module_content preview for guests") -- the frontend doesn't re-implement
 * the rule, it just tries the read and lets Postgres say yes or no. That's
 * also why `isModuleLocked` below is a UI-only guess (so the lock icon shows
 * before a user clicks in), not the real access check.
 */

const TIER_RANK = { origins: 0, rooted_collective: 1, vanguard: 2 }

/** All classes, publicly readable (anon included) -- powers the Doors page. */
export async function fetchClasses() {
  const { data, error } = await supabase
    .from('classes')
    .select('id, slug, title, description, tier_required, door_art, order_index')
    .order('order_index', { ascending: true })
  if (error) throw error
  return data
}

export async function fetchClassBySlug(slug) {
  const { data, error } = await supabase
    .from('classes')
    .select('id, slug, title, description, tier_required, door_art, order_index')
    .eq('slug', slug)
    .single()
  if (error) throw error
  return data
}

/** Modules for a class, publicly readable (metadata only, not the content). */
export async function fetchModules(classId) {
  const { data, error } = await supabase
    .from('modules')
    .select('id, class_id, order_index, title, cover_art, content_type, component_key, published')
    .eq('class_id', classId)
    .order('order_index', { ascending: true })
  if (error) throw error
  return data
}

/**
 * The gated read. Returns the row if RLS allows it, null if the module
 * simply has no content yet, and throws `access_denied` if RLS blocked the
 * read -- callers use that to show the "sign up" / "upgrade" wall rather
 * than a generic error.
 */
export async function fetchModuleContent(moduleId) {
  const { data, error } = await supabase
    .from('module_content')
    .select('*')
    .eq('module_id', moduleId)
    .maybeSingle()
  if (error) {
    if (error.code === 'PGRST116' || error.message?.toLowerCase().includes('permission')) {
      throw new Error('access_denied')
    }
    throw error
  }
  return data
}

/**
 * A locked module's whiteboard, readable by anyone (2026-12-03, Hero's
 * buy-in direction: show visitors a visual of what they'd get). The
 * module_board_preview() function returns the board only, never the lesson.
 */
export async function fetchBoardPreview(moduleId) {
  const { data, error } = await supabase.rpc('module_board_preview', { p_module_id: moduleId })
  if (error) return null
  return data
}

/**
 * UI-only guess at whether a module is locked, so the module list can show
 * a lock icon before anyone clicks in (the real decision is RLS, this just
 * predicts it). `profile` is the signed-in user's profile row (or null for
 * a guest); `isFirstModule` is whether this is the class's own lowest
 * order_index module.
 */
export function isModuleLocked({ classTierRequired, isFirstModule, profile }) {
  if (isFirstModule) return false
  if (!profile) return true
  if (profile.is_admin) return false
  return TIER_RANK[profile.tier] < TIER_RANK[classTierRequired]
}

/**
 * Class titles name the subject first (Hero, 2026-12-08), as in
 * "Biology: The Living Systems of the Human Body". Splits on the first ": "
 * so doors and rooms can show the subject as a small label above the name.
 * A title without a colon comes back as just a name.
 */
export function splitClassTitle(title = '') {
  const i = title.indexOf(': ')
  if (i < 0) return { subject: null, name: title }
  return { subject: title.slice(0, i), name: title.slice(i + 2) }
}
