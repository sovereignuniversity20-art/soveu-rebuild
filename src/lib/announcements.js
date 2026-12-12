import { supabase } from './supabase'

/**
 * Campus announcements (2026-12-12, Hero: "move them to the database so I
 * can post from admin"). Stored in the `announcements` table. Signed-in
 * scholars read published notices dated today or earlier (RLS); admins read,
 * add, edit and remove all of them.
 */
const FIELDS = 'id, title, body, link_to, link_label, posted_on, published'
const LIMIT_MS = 6000

function withLimit(promise) {
  return Promise.race([promise, new Promise((_, reject) => setTimeout(() => reject(new Error('Announcements are taking too long to load.')), LIMIT_MS))])
}

async function unwrap(query) {
  const { data, error } = await withLimit(query)
  if (error) throw error
  return data
}

/** Published notices for the board, newest first. */
export function fetchAnnouncements() {
  return unwrap(supabase.from('announcements').select(FIELDS).eq('published', true).order('posted_on', { ascending: false }).order('created_at', { ascending: false }).limit(12))
}

/** Every notice, drafts included, for the admin page. */
export function fetchAllAnnouncements() {
  return unwrap(supabase.from('announcements').select(FIELDS).order('posted_on', { ascending: false }).order('created_at', { ascending: false }))
}

function clean(a) {
  const link = a.link_to?.trim() && a.link_label?.trim()
  return {
    title: a.title.trim(),
    body: a.body.trim(),
    link_to: link ? a.link_to.trim() : null,
    link_label: link ? a.link_label.trim() : null,
    posted_on: a.posted_on,
    published: !!a.published,
  }
}

export function saveAnnouncement(a) {
  const row = clean(a)
  const q = a.id ? supabase.from('announcements').update(row).eq('id', a.id) : supabase.from('announcements').insert(row)
  return unwrap(q.select(FIELDS).single())
}

export function deleteAnnouncement(id) {
  return unwrap(supabase.from('announcements').delete().eq('id', id))
}
