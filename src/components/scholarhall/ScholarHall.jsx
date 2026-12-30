import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { fetchApproved, newHandle, submitItem } from '../../lib/moderation'

/**
 * Scholar Hall (2026-12-29): the museum room where scholars' own work is shown.
 * Clean, white, minimalist. Everything shown here was approved by SoveU staff first.
 * Ships dark: only staff can submit until the parent-consent flow is approved
 * (the database enforces that). Everyone else sees the room and a plain note.
 */

const ink = '#16140f'
const soft = '#6b665c'

function SubmitForm({ onDone }) {
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [handle, setHandle] = useState(newHandle)
  const [state, setState] = useState('idle')
  const [msg, setMsg] = useState('')
  const field = 'mt-1 w-full border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-900 focus:border-neutral-900 focus:outline-none'
  async function send(e) {
    e.preventDefault()
    setState('busy')
    try {
      await submitItem({ kind: 'gallery', title, body, handle })
      setState('sent')
      setMsg('Thank you. A SoveU staff member will look at your work before anyone else sees it.')
      onDone?.()
    } catch (err) {
      setState('idle')
      setMsg(err.message || 'Something went wrong. Please try again.')
    }
  }
  if (state === 'sent')
    return (
      <p className="mt-6 text-neutral-700" role="status">
        {msg}
      </p>
    )
  return (
    <form onSubmit={send} className="mt-6 max-w-xl">
      <label className="block text-sm text-neutral-600">
        Title
        <input className={field} value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} required />
      </label>
      <label className="mt-4 block text-sm text-neutral-600">
        Your words about your work
        <textarea className={field} rows={5} value={body} onChange={(e) => setBody(e.target.value)} maxLength={2000} required />
      </label>
      <p className="mt-4 text-sm text-neutral-600">
        Shown as: <strong className="text-neutral-900">{handle}</strong>{' '}
        <button type="button" onClick={() => setHandle(newHandle())} className="ml-2 min-h-[44px] underline underline-offset-4">
          Pick another
        </button>
      </p>
      <p className="mt-2 text-xs text-neutral-500">Please leave out real names, schools, places, emails and phone numbers.</p>
      {msg && (
        <p role="alert" className="mt-3 text-sm text-red-700">
          {msg}
        </p>
      )}
      <button type="submit" disabled={state === 'busy'} className="mt-5 min-h-[44px] bg-neutral-900 px-6 text-sm text-white disabled:opacity-50">
        Send for review
      </button>
    </form>
  )
}

export default function ScholarHall() {
  const { user, isStaff } = useAuth()
  const [items, setItems] = useState(null)
  const [error, setError] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    fetchApproved('gallery')
      .then(setItems)
      .catch(() => setError(true))
  }, [])

  return (
    <main className="min-h-screen bg-white px-5 pb-24 pt-24 sm:px-10" style={{ color: ink }}>
      <div className="mx-auto max-w-3xl">
        <Link to="/museum" className="inline-flex min-h-[44px] items-center text-sm underline underline-offset-4" style={{ color: soft }}>
          Back to the Museum
        </Link>
        <h1 className="mt-6 font-display text-4xl tracking-tight sm:text-5xl">Scholar Hall</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed" style={{ color: soft }}>
          Work made by SoveU scholars. Every piece is read by our team before it is shown.
        </p>

        <section className="mt-12" aria-label="Gallery">
          {error && <p className="text-neutral-600">The gallery could not load. Please try again in a moment.</p>}
          {items === null && !error && <p className="text-neutral-500">Loading...</p>}
          {items && items.length === 0 && (
            <div className="border border-neutral-200 p-8 text-center">
              <p className="text-lg">The walls are ready.</p>
              <p className="mt-2 text-neutral-600">The first scholar pieces will appear here soon.</p>
            </div>
          )}
          <ul className="grid gap-8 sm:grid-cols-2">
            {items?.map((it) => (
              <li key={it.id} className="border border-neutral-200 p-6">
                <h2 className="font-display text-xl">{it.title}</h2>
                <p className="mt-3 whitespace-pre-line leading-relaxed text-neutral-700">{it.body}</p>
                <p className="mt-4 text-sm text-neutral-500">{it.display_handle}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-16 border-t border-neutral-200 pt-8">
          <h2 className="font-display text-2xl">Share your work</h2>
          {isStaff ? (
            <>
              {!open && (
                <button type="button" onClick={() => setOpen(true)} className="mt-4 min-h-[44px] bg-neutral-900 px-6 text-sm text-white">
                  Add a piece
                </button>
              )}
              {open && <SubmitForm />}
            </>
          ) : (
            <p className="mt-3 max-w-xl text-neutral-600">
              {user
                ? 'Sharing opens soon. We are finishing the family permission steps first so every scholar is protected.'
                : 'Sharing opens soon, for signed-in scholars with a parent or guardian permission.'}
            </p>
          )}
        </section>
      </div>
    </main>
  )
}
