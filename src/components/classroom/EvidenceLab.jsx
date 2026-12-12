import { useState } from 'react'

import { useAuth } from '../../lib/AuthContext'
import { saveVaultEntry } from '../../lib/vault'
import VaultNote from '../vault/VaultNote'
import SavedToPortfolio from '../vault/SavedToPortfolio'

/**
 * Evidence Lab (2026-12-08), Chemistry Module 1. One museum object per
 * screen, played step by step like the base44 version: look at the object,
 * read the clue, guess which chemical skill made it, then see what the
 * chemistry really was. The last screen lists the scholar's matches and
 * saves them to the Portfolio as one activity.
 *
 * Every word lives in the block:
 *   { type: 'evidencelab', title, intro, promptId,
 *     labels: { object, of, guess, right, notQuite, next, back, finish, again, done, save, saved, error },
 *     items: [{ id, name, image: { src, alt, credit: { text, url } }, clue,
 *               options: [..], answer, reveal, today }] }
 */
export default function EvidenceLab({ block, Inline, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const items = block.items || []
  const labels = block.labels || {}
  const [step, setStep] = useState(0) // 0..items.length (the last is the summary)
  const [picks, setPicks] = useState({})
  const [status, setStatus] = useState(null) // saving | saved | error | guest | free

  const item = items[step]
  const picked = item ? picks[item.id] : undefined
  const answered = picked !== undefined
  const matches = items.filter((it) => picks[it.id] === it.answer).length

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const lines = items.map((it) => `${it.name}: I guessed "${it.options[picks[it.id]] ?? 'no guess'}". It was ${it.options[it.answer]}.`)
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['evidence-lab'],
        content: { activity: block.title, prompt: `${block.title}: ${matches} of ${items.length} matched`, response: lines.join('\n') },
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

  return (
    <section aria-label={block.title} className="my-8 overflow-hidden rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70">
      <header className="border-b border-[var(--color-gold)]/20 px-5 py-4">
        <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>
        {block.intro && step === 0 && (
          <p className="mt-1 text-base text-[var(--color-titanium)]">
            <Inline text={block.intro} />
          </p>
        )}
        {/* one dot per object, filled once answered */}
        <div className="mt-3 flex gap-1.5" aria-hidden="true">
          {items.map((it, i) => (
            <span
              key={it.id}
              className={`h-1.5 flex-1 rounded-full ${i === step ? 'bg-[var(--color-gold)]' : picks[it.id] !== undefined ? 'bg-[var(--color-gold)]/55' : 'bg-[var(--color-titanium)]/25'}`}
            />
          ))}
        </div>
      </header>

      {item ? (
        <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
          <figure>
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-sm bg-[#0c0a1c]">
              {item.image?.src ? (
                <img src={item.image.src} alt={item.image.alt || ''} className="max-h-full max-w-full object-contain" loading="lazy" />
              ) : (
                <span className="px-6 text-center text-sm text-[var(--color-titanium)]">{item.image?.alt}</span>
              )}
            </div>
            {item.image?.credit && (
              <figcaption className="mt-2 text-xs text-[var(--color-titanium)]">
                {item.image.credit.url ? (
                  <a href={item.image.credit.url} target="_blank" rel="noreferrer" className="hover:text-[var(--color-gold)] hover:underline">
                    {item.image.credit.text}
                  </a>
                ) : (
                  item.image.credit.text
                )}
              </figcaption>
            )}
          </figure>

          <div className="flex flex-col gap-4">
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-gold)]">
              {labels.object} {step + 1} {labels.of} {items.length}
            </p>
            <h4 className="font-display text-2xl text-[var(--color-paper)]">{item.name}</h4>
            <p className="text-base leading-relaxed text-[var(--color-paper)]/90">
              <Inline text={item.clue} />
            </p>
            <fieldset>
              <legend className="mb-2 font-semibold text-[var(--color-paper)]">{labels.guess}</legend>
              <div className="flex flex-col gap-2">
                {item.options.map((opt, i) => {
                  const isPick = picked === i
                  const isAnswer = answered && i === item.answer
                  return (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={isPick}
                      disabled={answered}
                      onClick={() => setPicks((p) => ({ ...p, [item.id]: i }))}
                      className={`rounded-sm border px-3 py-2.5 text-left text-base transition-colors ${
                        isAnswer
                          ? 'border-emerald-500 bg-emerald-900/40 text-[var(--color-paper)]'
                          : isPick
                            ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-paper)]'
                            : 'border-[var(--color-titanium)]/25 text-[var(--color-paper)]/90 enabled:hover:border-[var(--color-gold)]/60'
                      }`}
                    >
                      {opt}
                    </button>
                  )
                })}
              </div>
            </fieldset>

            {answered && (
              <div role="status" className="rounded-sm border-l-2 border-[var(--color-gold)] bg-[var(--color-gold)]/5 px-4 py-3 text-base leading-relaxed text-[var(--color-paper)]/90">
                <p className="font-semibold text-[var(--color-gold)]">{picked === item.answer ? labels.right : labels.notQuite}</p>
                <p className="mt-1">
                  <Inline text={item.reveal} />
                </p>
                {item.today && (
                  <p className="mt-2 text-[var(--color-titanium)]">
                    <Inline text={item.today} />
                  </p>
                )}
              </div>
            )}

            <div className="mt-auto flex justify-between gap-3 pt-2">
              <button type="button" className={quiet} disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
                {labels.back}
              </button>
              <button type="button" className={primary} disabled={!answered} onClick={() => setStep((s) => s + 1)}>
                {step === items.length - 1 ? labels.finish : labels.next}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-5">
          <p className="font-display text-2xl text-[var(--color-paper)]">
            {labels.done} {matches} {labels.of} {items.length}
          </p>
          <ul className="mt-4 space-y-2">
            {items.map((it) => (
              <li key={it.id} className="text-base text-[var(--color-paper)]/90">
                <span className={picks[it.id] === it.answer ? 'text-emerald-400' : 'text-[var(--color-gold)]'}>{picks[it.id] === it.answer ? '✓' : '•'}</span> <strong>{it.name}:</strong>{' '}
                {it.options[it.answer]}
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="button" className={quiet} onClick={() => (setStep(0), setPicks({}), setStatus(null))}>
              {labels.again}
            </button>
            <button type="button" className={primary} disabled={status === 'saving' || status === 'saved'} onClick={save}>
              {status === 'saved' ? labels.saved : labels.save}
            </button>
            {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
            {status === 'error' && <span className="text-sm text-[var(--color-titanium)]">{labels.error}</span>}
            {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your matches" className="text-sm text-[var(--color-titanium)]" />}
          </div>
        </div>
      )}
    </section>
  )
}
