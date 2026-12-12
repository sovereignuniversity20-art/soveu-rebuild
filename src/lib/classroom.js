import { supabase } from './supabase'

/**
 * Data access for the real Classroom (build order step 6), ported into
 * React 2026-11-27. Schema/RLS applied 2026-11-26/27 -- see the Claude
 * Project plan doc for the full architecture writeup.
 *
 * Preview rule: see isModuleLocked below (updated with Hero 2026-12-12). This lives entirely in the
 * `module_content` RLS policies ("module_content gated by tier or preview" /
 * "module_content preview for guests") -- the frontend doesn't re-implement
 * the rule, it just tries the read and lets Postgres say yes or no. That's
 * also why `isModuleLocked` below is a UI-only guess (so the lock icon shows
 * before a user clicks in), not the real access check.
 */

const TIER_RANK = { origins: 0, rooted_collective: 1, vanguard: 2 }

/** All classes, publicly readable (anon included) -- powers the Doors page. */
async function fetchClassesOnce() {
  const { data, error } = await supabase.from('classes').select('id, slug, title, description, tier_required, door_art, order_index').order('order_index', { ascending: true })
  if (error) throw error
  return data
}

async function fetchClassBySlugOnce(slug) {
  const { data, error } = await supabase.from('classes').select('id, slug, title, description, tier_required, door_art, order_index').eq('slug', slug).single()
  if (error) throw error
  return data
}

/** Modules for a class, publicly readable (metadata only, not the content). */
async function fetchModulesOnce(classId) {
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
async function fetchModuleContentOnce(moduleId) {
  const { data, error } = await supabase.from('module_content').select('*').eq('module_id', moduleId).maybeSingle()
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
async function fetchBoardPreviewOnce(moduleId) {
  const { data, error } = await supabase.rpc('module_board_preview', { p_module_id: moduleId })
  if (error) return null
  return data
}

/**
 * Who can read which module (Hero, 2026-12-12). The real decision is the
 * module_content row-level security; this mirrors it so the bookshelf and
 * the locked message know before anyone clicks.
 *   - Signed out: only the preview modules of the Human Body class.
 *   - Origins (free account): the preview modules of every class.
 *   - Rooted Collective: previews of every class, and all of Roots and
 *     Resilience (classes.tier_required = rooted_collective).
 *   - Vanguard and admins: everything.
 * A class's preview modules are its intro (order 0) and Module 1.
 */
export const GUEST_PREVIEW_CLASS = 'living-systems-of-the-human-body'
export const PREVIEW_MAX_ORDER = 1

export function isPreviewModule(order) {
  return Number(order) <= PREVIEW_MAX_ORDER
}

export function isModuleLocked({ klass, order, user, profile }) {
  if (profile?.is_admin) return false
  const preview = isPreviewModule(order)
  if (!user) return !(preview && klass?.slug === GUEST_PREVIEW_CLASS)
  if (preview) return false
  return (TIER_RANK[profile?.tier] ?? 0) < (TIER_RANK[klass?.tier_required] ?? 2)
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

/**
 * Every classroom request gets a time limit (2026-12-11, Hero: the classroom
 * loading "stuck" after signing in). Right after a sign-in the Supabase
 * client can hold a request while it finishes setting up the session, and
 * the page waited on "Loading classes..." with no end. Now a request that
 * hasn't answered in 6 seconds is tried once more, and if that also stalls
 * the page shows a message with a Try again button instead of waiting
 * forever.
 */
const PATIENCE_MS = 6000
export const SLOW_MESSAGE = 'The classroom is taking too long to answer. Check your connection and try again.'
function patient(run) {
  const attempt = () =>
    new Promise((resolve, reject) => {
      const t = setTimeout(() => reject(Object.assign(new Error(SLOW_MESSAGE), { slow: true })), PATIENCE_MS)
      run().then(
        (v) => {
          clearTimeout(t)
          resolve(v)
        },
        (e) => {
          clearTimeout(t)
          reject(e)
        }
      )
    })
  return attempt().catch((e) => (e?.slow ? attempt() : Promise.reject(e)))
}

export const fetchClasses = (...args) => patient(() => fetchClassesOnce(...args))
export const fetchClassBySlug = (...args) => patient(() => fetchClassBySlugOnce(...args))
export const fetchModules = (...args) => patient(() => fetchModulesOnce(...args))
export const fetchModuleContent = (...args) => patient(() => fetchModuleContentOnce(...args))
export const fetchBoardPreview = (...args) => patient(() => fetchBoardPreviewOnce(...args))

/**
 * What a module is called on screen (2026-12-12, Hero: labels said Module 1 and
 * Module 2 for the intro and Module 1). A class's order 0 is its course
 * intro, which is not a numbered module; every other module shows its own
 * number, the same everywhere (bookshelf, lesson nav, Portfolio).
 */
export const moduleLabel = (order) => (order === 0 ? 'Introduction' : `Module ${order}`)
