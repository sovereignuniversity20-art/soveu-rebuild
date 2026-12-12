import { useEffect, useMemo, useState } from 'react'
import { BadgeMedal } from '../classroom/chem/BadgeUnlock'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { fetchClasses, moduleLabel } from '../../lib/classroom'
import { useReadingTheme } from '../../lib/readingTheme'
import { deleteVaultEntry, fetchMyVaultEntries } from '../../lib/vault'
import { fetchEntryContexts } from '../../lib/vaultContext'
import ReadingThemeToggle from '../ReadingThemeToggle'
import VaultNoteCard from './VaultNoteCard'

/**
 * My Vault (2026-11-30, vault Phase 1; redesigned 2026-12-03 at Hero's
 * request): a scholar's own archive of every reflection, quiz and activity
 * entry, with export, delete and, for notes, editing.
 *
 * The 2026-12-03 look: the page is the inside of a vault. Each course is a
 * drawer with a brass label plate, and every saved note is a page from the
 * same notebook the scholar wrote in during the lesson. Light and dark
 * follow the site's reading-mode toggle. The vault's back wall is Hero's
 * own Midjourney image (bronze vault wall, 2026-12-03), behind a tint that
 * keeps the notes and labels readable in either light.
 *
 * Row-level security limits scholars to their own rows; reads also filter
 * by the signed-in account, because admins can read everyone's.
 */
const VAULT_WALL = '/media/vault/vault-wall.webp'

function downloadJson(entries) {
  const blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `soveu-portfolio-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

/** The combination dial on the vault door, drawn in brass. Decorative. */
function VaultDial({ className = 'h-14 w-14' }) {
  const spokes = Array.from({ length: 12 }, (_, i) => i * 30)
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="vault-brass" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#f3d48a" />
          <stop offset="55%" stopColor="#b8862f" />
          <stop offset="100%" stopColor="#6e4f16" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="30" fill="url(#vault-brass)" />
      <circle cx="32" cy="32" r="24" fill="none" stroke="#5a3f10" strokeOpacity="0.55" strokeWidth="1.2" />
      {spokes.map((a) => (
        <line key={a} x1="32" y1="10" x2="32" y2={a % 90 === 0 ? 15 : 13} stroke="#4a330c" strokeWidth={a % 90 === 0 ? 2 : 1.2} transform={`rotate(${a} 32 32)`} />
      ))}
      <circle cx="32" cy="32" r="9" fill="#2a1d08" fillOpacity="0.25" stroke="#4a330c" strokeWidth="1.2" />
      <path d="M32 23v18M23 32h18" stroke="#4a330c" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="32" cy="32" r="3" fill="#f3d48a" />
    </svg>
  )
}

const RIVETS = ['left-3 top-3', 'right-3 top-3', 'left-3 bottom-3', 'right-3 bottom-3']

export default function MyVaultPage() {
  const { user, profile, canSaveToVault, loading: authLoading } = useAuth()
  const { isLight, toggle } = useReadingTheme()
  const [entries, setEntries] = useState(null)
  const [classTitles, setClassTitles] = useState({})
  const [contexts, setContexts] = useState({})
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user) return
    let active = true
    Promise.all([fetchMyVaultEntries(), fetchClasses().catch(() => [])])
      .then(([rows, classes]) => {
        if (!active) return
        setEntries(rows)
        setClassTitles(Object.fromEntries((classes || []).map((c) => [c.slug, c.title])))
        // Where each entry came from (module title, lesson section). Extra
        // context only: the vault still shows everything if this fails.
        fetchEntryContexts(rows)
          .then((found) => active && setContexts(found))
          .catch(() => {})
      })
      .catch(() => active && setError('Your Portfolio could not be loaded. Please try again in a moment.'))
    return () => {
      active = false
    }
  }, [user])

  const count = entries?.length ?? 0
  const badges = [...new Set((entries || []).filter((e) => e.tags?.includes('badge') && e.content?.badge).map((e) => e.content.badge))]

  // One drawer per course, the most recently used course first.
  const drawers = useMemo(() => {
    if (!entries) return []
    const map = new Map()
    for (const e of entries) {
      const key = e.class_slug || ''
      if (!map.has(key)) map.set(key, [])
      map.get(key).push(e)
    }
    return [...map.entries()].map(([slug, items]) => ({ slug, title: classTitles[slug] || slug || 'Saved work', items }))
  }, [entries, classTitles])

  const summary = useMemo(() => {
    if (!entries) return null
    const courses = drawers.filter((d) => d.slug).length
    return `${count} ${count === 1 ? 'entry' : 'entries'} across ${courses} ${courses === 1 ? 'course' : 'courses'}`
  }, [entries, drawers, count])

  async function handleDelete(id) {
    try {
      await deleteVaultEntry(id)
      setEntries((prev) => prev.filter((e) => e.id !== id))
    } catch {
      setError('That entry could not be deleted. Please try again.')
    }
  }

  function handleSaved(row) {
    setEntries((prev) => prev.map((e) => (e.id === row.id ? row : e)))
  }

  // Hero's bronze vault wall, tinted per light so the notes stay readable.
  const wall = {
    backgroundImage: isLight ? `linear-gradient(rgba(247,243,234,0.72), rgba(239,232,216,0.82)), url(${VAULT_WALL})` : `linear-gradient(rgba(9,9,13,0.66), rgba(9,9,13,0.8)), url(${VAULT_WALL})`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    borderColor: isLight ? 'rgba(138,100,32,0.5)' : 'rgba(201,162,75,0.4)',
  }

  let inner
  if (authLoading) {
    inner = <p className="py-24 text-center text-sm text-[var(--color-titanium)]">Loading...</p>
  } else if (!user) {
    inner = (
      <div className="mx-auto max-w-lg py-16 text-center">
        <VaultDial className="mx-auto h-20 w-20" />
        <h1 className="mt-6 text-3xl text-[var(--color-paper)]" style={{ fontFamily: 'var(--font-impact)' }}>
          My Portfolio
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[var(--color-titanium)]">Your Portfolio keeps every reflection and activity you complete at SoveU. Log in to see yours.</p>
        <div className="mt-8 flex justify-center gap-3">
          <Link to="/login" className="rounded-sm bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]">
            Log in
          </Link>
          <Link to="/paths" className="rounded-sm border border-[var(--color-titanium)]/30 px-5 py-3 text-sm text-[var(--color-titanium)] hover:border-[var(--color-gold)]/50">
            Compare paths
          </Link>
        </div>
      </div>
    )
  } else {
    inner = (
      <>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <VaultDial />
            <h1 className="text-3xl text-[var(--color-paper)] md:text-4xl" style={{ fontFamily: 'var(--font-impact)' }}>
              My Portfolio
            </h1>
          </div>
          <ReadingThemeToggle isLight={isLight} onToggle={toggle} />
        </div>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--color-titanium)]">
          Your account owns this archive. SoveU does not track you or sell your work. Export or delete any entry, anytime.
        </p>

        {/* Origins (free) accounts can't add entries (2026-12-02). Shown only
            once the profile has loaded, so a paid scholar never sees it flash. */}
        {profile && !canSaveToVault && (
          <p className="mt-4 max-w-2xl rounded-sm border border-[var(--color-gold)]/30 p-4 text-sm leading-relaxed text-[var(--color-titanium)]">
            Your Origins path does not include a Portfolio, so new work is not saved here. Anything you saved before stays until you delete it. Saving to a Portfolio comes with The Rooted Collective
            and The Vanguard paths.{' '}
            <Link to="/paths" className="text-[var(--color-gold)] hover:underline">
              Compare paths
            </Link>
          </p>
        )}

        {/* Badges earned in classes (2026-12-11, first: Collision Thinker in
            Chemistry Module 8). One medal per badge, even if pinned twice. */}
        {badges.length > 0 && (
          <section className="mt-8" aria-label="Badges">
            <h2 className="text-xs uppercase tracking-wide text-[var(--color-titanium)]">Badges</h2>
            <ul className="mt-3 flex flex-wrap gap-4">
              {badges.map((b) => (
                <li key={b} className="flex w-28 flex-col items-center text-center">
                  <BadgeMedal name={b} className="h-20 w-20 drop-shadow-[0_0_14px_rgba(232,200,121,0.45)]" />
                  <span className="mt-2 text-sm font-semibold text-[var(--color-gold)]">{b}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* The vault itself */}
        <section className="relative mt-8 rounded-[10px] border-2 px-4 pb-8 pt-5 shadow-[inset_0_2px_24px_rgba(0,0,0,0.35)] md:px-8" style={wall}>
          {RIVETS.map((pos) => (
            <span key={pos} aria-hidden="true" className={`absolute ${pos} h-2.5 w-2.5 rounded-full`} style={{ background: 'radial-gradient(circle at 35% 30%, #f3d48a, #8a6420 70%)' }} />
          ))}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-gold)]/25 px-3 pb-4">
            <p className="text-xs uppercase tracking-wide text-[var(--color-titanium)]">{summary ?? 'Loading your entries...'}</p>
            {count > 0 && (
              <button
                type="button"
                onClick={() => downloadJson(entries)}
                className="rounded-sm border border-[var(--color-gold)]/50 px-4 py-2 text-xs text-[var(--color-gold)] hover:border-[var(--color-gold)]"
              >
                Export my Portfolio
              </button>
            )}
          </div>

          {error && <p className="mt-6 text-sm text-red-400">{error}</p>}

          {entries && count === 0 && canSaveToVault && (
            <div className="mt-10 text-center">
              <p className="text-sm text-[var(--color-titanium)]">Nothing here yet. Reflections and activities you complete in Classrooms will be kept here.</p>
              <Link to="/classroom" className="mt-4 inline-block text-sm text-[var(--color-gold)] hover:underline">
                Go to Classrooms
              </Link>
            </div>
          )}

          {drawers.map((drawer) => (
            <div key={drawer.slug} className="mt-8">
              {/* Brass label plate on the drawer front */}
              <h2
                className="inline-block rounded-[3px] border border-[#5a3f10]/70 px-4 py-1.5 font-display text-sm text-[#2a1d08] shadow-[0_3px_8px_rgba(0,0,0,0.45)] md:text-base"
                style={{ background: 'linear-gradient(180deg, #f0cf83, #c39340 60%, #a77a2c)' }}
              >
                {drawer.title}
              </h2>
              <div className="mt-5 grid gap-8 md:grid-cols-2">
                {drawer.items.map((entry, i) => (
                  <VaultNoteCard
                    key={entry.id}
                    entry={entry}
                    where={Number.isInteger(entry.module_order) ? moduleLabel(entry.module_order) : null}
                    context={contexts[entry.id]}
                    canEdit={canSaveToVault}
                    onSaved={handleSaved}
                    onDelete={handleDelete}
                    tilt={i % 3 === 0 ? -0.6 : i % 3 === 1 ? 0.5 : 0}
                  />
                ))}
              </div>
            </div>
          ))}
        </section>
      </>
    )
  }

  return (
    <div className={isLight ? 'reading-light' : ''}>
      <div className="min-h-screen bg-[var(--color-onyx)]">
        <div className="mx-auto max-w-5xl px-5 pb-24 pt-24 md:pt-28">{inner}</div>
      </div>
    </div>
  )
}
