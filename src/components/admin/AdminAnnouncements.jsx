import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { deleteAnnouncement, fetchAllAnnouncements, saveAnnouncement } from '../../lib/announcements'

/**
 * Admin: post and edit the notices on the campus Announcements board
 * (2026-12-12, Hero). Only admins can read drafts or change anything; the
 * database enforces that (RLS), and this page only hides itself from
 * everyone else.
 */

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
const BLANK = { title: '', body: '', link_to: '', link_label: '', posted_on: today(), published: true }

const input = 'mt-1 w-full rounded-sm border border-[var(--color-titanium)]/30 bg-black/40 px-3 py-2 text-[var(--color-paper)] focus:border-[var(--color-gold)] focus:outline-none'
const label = 'block text-sm text-[var(--color-titanium)]'

export default function AdminAnnouncements() {
  const { isAdmin, loading } = useAuth()
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(null)
  const [form, setForm] = useState(null) // the notice being written or edited
  const [saving, setSaving] = useState(false)
  const [confirmId, setConfirmId] = useState(null)

  const load = () => {
    setError(null)
    fetchAllAnnouncements()
      .then(setRows)
      .catch((e) => setError(e.message))
  }
  useEffect(() => {
    if (isAdmin) load()
  }, [isAdmin])

  if (loading) return <p className="px-6 pt-32 text-center text-[var(--color-titanium)]">Loading...</p>
  if (!isAdmin)
    return (
      <div className="px-6 pt-32 text-center text-[var(--color-titanium)]">
        <p>This page is for SoveU admins.</p>
        <Link to="/" className="mt-4 inline-block text-[var(--color-gold)] underline underline-offset-2">
          Back to campus
        </Link>
      </div>
    )

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value }))
  const linkHalf = !!form && !!form.link_to?.trim() !== !!form.link_label?.trim()
  const badPath = !!form?.link_to?.trim() && !/^\/[A-Za-z0-9/_-]*$/.test(form.link_to.trim())

  async function submit(e) {
    e.preventDefault()
    if (linkHalf || badPath) return
    setSaving(true)
    setError(null)
    try {
      await saveAnnouncement(form)
      setForm(null)
      load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(id) {
    setError(null)
    try {
      await deleteAnnouncement(id)
      setConfirmId(null)
      load()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 pb-24 pt-28 text-[var(--color-paper)]">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl">Announcements</h1>
          <p className="mt-1 text-sm text-[var(--color-titanium)]">Notices on the board in the campus plaza. Signed-in scholars see published notices dated today or earlier, newest first.</p>
        </div>
        {!form && (
          <button
            type="button"
            onClick={() => setForm({ ...BLANK, posted_on: today() })}
            className="rounded-full bg-[var(--color-gold)] px-5 py-2 text-sm font-semibold text-black hover:brightness-110"
          >
            New announcement
          </button>
        )}
      </div>

      {error && <p className="mt-6 rounded-sm border border-red-400/40 bg-red-950/40 p-3 text-sm text-red-200">{error}</p>}

      {form && (
        <form onSubmit={submit} className="mt-8 space-y-4 rounded-md border border-[var(--color-gold)]/30 bg-black/50 p-5">
          <h2 className="font-serif text-xl">{form.id ? 'Edit announcement' : 'New announcement'}</h2>
          <label className={label}>
            Title
            <input className={input} value={form.title} onChange={set('title')} required maxLength={80} />
          </label>
          <label className={label}>
            Message
            <textarea className={`${input} min-h-28`} value={form.body} onChange={set('body')} required maxLength={500} />
            <span className="mt-1 block text-xs">{form.body.length} / 500</span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={label}>
              Link to a page (optional)
              <input className={input} value={form.link_to || ''} onChange={set('link_to')} placeholder="/classroom" maxLength={200} />
            </label>
            <label className={label}>
              Link text
              <input className={input} value={form.link_label || ''} onChange={set('link_label')} placeholder="Go to the hallway" maxLength={40} />
            </label>
          </div>
          {badPath && <p className="text-sm text-red-300">Links go to pages on this site: start with / and use letters, numbers, dashes and slashes, like /classroom.</p>}
          {linkHalf && !badPath && <p className="text-sm text-red-300">Fill in both the link and its text, or leave both empty.</p>}
          <div className="flex flex-wrap items-end gap-6">
            <label className={label}>
              Date
              <input type="date" className={input} value={form.posted_on} onChange={set('posted_on')} required />
            </label>
            <label className="flex items-center gap-2 pb-2 text-sm">
              <input type="checkbox" checked={form.published} onChange={set('published')} className="h-4 w-4 accent-[var(--color-gold)]" />
              Show on the board
            </label>
          </div>
          <p className="text-xs text-[var(--color-titanium)]">A future date keeps the notice hidden until that day.</p>
          <div className="flex gap-3">
            <button type="submit" disabled={saving || linkHalf || badPath} className="rounded-full bg-[var(--color-gold)] px-5 py-2 text-sm font-semibold text-black disabled:opacity-50">
              {saving ? 'Saving...' : form.id ? 'Save changes' : 'Post'}
            </button>
            <button type="button" onClick={() => setForm(null)} className="rounded-full border border-[var(--color-titanium)]/40 px-5 py-2 text-sm">
              Cancel
            </button>
          </div>
        </form>
      )}

      {!rows && !error && <p className="mt-8 text-[var(--color-titanium)]">Loading...</p>}
      {rows && rows.length === 0 && <p className="mt-8 text-[var(--color-titanium)]">No announcements yet.</p>}
      {rows && rows.length > 0 && (
        <ul className="mt-8 space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="rounded-md border border-[var(--color-titanium)]/20 bg-black/40 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-[var(--color-titanium)]">
                    {r.posted_on}
                    {!r.published && <span className="ml-2 rounded bg-[var(--color-titanium)]/20 px-1.5 py-0.5">Hidden</span>}
                    {r.published && r.posted_on > today() && <span className="ml-2 rounded bg-[var(--color-gold)]/20 px-1.5 py-0.5 text-[var(--color-gold)]">Scheduled</span>}
                  </p>
                  <p className="mt-1 font-serif text-lg">{r.title}</p>
                  <p className="mt-1 text-sm text-[var(--color-titanium)]">{r.body}</p>
                  {r.link_to && (
                    <p className="mt-1 text-sm text-[var(--color-gold)]">
                      {r.link_label} ({r.link_to})
                    </p>
                  )}
                </div>
                <div className="flex shrink-0 gap-2 text-sm">
                  {confirmId === r.id ? (
                    <>
                      <span className="self-center text-red-200">Delete this notice?</span>
                      <button type="button" onClick={() => remove(r.id)} className="rounded-full bg-red-700 px-3 py-1 font-semibold">
                        Delete
                      </button>
                      <button type="button" onClick={() => setConfirmId(null)} className="rounded-full border border-[var(--color-titanium)]/40 px-3 py-1">
                        Keep
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setForm({ ...r, link_to: r.link_to || '', link_label: r.link_label || '' })}
                        className="rounded-full border border-[var(--color-gold)]/50 px-3 py-1 text-[var(--color-gold)]"
                      >
                        Edit
                      </button>
                      <button type="button" onClick={() => setConfirmId(r.id)} className="rounded-full border border-[var(--color-titanium)]/40 px-3 py-1">
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
