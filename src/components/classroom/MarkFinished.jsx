import { useEffect, useState } from 'react'

import { useAuth } from '../../lib/AuthContext'
import { fetchMyVaultEntries, saveVaultEntry } from '../../lib/vault'
import VaultNote from '../vault/VaultNote'

/**
 * "Mark as finished" (Hero, 2026-12-08), at the end of each Almanac module.
 * Those modules are custom apps without a quick check or exit ticket, so
 * scholars say when they're done. It saves one small Portfolio entry
 * (entry_type 'activity', prompt_id 'module-finished'), which the
 * classroom's progress slate and the book's ribbon read (lib/progress.js).
 * Guests and Origins scholars see the usual note about saving instead.
 */
export const FINISHED_PROMPT_ID = 'module-finished'

export default function MarkFinished({ classSlug, moduleOrder, componentKey }) {
  const { user, canSaveToVault } = useAuth()
  const [state, setState] = useState('idle') // idle | saving | done | error

  useEffect(() => {
    let active = true
    setState('idle')
    if (!user || !canSaveToVault) return
    fetchMyVaultEntries({ limit: 500 })
      .then((rows) => {
        if (!active) return
        const done = (rows || []).some((e) => e.class_slug === classSlug && Number(e.module_order) === moduleOrder && e.prompt_id === FINISHED_PROMPT_ID)
        if (done) setState('done')
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [user, canSaveToVault, classSlug, moduleOrder])

  const mark = async () => {
    setState('saving')
    const { ok } = await saveVaultEntry({ entry_type: 'activity', prompt_id: FINISHED_PROMPT_ID, source_app: 'soveu-classroom', content: { finished: true } }, { classSlug, moduleOrder, componentKey })
    setState(ok ? 'done' : 'error')
  }

  return (
    <div className="mt-8 flex flex-col items-center gap-2 text-center">
      {state === 'done' ? (
        <p className="rounded-sm border border-[var(--color-gold)]/50 px-5 py-2.5 text-sm uppercase tracking-[0.16em] text-[var(--color-gold)]" role="status">
          ✓ Finished
        </p>
      ) : (
        <button
          type="button"
          onClick={mark}
          disabled={!user || !canSaveToVault || state === 'saving'}
          className="rounded-sm bg-[var(--color-gold)] px-6 py-2.5 text-sm font-semibold text-[var(--color-ink-on-gold)] disabled:cursor-not-allowed disabled:opacity-50"
        >
          Mark as finished
        </button>
      )}
      {state === 'error' && <p className="text-xs text-[var(--color-titanium)]">That entry could not be saved.</p>}
      {!user && <VaultNote kind="guest" what="your progress" />}
      {user && !canSaveToVault && <VaultNote kind="free" what="your progress" />}
    </div>
  )
}
