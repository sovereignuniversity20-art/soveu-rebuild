import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { fetchAnnouncements } from '../../lib/announcements'
import { useAuth } from '../../lib/AuthContext'

const TILT = [-1.6, 1.2, -0.7, 1.8, -1.2]

function formatDate(iso) {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })
}

/**
 * The Announcements board up close (2026-12-12; renamed from "Bulletin
 * board" by Hero): notices pinned to cork in a
 * carved wooden frame. Escape or the close button puts it away, and focus
 * returns to the board on the map.
 */
export default function BulletinPanel({ onClose }) {
  const closeRef = useRef(null)
  const { isAdmin } = useAuth()
  const [notes, setNotes] = useState(null)
  const [error, setError] = useState(null)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let live = true
    setError(null)
    fetchAnnouncements()
      .then((rows) => live && setNotes(rows))
      .catch((e) => live && setError(e.message))
    return () => {
      live = false
    }
  }, [attempt])
  useEffect(() => {
    const back = document.activeElement
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      back?.focus?.()
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 p-4 backdrop-blur-[2px]" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcements-title"
        onClick={(e) => e.stopPropagation()}
        className="relative max-h-[86vh] w-full max-w-2xl overflow-y-auto rounded-md p-3 shadow-[0_20px_60px_rgba(0,0,0,0.7)] md:p-4"
        style={{ background: 'linear-gradient(135deg, #5a3a20, #3b2414 60%, #4d321c)', boxShadow: 'inset 0 0 0 2px #2a170b, inset 0 0 0 4px #7a5530' }}
      >
        <div
          className="rounded-sm px-4 pb-6 pt-4 md:px-7 md:pb-8"
          style={{
            backgroundColor: '#a57f55',
            backgroundImage: 'radial-gradient(rgba(60,35,15,0.35) 1px, transparent 1.4px), radial-gradient(rgba(255,230,190,0.18) 1px, transparent 1.4px)',
            backgroundSize: '7px 7px, 11px 11px',
            backgroundPosition: '0 0, 3px 5px',
            boxShadow: 'inset 0 2px 10px rgba(0,0,0,0.45)',
          }}
        >
          <div className="mb-4 flex items-start justify-between gap-4">
            <h2 id="announcements-title" className="rounded-sm bg-[#2a170b] px-3 py-1 font-serif text-lg text-[#f1dcae] shadow md:text-xl">
              Announcements
            </h2>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="rounded-full bg-[#2a170b] px-3 py-1 text-sm font-semibold text-[#f1dcae] hover:bg-black focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#f1dcae]"
            >
              Close
            </button>
          </div>
          {error && (
            <div className="rounded-sm bg-[#f4ecd8] p-4 text-sm text-[#2b1d10]">
              <p>{error}</p>
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="mt-2 font-semibold text-[#7a3d14] underline underline-offset-2">
                Try again
              </button>
            </div>
          )}
          {!notes && !error && <p className="text-sm text-[#2b1d10]">Loading...</p>}
          {notes && notes.length === 0 && <p className="rounded-sm bg-[#f4ecd8] p-4 text-sm text-[#2b1d10]">No announcements right now.</p>}
          {notes && notes.length > 0 && (
            <ul className="grid gap-5 sm:grid-cols-2">
              {notes.map((note, i) => (
                <li
                  key={note.id}
                  className="relative rounded-[2px] bg-[#f4ecd8] px-4 pb-4 pt-5 text-[#2b1d10] shadow-[2px_4px_10px_rgba(0,0,0,0.35)]"
                  style={{ transform: `rotate(${TILT[i % TILT.length]}deg)` }}
                >
                  <span aria-hidden="true" className="absolute left-1/2 top-1.5 h-3 w-3 -translate-x-1/2 rounded-full bg-[#b0322a] shadow-[0_1px_2px_rgba(0,0,0,0.5)]" />
                  <p className="text-[11px] uppercase tracking-[0.12em] text-[#7a5530]">{formatDate(note.posted_on)}</p>
                  <h3 className="mt-1 font-serif text-lg leading-snug">{note.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed">{note.body}</p>
                  {note.link_to && (
                    <Link to={note.link_to} className="mt-2 inline-block text-sm font-semibold text-[#7a3d14] underline underline-offset-2 hover:text-black">
                      {note.link_label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          )}
          {isAdmin && (
            <Link to="/admin/announcements" onClick={onClose} className="mt-5 inline-block rounded-full bg-[#2a170b] px-4 py-1.5 text-sm font-semibold text-[#f1dcae] hover:bg-black">
              Post an announcement
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
