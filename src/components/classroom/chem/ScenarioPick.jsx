import { useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Scenario pick (2026-12-11), Chemistry Module 7, base44 Screen 7 ("Apply
 * the words"). Read a scenario, choose every idea that explains it, then
 * check: each option says why it does or doesn't belong. Saves to the
 * Portfolio.
 *
 * { type: 'scenariopick', title, promptId, scenario, prompt, options: [{ label, correct, why }],
 *   labels: { check, allRight, missed, save, saved, error } }
 */
export default function ScenarioPick({ block, Inline, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const opts = block.options || []
  const [picked, setPicked] = useState([])
  const [checked, setChecked] = useState(false)
  const [status, setStatus] = useState(null)
  const right = opts.every((o) => picked.includes(o.label) === !!o.correct)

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
        tags: ['scenario'],
        content: { prompt: `${block.scenario} ${block.prompt}`, response: picked.join(', ') },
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
      <p className="mt-2 whitespace-pre-line rounded-sm border-l-4 border-[var(--color-gold)] bg-[#0e0c2a]/70 px-4 py-3 text-lg leading-relaxed text-[var(--color-paper)]">{block.scenario}</p>
      <p className="mt-3 font-display text-2xl text-[var(--color-paper)]">{block.prompt}</p>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {opts.map((o) => {
          const on = picked.includes(o.label)
          return (
            <button
              key={o.label}
              type="button"
              aria-pressed={on}
              onClick={() => {
                setChecked(false)
                setStatus(null)
                setPicked((p) => (on ? p.filter((x) => x !== o.label) : [...p, o.label]))
              }}
              className={`rounded-sm border px-3 py-3 text-base font-semibold ${on ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
            >
              {o.label}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        disabled={!picked.length}
        onClick={() => setChecked(true)}
        className="mt-4 rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40"
      >
        {L.check}
      </button>
      {checked && (
        <div className="mt-4" aria-live="polite">
          <p className="font-display text-xl text-[var(--color-gold)]">{right ? L.allRight : L.missed}</p>
          <ul className="mt-2 space-y-2">
            {opts.map((o) => (
              <li key={o.label} className="text-base leading-relaxed text-[var(--color-paper)]/90">
                <span className="font-semibold text-[var(--color-gold)]">{o.label}:</span> <Inline text={o.why} />
              </li>
            ))}
          </ul>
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
          {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your answer" className="mt-2 text-sm text-[var(--color-titanium)]" />}
        </div>
      )}
    </section>
  )
}
