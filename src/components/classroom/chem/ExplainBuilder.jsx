import { useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { setProgress } from '../../../lib/moduleProgress'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Explanation builder (2026-12-11), Chemistry Module 8, base44 Screens 6
 * and 7. The scholar writes why a reaction became faster using at least two
 * of the ideas (energy, collisions, barriers, catalyst). The check lights up
 * each idea it finds; two or more in a real sentence earns "Strong
 * explanation!" and sets the `explained` flag toward the badge. Text only:
 * no audio until parental consent is approved.
 *
 * { type: 'explainbuilder', title, promptId, progressKey, prompt, ideas: [{ name, words: [] }],
 *   hint, labels: { showHint, placeholder, submit, strong, retry, tooShort, found, save, saved, error } }
 */
const MIN_WORDS = 8

export default function ExplainBuilder({ block, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const ideas = block.ideas || []
  const [text, setText] = useState('')
  const [hint, setHint] = useState(false)
  const [result, setResult] = useState(null) // { found: [], strong }
  const [status, setStatus] = useState(null)

  const check = () => {
    const t = text.toLowerCase()
    const found = ideas.filter((i) => i.words.some((w) => new RegExp(`\\b${w}`, 'i').test(t))).map((i) => i.name)
    const words = text.trim().split(/\s+/).filter(Boolean).length
    const strong = found.length >= 2 && words >= MIN_WORDS
    setResult({ found, strong, short: words < MIN_WORDS })
    setStatus(null)
    if (strong && block.progressKey) setProgress(block.progressKey, 'explained')
  }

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
        tags: ['explanation'],
        content: { prompt: block.prompt, response: text.trim() },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <p className="mt-2 whitespace-pre-line font-display text-2xl text-[var(--color-paper)]">{block.prompt}</p>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label={L.found}>
        {ideas.map((i) => {
          const on = result?.found.includes(i.name)
          return (
            <li
              key={i.name}
              className={`rounded-full border px-3 py-1 text-sm font-semibold transition-colors ${on ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)] shadow-[0_0_14px_rgba(232,200,121,0.45)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]/80'}`}
            >
              {i.name}
            </li>
          )
        })}
      </ul>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setResult(null)
        }}
        rows={5}
        placeholder={L.placeholder}
        aria-label={block.prompt}
        className="mt-4 w-full rounded-sm border border-[var(--color-gold)]/40 bg-[#f5e6d3] p-3 text-base text-[#2a1c0d] placeholder:text-[#6b4a22]/70"
      />
      <div className="mt-2">
        {hint ? (
          <p className="rounded-sm border-l-4 border-[var(--color-gold)] bg-[#0e0c2a]/70 px-3 py-2 text-sm italic leading-relaxed text-[var(--color-paper)]/90">{block.hint}</p>
        ) : (
          <button type="button" onClick={() => setHint(true)} className="text-sm text-[var(--color-gold)] underline underline-offset-4">
            {L.showHint}
          </button>
        )}
      </div>
      <button
        type="button"
        disabled={!text.trim()}
        onClick={check}
        className="mt-4 rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40"
      >
        {L.submit}
      </button>
      <div aria-live="polite">
        {result && (
          <div className={`mt-4 rounded-sm border p-4 ${result.strong ? 'border-[var(--color-gold)]/60 bg-[#0e0c2a]/80' : 'border-[var(--color-gold)]/25'}`}>
            <p className="whitespace-pre-line font-display text-2xl text-[var(--color-gold)]">{result.strong ? L.strong : result.short && result.found.length >= 2 ? L.tooShort : L.retry}</p>
            {result.strong && (
              <>
                <button
                  type="button"
                  onClick={save}
                  disabled={status === 'saving' || status === 'saved'}
                  className="mt-4 rounded-sm border border-[var(--color-gold)]/60 px-4 py-2 text-base font-semibold text-[var(--color-paper)] disabled:opacity-40"
                >
                  {status === 'saved' ? L.saved : L.save}
                </button>
                {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
                {status === 'error' && <p className="mt-2 text-sm text-[#e0553d]">{L.error}</p>}
                {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your explanation" className="mt-2 text-sm text-[var(--color-titanium)]" />}
              </>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
