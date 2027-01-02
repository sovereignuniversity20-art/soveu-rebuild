import { useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Choice poll (2026-12-10), Chemistry Module 5: pick one option, see a
 * response, optionally write why, and save to the Portfolio. Used for the
 * reactants/products question and "What actually made the biggest
 * difference?". Text only: no audio until parental consent is approved.
 *
 * { type: 'choicepoll', title, prompt, promptId, options: [], responses: { [option]: text }, after,
 *   writePrompt, placeholder, labels: { save, saved, error } }
 */
export default function ChoicePoll({ block, Inline, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const [pick, setPick] = useState(null)
  const [why, setWhy] = useState('')
  const [status, setStatus] = useState(null)

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'reflection',
        prompt_id: block.promptId,
        tags: ['poll'],
        content: { prompt: block.prompt, response: why.trim() ? `${pick}. ${why.trim()}` : pick },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  return (
    <section aria-label={block.title || block.prompt} className={block.mag ? 'my-10' : 'my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5'}>
      {block.title && (
        <h3 className={block.mag ? 'text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--color-gold)]' : 'font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]'}>
          {block.title}
        </h3>
      )}
      <p
        className={
          block.mag
            ? 'mt-3 font-[family-name:var(--font-impact)] text-[clamp(2rem,9vw,3.4rem)] uppercase leading-[0.95] text-[var(--color-paper)]'
            : 'mt-1 font-display text-2xl text-[var(--color-paper)]'
        }
      >
        {block.prompt}
      </p>
      <div className={block.mag ? 'mt-5 grid' : 'mt-3 grid grid-cols-2 gap-2'}>
        {(block.options || []).map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={pick === o}
            onClick={() => {
              setPick(o)
              setStatus(null)
            }}
            className={
              block.mag
                ? `border-t px-1 py-4 text-left text-xl transition-all ${pick === o ? 'border-l-[3px] border-[var(--color-gold)] pl-3 text-[var(--color-gold)]' : pick ? 'border-[var(--color-paper)]/15 text-[var(--color-paper)]/40' : 'border-[var(--color-paper)]/25 text-[var(--color-paper)] hover:pl-3 hover:text-[var(--color-gold)]'}`
                : `rounded-sm border px-3 py-3 text-base font-semibold ${pick === o ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`
            }
          >
            {o}
          </button>
        ))}
      </div>
      {pick && (
        <div className="mt-4 text-lg leading-relaxed text-[var(--color-paper)]/90" aria-live="polite">
          {block.responses?.[pick] && (
            <p>
              <Inline text={block.responses[pick]} />
            </p>
          )}
          {block.after && (
            <p className="mt-2">
              <Inline text={block.after} />
            </p>
          )}
          {block.writePrompt && (
            <label className="mt-3 block text-base">
              <span className="text-[var(--color-titanium)]">{block.writePrompt}</span>
              <textarea
                value={why}
                onChange={(e) => {
                  setWhy(e.target.value)
                  setStatus(null)
                }}
                rows={3}
                placeholder={block.placeholder}
                className="mt-1 w-full rounded-sm border border-[var(--color-gold)]/30 bg-[#0c0a1c] p-3 text-base text-[var(--color-paper)]"
              />
            </label>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={save}
              disabled={status === 'saving' || status === 'saved'}
              className="rounded-sm border border-[var(--color-gold)]/60 px-4 py-2 text-sm font-semibold text-[var(--color-paper)]"
            >
              {status === 'saved' ? L.saved : L.save}
            </button>
            {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
            {status === 'error' && <span className="text-sm text-[var(--color-titanium)]">{L.error}</span>}
            {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your answer" className="text-sm text-[var(--color-titanium)]" />}
          </div>
        </div>
      )}
    </section>
  )
}
