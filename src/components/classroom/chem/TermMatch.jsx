import { useMemo, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Term match (2026-12-11), Chemistry Module 7, base44 Screen 6: "Match each
 * term to its meaning." Tap a term, then tap its meaning (keyboard works the
 * same way). Right pairs lock in gold; a wrong pair shakes loose. Feedback
 * when all are matched: "Strong science language builds strong
 * understanding." Saves to the Portfolio.
 *
 * { type: 'termmatch', title, promptId, pairs: [{ term, meaning }], labels: { hint, feedback, wrong, save, saved, error } }
 */
export default function TermMatch({ block, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const pairs = block.pairs || []
  // meanings in a fixed shuffled order (not the term order)
  const meanings = useMemo(() => pairs.map((p, i) => ({ ...p, i })).sort((a, b) => ((a.i * 7 + 3) % pairs.length) - ((b.i * 7 + 3) % pairs.length)), [pairs])
  const [term, setTerm] = useState(null)
  const [done, setDone] = useState([])
  const [miss, setMiss] = useState(null)
  const [tries, setTries] = useState(0)
  const [status, setStatus] = useState(null)
  const all = done.length === pairs.length

  const pick = (i) => {
    if (term == null || done.includes(i)) return
    setTries((t) => t + 1)
    if (term === i) {
      setDone((d) => [...d, i])
      setTerm(null)
    } else {
      setMiss(i)
      setTimeout(() => setMiss(null), 600)
    }
  }

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['term-match'],
        content: { activity: block.title, prompt: block.title, response: `${pairs.length} of ${pairs.length} matched in ${tries} tries\n` + pairs.map((p) => `${p.term}: ${p.meaning}`).join('\n') },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  const chip = 'w-full rounded-sm border px-3 py-3 text-left text-base transition-colors'
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <p className="mt-1 text-base text-[var(--color-paper)]/90">{L.hint}</p>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <ul className="grid gap-2">
          {pairs.map((p, i) => (
            <li key={p.term}>
              <button
                type="button"
                disabled={done.includes(i)}
                aria-pressed={term === i}
                onClick={() => setTerm(term === i ? null : i)}
                className={`${chip} font-semibold ${
                  done.includes(i)
                    ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-gold)] shadow-[0_0_14px_rgba(232,200,121,0.3)]'
                    : term === i
                      ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]'
                      : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'
                }`}
              >
                {p.term}
              </button>
            </li>
          ))}
        </ul>
        <ul className="grid gap-2">
          {meanings.map((m) => (
            <li key={m.i}>
              <button
                type="button"
                disabled={done.includes(m.i)}
                onClick={() => pick(m.i)}
                className={`${chip} ${
                  done.includes(m.i)
                    ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-paper)]'
                    : miss === m.i
                      ? 'border-[#c4402b] bg-[#c4402b]/15 text-[var(--color-paper)]'
                      : 'border-dashed border-[var(--color-gold)]/40 text-[var(--color-paper)]/90'
                }`}
              >
                {done.includes(m.i) && <span className="mr-2 font-semibold text-[var(--color-gold)]">{m.term}:</span>}
                {m.meaning}
              </button>
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-3 min-h-[1.5rem] text-sm text-[#e0553d]" aria-live="polite">
        {miss != null && L.wrong}
      </p>
      {all && (
        <div className="mt-2 rounded-sm border border-[var(--color-gold)]/50 bg-[#0e0c2a]/80 p-4">
          <p className="whitespace-pre-line font-display text-2xl text-[var(--color-gold)]">{L.feedback}</p>
          <button
            type="button"
            onClick={save}
            disabled={status === 'saving' || status === 'saved'}
            className="mt-4 rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40"
          >
            {status === 'saved' ? L.saved : L.save}
          </button>
          {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
          {status === 'error' && <p className="mt-2 text-sm text-[#e0553d]">{L.error}</p>}
          {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your matches" className="mt-2 text-sm text-[var(--color-titanium)]" />}
        </div>
      )}
    </section>
  )
}
