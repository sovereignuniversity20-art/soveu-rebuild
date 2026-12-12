import { useEffect, useRef, useState } from 'react'

import { useAuth } from '../../lib/AuthContext'
import { normalizeEntry, saveVaultEntry, VAULT_MESSAGE_TYPE } from '../../lib/vault'
import VaultNote from '../vault/VaultNote'
import SavedToPortfolio from '../vault/SavedToPortfolio'

/**
 * One self-hosted activity app (a Lovable build under
 * public/classroom-modules/<key>/) shown in an iframe, plus the page half of
 * the vault bridge (2026-11-30). The app's soveu-vault-bridge.ts posts each
 * entry here instead of to Make.com; this component accepts a message only
 * if it came from this exact iframe on this same origin, then saves it to
 * the signed-in scholar's vault with the class/module/app filled in by the
 * page (never trusted from the app).
 *
 * Guests (the free preview module is open without an account) can still do
 * the activity; their work just isn't kept, and the status line says so.
 *
 * Replaces the earlier `?learner=<supabase id>` approach before it ever
 * shipped: no user ID goes into a URL anymore.
 */
export default function EmbeddedActivity({ src, title, componentKey, classSlug, moduleOrder, heightClass = 'h-[80vh]' }) {
  const { user, canSaveToVault } = useAuth()
  const iframeRef = useRef(null)
  const [status, setStatus] = useState(null) // null | saved | guest | free | error
  const [maximized, setMaximized] = useState(false)

  useEffect(() => {
    function onMessage(event) {
      if (event.origin !== window.location.origin) return
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) return
      if (event.data?.type !== VAULT_MESSAGE_TYPE) return

      if (!user) {
        setStatus('guest')
        return
      }
      if (!canSaveToVault) {
        setStatus('free')
        return
      }
      const entry = normalizeEntry(event.data.entry)
      if (!entry) return
      saveVaultEntry(entry, { classSlug, moduleOrder, componentKey }).then(({ ok }) => setStatus(ok ? 'saved' : 'error'))
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [user, canSaveToVault, classSlug, moduleOrder, componentKey])

  // Enlarge (2026-11-30, Hero's request): same pattern as the Arcade
  // cabinet. A CSS state promotes this same element to a fixed
  // full-viewport overlay rather than using the browser Fullscreen API or
  // mounting a second iframe, so the activity never reloads and a
  // scholar's progress inside it survives the toggle.
  useEffect(() => {
    if (!maximized) return
    function onKeyDown(e) {
      if (e.key === 'Escape') setMaximized(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [maximized])

  const statusText = status === 'saved' ? 'Saved to your Portfolio.' : status === 'error' ? 'That entry could not be saved. Your work in the activity is still on screen.' : null

  return (
    <div>
      <div
        data-activity-maximized={maximized ? '' : undefined}
        className={
          maximized
            ? 'fixed inset-0 z-[100] flex flex-col bg-[var(--color-onyx)]'
            : 'flex w-full flex-col overflow-hidden rounded-sm border border-[var(--color-gold)]/25 shadow-[0_0_70px_rgba(0,0,0,0.45)]'
        }
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-gold)]/25 bg-[var(--color-onyx-2)] px-4 py-2.5">
          <span className="truncate text-sm text-[var(--color-paper)]/85 md:text-base">{title}</span>
          <div className="flex shrink-0 items-center gap-3">
            {maximized && statusText && (
              <span aria-hidden="true" className="hidden text-xs text-[var(--color-titanium)] sm:inline">
                {status === 'saved' ? <SavedToPortfolio className="" /> : statusText}
              </span>
            )}
            <button
              type="button"
              onClick={() => setMaximized((m) => !m)}
              aria-label={maximized ? 'Exit full screen' : 'Enlarge activity'}
              title={maximized ? 'Exit full screen (Esc)' : 'Enlarge'}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--color-paper)]/60 transition-colors hover:bg-[var(--color-gold)]/10 hover:text-[var(--color-gold-bright)]"
            >
              {maximized ? (
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path d="M8 3H3v5M12 17h5v-5M3 3l6 6M17 17l-6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ) : (
                <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden="true">
                  <path d="M3 7V3h4M17 13v4h-4M3 3l6 6M17 17l-6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          </div>
        </div>
        <div className={maximized ? 'relative flex-1' : `relative ${heightClass} w-full`}>
          <iframe ref={iframeRef} key={componentKey} src={src} title={title} className="absolute inset-0 h-full w-full border-0" />
        </div>
      </div>
      <p aria-live="polite" className="mt-2 min-h-[1.25rem] text-xs text-[var(--color-titanium)]">
        {status === 'saved' ? <SavedToPortfolio className="" /> : statusText}
        {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="this work" className="" />}
      </p>
    </div>
  )
}
