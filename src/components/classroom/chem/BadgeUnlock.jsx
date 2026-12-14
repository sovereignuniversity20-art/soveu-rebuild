import { useEffect, useRef, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { getProgress, onProgress } from '../../../lib/moduleProgress'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import { usePrefersReducedMotion } from '../MediaBlocks'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Badge unlock (2026-12-11), Chemistry Module 8, base44 Screen 8: "Gold
 * badge spins with glow effect." Locked until every step in `requires` is
 * done (for Collision Thinker: the collision sort all correct and a strong
 * explanation, per the spec's assessment rules). On unlock it spins once
 * (no flashing) and is pinned to the scholar's Portfolio as a badge entry.
 *
 * { type: 'badgeunlock', badge, progressKey, promptId, requires: [{ flag, label }],
 *   labels: { lockedTitle, lockedIntro, unlocked, message, pinned, error } }
 */
export function BadgeMedal({ name, className = 'h-28 w-28' }) {
  return (
    <svg viewBox="0 0 120 120" className={className} role="img" aria-label={name}>
      <defs>
        <radialGradient id="bm-gold" cx="40%" cy="35%" r="70%">
          <stop offset="0" stopColor="#fff1c2" />
          <stop offset="0.45" stopColor="#e8c879" />
          <stop offset="1" stopColor="#8a6420" />
        </radialGradient>
      </defs>
      <circle cx="60" cy="60" r="56" fill="url(#bm-gold)" stroke="#5c3f10" strokeWidth="2" />
      <circle cx="60" cy="60" r="44" fill="none" stroke="#5c3f10" strokeOpacity="0.5" strokeWidth="1.5" strokeDasharray="3 4" />
      {name === 'Systems Steward' ? (
        <>
          {/* a tree whose roots and branches meet in a circle (Roots and Resilience, Module 10) */}
          <circle cx="60" cy="60" r="30" fill="none" stroke="#1e1b4b" strokeWidth="3" strokeOpacity="0.5" />
          <path d="M60 84 V50 M60 62 Q48 56 42 44 M60 56 Q72 50 78 38 M60 84 Q50 92 40 94 M60 84 Q70 92 80 94 M60 84 V96" fill="none" stroke="#3d2914" strokeWidth="4" strokeLinecap="round" />
          <circle cx="42" cy="42" r="8" fill="#1e1b4b" />
          <circle cx="60" cy="34" r="9" fill="#1e1b4b" />
          <circle cx="78" cy="36" r="8" fill="#1e1b4b" />
        </>
      ) : name === 'Systems Translator' ? (
        <>
          {/* a globe with two arrows passing between systems (Module 11) */}
          <circle cx="60" cy="60" r="22" fill="none" stroke="#1e1b4b" strokeWidth="5" />
          <path d="M38 60 H82 M60 38 C50 48 50 72 60 82 M60 38 C70 48 70 72 60 82" fill="none" stroke="#1e1b4b" strokeWidth="3" />
          <path d="M26 44 Q34 30 48 28 M44 24 L48 28 L44 33" fill="none" stroke="#3d2914" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M94 76 Q86 90 72 92 M76 96 L72 92 L76 87" fill="none" stroke="#3d2914" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : name === 'Rate Architect' ? (
        <>
          {/* a speed gauge with a gear at its center (Module 9) */}
          <path d="M30 74 A32 32 0 0 1 90 74" fill="none" stroke="#1e1b4b" strokeWidth="8" strokeLinecap="round" />
          <path d="M60 70 L82 48" stroke="#3d2914" strokeWidth="5" strokeLinecap="round" />
          <circle cx="60" cy="72" r="9" fill="#1e1b4b" />
          <circle cx="60" cy="72" r="3.5" fill="#fff6df" />
          <path d="M38 86 H82" stroke="#3d2914" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          {/* two particles colliding (Module 8) */}
          <circle cx="44" cy="60" r="11" fill="#1e1b4b" />
          <circle cx="76" cy="60" r="11" fill="#3d2914" />
          <path d="M60 44 L62 56 L72 50 L64 60 L72 70 L62 64 L60 76 L58 64 L48 70 L56 60 L48 50 L58 56 Z" fill="#fff6df" />
        </>
      )}
    </svg>
  )
}

export default function BadgeUnlock({ block, where = {} }) {
  const still = usePrefersReducedMotion()
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const req = block.requires || []
  const [flags, setFlags] = useState(() => getProgress(block.progressKey))
  const [status, setStatus] = useState(null)
  const pinned = useRef(false)
  useEffect(() => onProgress(block.progressKey, setFlags), [block.progressKey])
  const unlocked = req.every((r) => flags[r.flag])

  useEffect(() => {
    if (!unlocked || pinned.current) return
    pinned.current = true
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['badge'],
        content: { activity: `${block.badge} badge`, badge: block.badge, prompt: L.unlocked, response: L.message },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    ).then(({ ok }) => setStatus(ok ? 'saved' : 'error'))
  }, [unlocked, user, canSaveToVault, block, where, L.unlocked, L.message])

  return (
    <section aria-label={block.badge} className="my-8 overflow-hidden rounded-sm border border-[var(--color-gold)]/40 bg-[radial-gradient(ellipse_at_50%_35%,#2b2766,#0e0c2a_70%)] p-6 text-center">
      {unlocked ? (
        <>
          <div className="mx-auto w-fit" style={{ perspective: 600 }}>
            <div className="rounded-full shadow-[0_0_50px_rgba(232,200,121,0.55)]" style={still ? undefined : { animation: 'badge-spin 1.6s cubic-bezier(.2,.7,.2,1) 1' }}>
              <BadgeMedal name={block.badge} className="h-32 w-32" />
            </div>
          </div>
          <p className="mt-5 font-impact text-3xl uppercase tracking-wide text-[var(--color-gold)]">{L.unlocked}</p>
          <p className="mt-2 whitespace-pre-line font-display text-xl text-[var(--color-paper)]">{L.message}</p>
          {status === 'saved' && <SavedToPortfolio as="p" text={L.pinned || 'Pinned to your Portfolio.'} className="mt-3 text-sm text-[var(--color-titanium)]" />}
          {status === 'error' && <p className="mt-3 text-sm text-[#e0553d]">{L.error}</p>}
          {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your badge" className="mt-3 text-sm text-[var(--color-titanium)]" />}
        </>
      ) : (
        <>
          <div className="mx-auto w-fit opacity-35 grayscale">
            <BadgeMedal name={block.badge} className="h-28 w-28" />
          </div>
          <p className="mt-4 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{L.lockedTitle}</p>
          <p className="mt-2 text-base text-[var(--color-paper)]/85">{L.lockedIntro}</p>
          <ul className="mx-auto mt-3 max-w-sm space-y-1 text-left text-base">
            {req.map((r) => (
              <li key={r.flag} className="flex items-start gap-2">
                <span aria-hidden="true" className={flags[r.flag] ? 'text-[var(--color-gold)]' : 'text-[var(--color-titanium)]'}>
                  {flags[r.flag] ? '●' : '○'}
                </span>
                <span className={flags[r.flag] ? 'text-[var(--color-gold)]' : 'text-[var(--color-paper)]/85'}>{r.label}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
