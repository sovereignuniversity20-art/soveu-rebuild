import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { fetchClasses } from '../../lib/classroom'
import { deleteVaultEntry, fetchMyVaultEntries } from '../../lib/vault'
import { SketchOnPaper } from '../classroom/Notepad'
import { cleanSketch } from '../../lib/sketch'

/**
 * My Vault (2026-11-30, vault Phase 1): a scholar's own archive of every
 * reflection, quiz and activity entry, newest first, with export and
 * delete. Row-level security means this page can only ever see the
 * signed-in account's own rows.
 *
 * COPY STATUS: the privacy line below is Claude's draft and needs Hero's
 * approval (standing copy rule). Parent-held accounts and the parent
 * dashboard from the consent plan don't exist yet; until they do, this
 * page is what a signed-in account sees of its own data.
 */

const TYPE_LABELS = {
  reflection: 'Reflection',
  journal: 'Journal',
  almanac: 'Almanac',
  observation: 'Observation',
  capstone: 'Capstone',
  quiz: 'Quick check',
  activity: 'Activity',
}

const TEXT_KEYS = ['response', 'reflection', 'reflection_text', 'text', 'body', 'answer', 'entry', 'notes']

function entryExcerpt(entry) {
  const c = entry.content || {}
  if (entry.entry_type === 'quiz' && Number.isFinite(c.score) && Number.isFinite(c.total)) {
    return `Score: ${c.score} of ${c.total}`
  }
  for (const key of TEXT_KEYS) {
    if (typeof c[key] === 'string' && c[key].trim()) return c[key].trim()
  }
  const firstString = Object.values(c).find((v) => typeof v === 'string' && v.trim().length > 12)
  return firstString ? firstString.trim() : 'Saved activity'
}

/** A notepad sketch saved with a reflection (2026-12-03), cleaned for display. */
function entrySketch(entry) {
  const raw = entry.content?.sketch
  if (!raw) return null
  const sketch = cleanSketch(raw)
  return sketch.strokes.length ? sketch : null
}

function sketchOnly(entry) {
  const c = entry.content || {}
  return Boolean(entrySketch(entry)) && !(typeof c.response === 'string' && c.response.trim())
}

function entryPrompt(entry) {
  const c = entry.content || {}
  return typeof c.prompt === 'string' ? c.prompt : null
}

function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })
}

function downloadJson(entries) {
  const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `soveu-vault-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export default function MyVaultPage() {
  const { user, profile, canSaveToVault, loading: authLoading } = useAuth()
  const [entries, setEntries] = useState(null)
  const [classTitles, setClassTitles] = useState({})
  const [error, setError] = useState(null)
  const [confirmingId, setConfirmingId] = useState(null)

  useEffect(() => {
    if (!user) return
    let active = true
    Promise.all([fetchMyVaultEntries(), fetchClasses().catch(() => [])])
      .then(([rows, classes]) => {
        if (!active) return
        setEntries(rows)
        setClassTitles(Object.fromEntries((classes || []).map((c) => [c.slug, c.title])))
      })
      .catch(() => active && setError('Your vault could not be loaded. Please try again in a moment.'))
    return () => {
      active = false
    }
  }, [user])

  const count = entries?.length ?? 0
  const summary = useMemo(() => {
    if (!entries) return null
    const courses = new Set(entries.map((e) => e.class_slug).filter(Boolean))
    return `${count} ${count === 1 ? 'entry' : 'entries'} across ${courses.size} ${courses.size === 1 ? 'course' : 'courses'}`
  }, [entries, count])

  async function handleDelete(id) {
    try {
      await deleteVaultEntry(id)
      setEntries((prev) => prev.filter((e) => e.id !== id))
      setConfirmingId(null)
    } catch {
      setError('That entry could not be deleted. Please try again.')
    }
  }

  if (authLoading) {
    return <div className="mx-auto max-w-2xl px-6 py-24 text-center text-sm text-[var(--color-titanium)]">Loading...</div>
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <h1 className="text-3xl text-[var(--color-paper)]" style={{ fontFamily: 'var(--font-impact)' }}>
          My Vault
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[var(--color-titanium)]">
          Your vault keeps every reflection and activity you complete at SoveU. Log in to see yours.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link
            to="/login"
            className="rounded-sm bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
          >
            Log in
          </Link>
          <Link
            to="/"
            state={{ scrollToTiers: true }}
            className="rounded-sm border border-[var(--color-titanium)]/30 px-5 py-3 text-sm text-[var(--color-titanium)] hover:border-[var(--color-gold)]/50"
          >
            Compare paths
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <h1 className="text-3xl text-[var(--color-paper)] md:text-4xl" style={{ fontFamily: 'var(--font-impact)' }}>
        My Vault
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-[var(--color-titanium)]">
        Your account owns this archive. SoveU does not track you or sell your work. Export or delete any entry,
        anytime.
      </p>

      {/* Origins (free) accounts can't add entries (2026-12-02). Shown only
          once the profile has loaded, so a paid scholar never sees it flash. */}
      {profile && !canSaveToVault && (
        <p className="mt-4 rounded-sm border border-[var(--color-gold)]/30 p-4 text-sm leading-relaxed text-[var(--color-titanium)]">
          Your Origins path does not include a vault, so new work is not saved here. Anything you saved before stays
          until you delete it. Saving to a vault comes with The Rooted Collective and The Vanguard.{' '}
          <Link to="/tiers/rooted" className="text-[var(--color-gold)] hover:underline">
            Compare paths
          </Link>
        </p>
      )}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-titanium)]/20 pb-4">
        <p className="text-xs uppercase tracking-wide text-[var(--color-titanium)]/70">{summary ?? 'Loading your entries...'}</p>
        {count > 0 && (
          <button
            type="button"
            onClick={() => downloadJson(entries)}
            className="rounded-sm border border-[var(--color-gold)]/40 px-4 py-2 text-xs text-[var(--color-gold)] hover:border-[var(--color-gold)]"
          >
            Export my vault
          </button>
        )}
      </div>

      {error && <p className="mt-6 text-sm text-red-400">{error}</p>}

      {entries && count === 0 && canSaveToVault && (
        <div className="mt-10 rounded-sm border border-[var(--color-titanium)]/20 p-6 text-center">
          <p className="text-sm text-[var(--color-titanium)]">
            Nothing here yet. Reflections and activities you complete in the Classroom will be kept here.
          </p>
          <Link to="/classroom" className="mt-4 inline-block text-sm text-[var(--color-gold)] hover:underline">
            Go to the Classroom
          </Link>
        </div>
      )}

      <ol className="mt-8 space-y-4">
        {entries?.map((entry) => {
          const prompt = entryPrompt(entry)
          const where = [
            classTitles[entry.class_slug] || entry.class_slug,
            Number.isInteger(entry.module_order) ? `Module ${entry.module_order}` : null,
          ]
            .filter(Boolean)
            .join(', ')
          return (
            <li key={entry.id} className="rounded-sm border border-[var(--color-titanium)]/20 bg-[var(--color-onyx-2)]/50 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="text-xs uppercase tracking-wide text-[var(--color-gold)]/90">
                  {TYPE_LABELS[entry.entry_type] || 'Entry'}
                </p>
                <p className="text-xs text-[var(--color-titanium)]/70">{formatDate(entry.created_at)}</p>
              </div>
              {where && <p className="mt-1 text-xs text-[var(--color-titanium)]/70">{where}</p>}
              {prompt && <p className="mt-3 text-sm italic text-[var(--color-titanium)]">{prompt}</p>}
              {!(sketchOnly(entry)) && (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[var(--color-paper)]">
                  {entryExcerpt(entry)}
                </p>
              )}
              {entrySketch(entry) && (
                <div className="mt-3 max-w-sm">
                  <SketchOnPaper strokes={entrySketch(entry).strokes} label="Your sketch" />
                </div>
              )}
              <div className="mt-4 flex justify-end gap-3 text-xs">
                {confirmingId === entry.id ? (
                  <>
                    <span className="text-[var(--color-titanium)]">Delete this entry for good?</span>
                    <button type="button" onClick={() => handleDelete(entry.id)} className="text-red-400 hover:underline">
                      Delete
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmingId(null)}
                      className="text-[var(--color-titanium)] hover:underline"
                    >
                      Keep it
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmingId(entry.id)}
                    className="text-[var(--color-titanium)]/70 hover:text-red-400"
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          )
        })}
      </ol>
    </div>
  )
}
