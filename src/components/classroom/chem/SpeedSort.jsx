import { useEffect, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Speed Sort (2026-12-09), Chemistry Module 4, the native version of the
 * base44 "Speed, Power & Mystery" screens. Four short clips, one at a time:
 * the scholar taps to play (the YouTube frame only loads after the tap, from
 * youtube-nocookie.com) and sorts the change as fast, slow or doesn't happen.
 * Then a pattern pause, the pivot line (its button waits two seconds), and a
 * poll. The sort and the poll save to the Portfolio as one activity.
 *
 * { type: 'speedsort', title, hint, promptId,
 *   options: ['Fast', 'Slow', "Doesn't happen"],
 *   scenes: [{ id, label, prompt, youtube: { id, start, end }, alt, credit }],
 *   pattern: { title, text, button }, pivot: { lead, punch, button },
 *   poll: { prompt, options: [], after, bridge },
 *   labels: { scene, of, play, playNote, noRight, yourSort, again, save, saved, error } }
 */
// Full clips (Hero, 2026-12-12: only snippets were playing). start and end
// are still honored if a block sets them, but Module 4 no longer does.
function clipUrl(y) {
  const p = new URLSearchParams({ autoplay: '1', mute: '1', playsinline: '1', rel: '0', modestbranding: '1' })
  if (y.start != null) p.set('start', String(y.start))
  if (y.end != null) p.set('end', String(y.end))
  return `https://www.youtube-nocookie.com/embed/${y.id}?${p.toString()}`
}

function Clip({ scene, L }) {
  const [on, setOn] = useState(false)
  if (on && scene.youtube) {
    return (
      <div className="aspect-video w-full overflow-hidden rounded-sm bg-black">
        <iframe
          className="h-full w-full"
          src={clipUrl(scene.youtube)}
          title={scene.label}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    )
  }
  return (
    <button
      type="button"
      onClick={() => setOn(true)}
      className="group flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-sm border border-[var(--color-gold)]/30 bg-[radial-gradient(circle_at_50%_40%,#2a2466,#0c0a1c_70%)]"
    >
      <span
        className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--color-gold)] text-[var(--color-gold)] transition-transform group-active:scale-95"
        aria-hidden="true"
      >
        <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
          <path d="M7 5l12 7-12 7z" />
        </svg>
      </span>
      <span className="font-display text-xl text-[var(--color-paper)]">{L.play}</span>
      {L.playNote && <span className="px-4 text-center text-xs text-[var(--color-titanium)]">{L.playNote}</span>}
    </button>
  )
}

export default function SpeedSort({ block, Inline, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const scenes = block.scenes || []
  const options = block.options || []
  const [step, setStep] = useState(0) // 0..n-1 scenes, n pattern, n+1 pivot, n+2 poll
  const [picks, setPicks] = useState({})
  const [poll, setPoll] = useState(null)
  const [ready, setReady] = useState(false)
  const [status, setStatus] = useState(null)
  const n = scenes.length

  useEffect(() => {
    if (step !== n + 1) return
    setReady(false)
    const t = setTimeout(() => setReady(true), 2000)
    return () => clearTimeout(t)
  }, [step, n])

  // Choosing no longer jumps ahead (Hero, 2026-12-12: the clips were one
  // and done). Scholars move on with Next and can go Back to rewatch.
  const pick = (scene, o) => {
    setPicks((p) => ({ ...p, [scene.id]: o }))
  }
  const restart = () => {
    setPicks({})
    setPoll(null)
    setStatus(null)
    setStep(0)
  }

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const lines = scenes.map((s) => `${s.label}: ${picks[s.id] || '(skipped)'}`)
    if (poll) lines.push(`${block.poll.prompt} ${poll}`)
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['speed-sort'],
        content: { activity: block.title, prompt: block.title, response: lines.join('\n') },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  const scene = scenes[step]
  const btn = 'rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)]'

  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.hint && step === 0 && <p className="mt-1 text-base text-[var(--color-titanium)]">{block.hint}</p>}

      <div className="mt-4" aria-live="polite">
        {scene && (
          <div key={scene.id}>
            <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-gold)]">
              {L.scene} {step + 1} {L.of} {n}: {scene.label}
            </p>
            <div className="mt-3">
              <Clip scene={scene} L={L} />
            </div>
            {scene.credit && <p className="mt-1 text-xs text-[var(--color-titanium)]/80">{scene.credit}</p>}
            <p className="mt-4 font-display text-xl text-[var(--color-paper)]">{scene.prompt}</p>
            <div className="mt-3 grid grid-cols-3 gap-2">
              {options.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => pick(scene, o)}
                  aria-pressed={picks[scene.id] === o}
                  className={`rounded-sm border px-2 py-3 text-sm font-semibold uppercase tracking-wide transition-colors ${
                    picks[scene.id] === o ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
            <p className="mt-2 text-sm text-[var(--color-titanium)]">{L.noRight}</p>
            <div className="mt-4 flex items-center justify-between gap-3">
              {step > 0 ? (
                <button type="button" onClick={() => setStep(step - 1)} className="text-sm text-[var(--color-titanium)] underline underline-offset-4">
                  {L.back || 'Back'}
                </button>
              ) : (
                <span />
              )}
              <button type="button" disabled={!picks[scene.id]} onClick={() => setStep(step + 1)} className={`${btn} disabled:opacity-40`}>
                {step === n - 1 ? L.seeSort || 'See my sort' : L.next || 'Next clip'}
              </button>
            </div>
          </div>
        )}

        {step === n && (
          <div>
            <p className="font-display text-2xl text-[var(--color-gold)]">{block.pattern.title}</p>
            <ul className="mt-3 space-y-1.5">
              {scenes.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 border-b border-[var(--color-titanium)]/15 pb-1.5 text-base text-[var(--color-paper)]">
                  <span className="min-w-0 flex-1">{s.label}</span>
                  <span className="font-semibold text-[var(--color-gold)]">{picks[s.id]}</span>
                  <button type="button" onClick={() => setStep(scenes.indexOf(s))} className="shrink-0 text-xs text-[var(--color-titanium)] underline underline-offset-4">
                    {L.watchAgain || 'Watch again'}
                  </button>
                </li>
              ))}
            </ul>
            <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-[var(--color-paper)]/90">
              <Inline text={block.pattern.text} />
            </p>
            <button type="button" onClick={() => setStep(n + 1)} className={`mt-4 ${btn}`}>
              {block.pattern.button}
            </button>
          </div>
        )}

        {step === n + 1 && (
          <div className="flex min-h-[16rem] flex-col items-center justify-center text-center">
            <p className="font-display text-3xl text-[var(--color-paper)]">{block.pivot.lead}</p>
            <p className="mt-3 font-display text-5xl text-[var(--color-gold)]">{block.pivot.punch}</p>
            <button
              type="button"
              onClick={() => setStep(n + 2)}
              className={`mt-8 ${btn} transition-opacity duration-700 ${ready ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
              tabIndex={ready ? 0 : -1}
            >
              {block.pivot.button}
            </button>
          </div>
        )}

        {step === n + 2 && (
          <div>
            <p className="font-display text-2xl text-[var(--color-paper)]">{block.poll.prompt}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {block.poll.options.map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => setPoll(o)}
                  aria-pressed={poll === o}
                  className={`rounded-sm border px-3 py-3 text-base font-semibold ${poll === o ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]' : 'border-[var(--color-gold)]/40 text-[var(--color-paper)]'}`}
                >
                  {o}
                </button>
              ))}
            </div>
            {poll && (
              <div className="mt-4 text-lg leading-relaxed text-[var(--color-paper)]/90">
                <p>
                  <Inline text={block.poll.after} />
                </p>
                {block.poll.bridge && (
                  <p className="mt-3 rounded-sm border-l-2 border-[var(--color-gold)] pl-3 text-base">
                    <Inline text={block.poll.bridge} />
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={save}
                    disabled={status === 'saving' || status === 'saved'}
                    className="rounded-sm border border-[var(--color-gold)]/60 px-4 py-2 text-sm font-semibold text-[var(--color-paper)]"
                  >
                    {status === 'saved' ? L.saved : L.save}
                  </button>
                  {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
                  <button type="button" onClick={restart} className="text-sm text-[var(--color-titanium)] underline underline-offset-4">
                    {L.again}
                  </button>
                  {status === 'error' && <span className="text-sm text-[var(--color-titanium)]">{L.error}</span>}
                  {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your answers" className="text-sm text-[var(--color-titanium)]" />}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
