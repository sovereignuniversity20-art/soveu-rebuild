import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { addBlocked, fetchBlocked, fetchQueue, removeBlocked, reviewItem } from '../../lib/moderation'

/**
 * Staff: approve, edit, reject or hide what scholars submit (2026-12-29).
 * Admins and moderators only. The database enforces this (RLS); this page just hides itself from everyone else.
 */

const TABS = ['pending', 'approved', 'rejected', 'hidden']
const btn = 'min-h-[44px] rounded-sm border px-4 text-sm'

function Card({ item, onDone, onError }) {
  const [title, setTitle] = useState(item.title || '')
  const [body, setBody] = useState(item.body || '')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const act = async (status) => {
    setBusy(true)
    try {
      await reviewItem(item.id, { status, title: title.trim() || null, body: body.trim() || null, note })
      onDone()
    } catch (e) {
      onError(e.message)
      setBusy(false)
    }
  }
  return (
    <li className="rounded-sm border border-[var(--color-titanium)]/30 p-4">
      <p className="text-xs uppercase tracking-wide text-[var(--color-titanium)]">
        {item.kind} · {item.display_handle}
        {item.ref ? ` · ${item.ref}` : ''} · {new Date(item.created_at).toLocaleString()}
      </p>
      {item.flagged_words.length > 0 && (
        <p className="mt-2 text-sm text-[#ffb59a]" role="status">
          Check before approving: {item.flagged_words.join(', ')}
        </p>
      )}
      <label className="mt-3 block text-sm text-[var(--color-titanium)]">
        Title
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={120}
          className="mt-1 w-full rounded-sm border border-[var(--color-titanium)]/30 bg-black/40 px-3 py-2 text-[var(--color-paper)]"
        />
      </label>
      <label className="mt-3 block text-sm text-[var(--color-titanium)]">
        Text (edit out anything personal before approving)
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={5}
          maxLength={2000}
          className="mt-1 w-full rounded-sm border border-[var(--color-titanium)]/30 bg-black/40 px-3 py-2 text-[var(--color-paper)]"
        />
      </label>
      <label className="mt-3 block text-sm text-[var(--color-titanium)]">
        Note (private, optional)
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          maxLength={500}
          className="mt-1 w-full rounded-sm border border-[var(--color-titanium)]/30 bg-black/40 px-3 py-2 text-[var(--color-paper)]"
        />
      </label>
      <div className="mt-4 flex flex-wrap gap-3">
        {item.status !== 'approved' && (
          <button
            type="button"
            disabled={busy}
            onClick={() => act('approved')}
            className={`${btn} border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)] disabled:opacity-50`}
          >
            Approve
          </button>
        )}
        {item.status === 'pending' && (
          <button type="button" disabled={busy} onClick={() => act('rejected')} className={`${btn} border-[var(--color-titanium)]/40 text-[var(--color-paper)] disabled:opacity-50`}>
            Reject
          </button>
        )}
        {item.status === 'approved' && (
          <button type="button" disabled={busy} onClick={() => act('hidden')} className={`${btn} border-[var(--color-titanium)]/40 text-[var(--color-paper)] disabled:opacity-50`}>
            Hide
          </button>
        )}
      </div>
    </li>
  )
}

export default function AdminModeration() {
  const { isStaff, isAdmin, loading } = useAuth()
  const [tab, setTab] = useState('pending')
  const [rows, setRows] = useState(null)
  const [error, setError] = useState(null)
  const [terms, setTerms] = useState([])
  const [term, setTerm] = useState('')

  const load = () => {
    setError(null)
    setRows(null)
    fetchQueue(tab)
      .then(setRows)
      .catch((e) => setError(e.message))
  }
  useEffect(() => {
    if (isStaff) load()
  }, [isStaff, tab])
  useEffect(() => {
    if (isAdmin)
      fetchBlocked()
        .then(setTerms)
        .catch(() => {})
  }, [isAdmin])

  if (loading) return <p className="px-6 pt-32 text-center text-[var(--color-titanium)]">Loading...</p>
  if (!isStaff)
    return (
      <div className="px-6 pt-32 text-center text-[var(--color-titanium)]">
        <p>This page is for SoveU admins and moderators.</p>
        <Link to="/" className="mt-4 inline-block text-[var(--color-gold)] underline underline-offset-2">
          Back to campus
        </Link>
      </div>
    )

  return (
    <div className="mx-auto max-w-3xl px-4 pb-20 pt-28 text-[var(--color-paper)]">
      <h1 className="font-display text-3xl">Moderation queue</h1>
      <p className="mt-2 text-sm text-[var(--color-titanium)]">Nothing goes public until you approve it. Edit out names, places, links and contact details first.</p>
      <div className="mt-5 flex flex-wrap gap-2" role="tablist">
        {TABS.map((t) => (
          <button
            key={t}
            type="button"
            role="tab"
            aria-selected={tab === t}
            onClick={() => setTab(t)}
            className={`${btn} capitalize ${tab === t ? 'border-[var(--color-gold)] text-[var(--color-gold)]' : 'border-[var(--color-titanium)]/30 text-[var(--color-titanium)]'}`}
          >
            {t}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-[#ffb59a]">
          {error}
        </p>
      )}
      {rows === null && !error && <p className="mt-6 text-[var(--color-titanium)]">Loading...</p>}
      {rows && rows.length === 0 && <p className="mt-6 text-[var(--color-titanium)]">Nothing here.</p>}
      <ul className="mt-6 space-y-4">
        {rows?.map((r) => (
          <Card key={r.id + r.status} item={r} onDone={load} onError={setError} />
        ))}
      </ul>

      {isAdmin && (
        <section className="mt-12 border-t border-[var(--color-titanium)]/30 pt-6">
          <h2 className="font-display text-xl">Words to flag</h2>
          <p className="mt-1 text-sm text-[var(--color-titanium)]">A post with one of these words is marked for a closer look. Emails, phone numbers and links are always flagged.</p>
          <form
            className="mt-3 flex gap-2"
            onSubmit={async (e) => {
              e.preventDefault()
              if (term.trim().length < 2) return
              try {
                await addBlocked(term)
                setTerms(await fetchBlocked())
                setTerm('')
              } catch (err) {
                setError(err.message)
              }
            }}
          >
            <input
              value={term}
              onChange={(e) => setTerm(e.target.value)}
              maxLength={40}
              aria-label="Word to flag"
              className="min-h-[44px] flex-1 rounded-sm border border-[var(--color-titanium)]/30 bg-black/40 px-3 text-[var(--color-paper)]"
            />
            <button type="submit" className={`${btn} border-[var(--color-gold)] text-[var(--color-gold)]`}>
              Add
            </button>
          </form>
          <ul className="mt-3 flex flex-wrap gap-2">
            {terms.map((t) => (
              <li key={t}>
                <button
                  type="button"
                  onClick={async () => {
                    await removeBlocked(t)
                    setTerms(await fetchBlocked())
                  }}
                  className="min-h-[44px] rounded-full border border-[var(--color-titanium)]/30 px-3 text-sm"
                  aria-label={`Remove ${t}`}
                >
                  {t} ×
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
