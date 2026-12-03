import { supabase } from './supabase'

/**
 * SoveU Vault, Phase 1 (2026-11-30). See claude/soveu-vault-integration-plan.md
 * and supabase/migrations/20261130_vault_phase1*.sql.
 *
 * Every piece of scholar work (a reflection in a Classroom module, an entry
 * from an embedded activity app, a quiz result) is saved here as one row in
 * `vault_entries`, owned by the signed-in account. Row-level security means
 * a scholar can only ever read, add or delete their own rows; nobody can
 * edit an entry after it's saved.
 *
 * Embedded apps never talk to Supabase themselves. Each one carries a small
 * bridge (soveu-vault-bridge.ts) that hands its entry to the page around it
 * with postMessage; ModulePage listens, checks the message really came from
 * its own same-origin iframe, normalizes it here, and saves it under the
 * scholar's session. No user ID ever goes into a URL, and no third party
 * (Make.com, Google Sheets) ever sees scholar work.
 */

export const VAULT_MESSAGE_TYPE = 'soveu:vault-entry'

const ENTRY_TYPES = new Set(['reflection', 'journal', 'almanac', 'observation', 'capstone', 'quiz', 'activity'])

// Fields an app might include that SoveU deliberately does not keep: the
// apps' own anonymous keys and hardcoded "consent: accepted" flags are not
// real consent, and names are never stored from a child's typing.
const DROPPED_KEYS = new Set(['learner_key', 'consent', 'student_name', 'name', 'email'])

function cleanString(value, max) {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, max) : null
}

function cleanTags(value) {
  if (!Array.isArray(value)) return []
  return value
    .filter((t) => typeof t === 'string' && t.trim())
    .slice(0, 30)
    .map((t) => t.trim().slice(0, 60))
}

function cleanTimestamp(value) {
  if (typeof value !== 'string') return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

function withoutDroppedKeys(obj) {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return {}
  return Object.fromEntries(Object.entries(obj).filter(([k]) => !DROPPED_KEYS.has(k)))
}

/**
 * Turns whatever an app sent into vault_entries columns. Two shapes exist
 * today: Hero's Universal Entry Envelope (the 9 Almanac modules) and the
 * Digestive Journey Lab's own flat activity log.
 */
export function normalizeEntry(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null

  const isEnvelope = 'content' in raw && ('vault_version' in raw || 'entry_type' in raw)
  if (isEnvelope) {
    return {
      source_app: cleanString(raw.source_app, 120),
      module_id: cleanString(raw.module_id, 60),
      entry_type: ENTRY_TYPES.has(raw.entry_type) ? raw.entry_type : 'activity',
      prompt_id: cleanString(raw.prompt_id, 200),
      tags: cleanTags(raw.tags),
      content: withoutDroppedKeys(raw.content),
      vault_version: cleanString(raw.vault_version, 20) || '1.0',
      client_timestamp: cleanTimestamp(raw.timestamp_utc),
    }
  }

  return {
    source_app: cleanString(raw.activity, 120) || cleanString(raw.source_app, 120),
    module_id: null,
    entry_type: 'activity',
    prompt_id: null,
    tags: [],
    content: withoutDroppedKeys(raw),
    vault_version: '1.0',
    client_timestamp: cleanTimestamp(raw.completed_at),
  }
}

/**
 * Saves one entry for the signed-in scholar. `where` is set by the SoveU
 * page (which class, which module, which embedded app), never by the app,
 * so it can be trusted for filtering later. Returns { ok, error }.
 */
export async function saveVaultEntry(entry, where = {}) {
  if (!entry) return { ok: false, error: 'empty' }
  const row = {
    ...entry,
    class_slug: where.classSlug ?? null,
    module_order: Number.isInteger(where.moduleOrder) ? where.moduleOrder : null,
    component_key: where.componentKey ?? null,
  }
  const { error } = await supabase.from('vault_entries').insert(row)
  return error ? { ok: false, error: error.message } : { ok: true }
}

// Admins can read every scholar's entries (RLS), so "my" reads must also
// filter to the signed-in account (2026-12-03, once Hero became an admin).
async function myUserId() {
  const { data } = await supabase.auth.getSession()
  return data.session?.user?.id ?? null
}

/** The signed-in scholar's own entries, newest first. */
export async function fetchMyVaultEntries({ limit = 200 } = {}) {
  const uid = await myUserId()
  if (!uid) return []
  const { data, error } = await supabase
    .from('vault_entries')
    .select(
      'id, class_slug, module_order, component_key, source_app, module_id, entry_type, prompt_id, tags, content, created_at, updated_at'
    )
    .eq('user_id', uid)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data
}

/**
 * Saves an edited note (2026-12-03). Only `content` can change, and only on
 * note-like entries of a paid-path scholar's own (RLS policy "paid-path
 * scholars edit their own notes"). Returns the updated row.
 */
export async function updateVaultEntry(id, content) {
  const { data, error } = await supabase
    .from('vault_entries')
    .update({ content })
    .eq('id', id)
    .select(
      'id, class_slug, module_order, component_key, source_app, module_id, entry_type, prompt_id, tags, content, created_at, updated_at'
    )
    .single()
  if (error) throw error
  return data
}

export async function deleteVaultEntry(id) {
  const { error } = await supabase.from('vault_entries').delete().eq('id', id)
  if (error) throw error
}

/**
 * The signed-in scholar's most recent entry for one prompt, or null.
 * Used by the System Web (2026-12-01) to bring a scholar's web forward
 * from module to module. Row-level security limits this to their own rows.
 */
export async function fetchLatestVaultEntry(promptId) {
  const uid = await myUserId()
  if (!uid) return null
  const { data, error } = await supabase
    .from('vault_entries')
    .select('content, created_at')
    .eq('user_id', uid)
    .eq('prompt_id', promptId)
    .order('created_at', { ascending: false })
    .limit(1)
  if (error) throw error
  return data?.[0] ?? null
}
