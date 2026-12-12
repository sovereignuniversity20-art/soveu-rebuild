import { useState } from 'react'

import { useAuth } from '../../lib/AuthContext'
import { saveVaultEntry } from '../../lib/vault'
import VaultNote from '../vault/VaultNote'
import SavedToPortfolio from '../vault/SavedToPortfolio'

/**
 * Sort the Change (2026-12-09), Chemistry Module 2. One scenario per
 * screen: the scholar taps Physical or Chemical, then sees why, with the
 * evidence to look for. The last screen lists every scenario with its
 * answer and saves the sort to the Portfolio as one activity.
 *
 * Every word lives in the block:
 *   { type: 'changesort', title, intro, promptId,
 *     labels: { physical, chemical, right, notQuite, next, back, finish, done, of, again, save, saved, error },
 *     items: [{ id, icon, scenario, answer: 'physical'|'chemical', why }] }
 */
export default function ChangeSort({ block, Inline, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const items = block.items || []
  const L = block.labels || {}
  const [step, setStep] = useState(0)
  const [picks, setPicks] = useState({})
  const [status, setStatus] = useState(null)

  const item = items[step]
  const picked = item ? picks[item.id] : undefined
  const right = items.filter((it) => picks[it.id] === it.answer).length

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const lines = items.map((it) => `${it.scenario}: I sorted it as ${L[picks[it.id]] || 'no answer'}. It is a ${L[it.answer]} change.`)
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['change-sort'],
        content: { activity: block.title, prompt: `${block.title}: ${right} of ${items.length} sorted correctly`, response: lines.join('\n') },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  const btn = 'rounded-sm px-4 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40'
  const primary = `${btn} bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]`
  const quiet = `${btn} border border-[var(--color-gold)]/40 text-[var(--color-paper)] hover:bg-[var(--color-gold)]/10`
  const choice = (kind) => {
    const isPick = picked === kind
    const isAnswer = picked !== undefined && item.answer === kind
    return `flex-1 rounded-sm border px-4 py-3 text-base font-semibold transition-colors ${
      isAnswer
        ? 'border-emerald-500 bg-emerald-900/40 text-[var(--color-paper)]'
        : isPick
          ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-paper)]'
          : 'border-[var(--color-titanium)]/30 text-[var(--color-paper)] enabled:hover:border-[var(--color-gold)]/60'
    }`
  }

  return (
    <section aria-label={block.title} className="my-8 overflow-hidden rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70">
      <header className="border-b border-[var(--color-gold)]/20 px-5 py-4">
        <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>
        {block.intro && step === 0 && (
          <p className="mt-1 text-base text-[var(--color-titanium)]">
            <Inline text={block.intro} />
          </p>
        )}
        <div className="mt-3 flex gap-1" aria-hidden="true">
          {items.map((it, i) => (
            <span key={it.id} className={`h-1.5 flex-1 rounded-full ${i === step ? 'bg-[var(--color-gold)]' : picks[it.id] ? 'bg-[var(--color-gold)]/55' : 'bg-[var(--color-titanium)]/25'}`} />
          ))}
        </div>
      </header>

      {item ? (
        <div className="p-5">
          <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-gold)]">
            {step + 1} {L.of} {items.length}
          </p>
          <p className="mt-3 flex items-center gap-4 font-display text-2xl text-[var(--color-paper)]">
            {item.icon && (
              <span aria-hidden="true" className="text-4xl">
                {item.icon}
              </span>
            )}
            <span>{item.scenario}</span>
          </p>
          <div className="mt-5 flex gap-3">
            {['physical', 'chemical'].map((kind) => (
              <button key={kind} type="button" aria-pressed={picked === kind} disabled={picked !== undefined} onClick={() => setPicks((p) => ({ ...p, [item.id]: kind }))} className={choice(kind)}>
                {L[kind]}
              </button>
            ))}
          </div>
          {picked !== undefined && (
            <div role="status" className="mt-4 rounded-sm border-l-2 border-[var(--color-gold)] bg-[var(--color-gold)]/5 px-4 py-3 text-base leading-relaxed text-[var(--color-paper)]/90">
              <p className="font-semibold text-[var(--color-gold)]">{picked === item.answer ? L.right : L.notQuite}</p>
              <p className="mt-1">
                <Inline text={item.why} />
              </p>
            </div>
          )}
          <div className="mt-5 flex justify-between gap-3">
            <button type="button" className={quiet} disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
              {L.back}
            </button>
            <button type="button" className={primary} disabled={picked === undefined} onClick={() => setStep((s) => s + 1)}>
              {step === items.length - 1 ? L.finish : L.next}
            </button>
          </div>
        </div>
      ) : (
        <div className="p-5">
          <p className="font-display text-2xl text-[var(--color-paper)]">
            {L.done} {right} {L.of} {items.length}
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {['physical', 'chemical'].map((kind) => (
              <div key={kind} className="rounded-sm border border-[var(--color-gold)]/25 p-3">
                <p className="font-semibold text-[var(--color-gold)]">{L[kind]}</p>
                <ul className="mt-2 space-y-1 text-base text-[var(--color-paper)]/90">
                  {items
                    .filter((it) => it.answer === kind)
                    .map((it) => (
                      <li key={it.id}>
                        <span className={picks[it.id] === it.answer ? 'text-emerald-400' : 'text-[var(--color-gold)]'}>{picks[it.id] === it.answer ? '✓' : '•'}</span> {it.scenario}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className={quiet} onClick={() => (setStep(0), setPicks({}), setStatus(null))}>
              {L.again}
            </button>
            <button type="button" className={primary} disabled={status === 'saving' || status === 'saved'} onClick={save}>
              {status === 'saved' ? L.saved : L.save}
            </button>
            {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
            {status === 'error' && <span className="text-sm text-[var(--color-titanium)]">{L.error}</span>}
            {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your sort" className="text-sm text-[var(--color-titanium)]" />}
          </div>
        </div>
      )}
    </section>
  )
}
