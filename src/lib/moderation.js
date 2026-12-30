import { supabase } from './supabase'

/*
 * Everything scholars post publicly goes through here and waits for staff approval.
 * Ships dark (2026-12-29): the database only lets staff post until the parent-consent flow is approved.
 */

const ADJ = ['Gold', 'Bright', 'Calm', 'Bold', 'Swift', 'Wise', 'Brave', 'Kind', 'Clever', 'Steady', 'Rising', 'Sunlit', 'Noble', 'Lively', 'Keen', 'Radiant']
const ANI = ['Falcon', 'Heron', 'Lion', 'Ibis', 'Gazelle', 'Cheetah', 'Leopard', 'Zebra', 'Crane', 'Antelope', 'Hippo', 'Eagle', 'Panther', 'Giraffe', 'Kudu', 'Oryx']
const pickOne = (a) => a[Math.floor(Math.random() * a.length)]

/* a generated name such as "Gold Falcon 41". The database accepts only this shape until chosen names are approved. */
export const newHandle = () => `${pickOne(ADJ)} ${pickOne(ANI)} ${10 + Math.floor(Math.random() * 90)}`

export async function fetchApproved(kind, ref = null) {
  const { data, error } = await supabase.rpc('approved_items', { p_kind: kind, p_ref: ref })
  if (error) throw error
  return data || []
}

export async function submitItem({ kind, title, body, ref = null, handle }) {
  const { data: u } = await supabase.auth.getUser()
  if (!u?.user) throw new Error('Please sign in first.')
  const { error } = await supabase.from('moderation_items').insert({
    kind,
    author_id: u.user.id,
    display_handle: handle,
    title: title?.trim() || null,
    body: body?.trim() || null,
    ref,
  })
  if (error) throw error
}

export async function fetchQueue(status) {
  const { data, error } = await supabase
    .from('moderation_items')
    .select('*')
    .eq('status', status)
    .order('created_at', { ascending: status === 'pending' })
    .limit(200)
  if (error) throw error
  return data || []
}

export async function reviewItem(id, { status, title, body, note }) {
  const { data: u } = await supabase.auth.getUser()
  const { error } = await supabase
    .from('moderation_items')
    .update({ status, title, body, reviewer_note: note || null, reviewer_id: u?.user?.id ?? null, reviewed_at: new Date().toISOString() })
    .eq('id', id)
  if (error) throw error
}

export async function fetchBlocked() {
  const { data, error } = await supabase.from('blocked_terms').select('term').order('term')
  if (error) throw error
  return (data || []).map((r) => r.term)
}
export async function addBlocked(term) {
  const { error } = await supabase.from('blocked_terms').insert({ term: term.trim().toLowerCase() })
  if (error) throw error
}
export async function removeBlocked(term) {
  const { error } = await supabase.from('blocked_terms').delete().eq('term', term)
  if (error) throw error
}
