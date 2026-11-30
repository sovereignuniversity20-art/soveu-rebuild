import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '../../lib/AuthContext'
import { normalizeEntry, saveVaultEntry, VAULT_MESSAGE_TYPE } from '../../lib/vault'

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
  const { user } = useAuth()
  const iframeRef = useRef(null)
  const [status, setStatus] = useState(null) // null | saved | guest | error

  useEffect(() => {
    function onMessage(event) {
      if (event.origin !== window.location.origin) return
      if (!iframeRef.current || event.source !== iframeRef.current.contentWindow) return
      if (event.data?.type !== VAULT_MESSAGE_TYPE) return

      if (!user) {
        setStatus('guest')
        return
      }
      const entry = normalizeEntry(event.data.entry)
      if (!entry) return
      saveVaultEntry(entry, { classSlug, moduleOrder, componentKey }).then(({ ok }) =>
        setStatus(ok ? 'saved' : 'error')
      )
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [user, classSlug, moduleOrder, componentKey])

  return (
    <div>
      <div
        className={`${heightClass} w-full overflow-hidden rounded-sm border border-[var(--color-gold)]/25 shadow-[0_0_70px_rgba(0,0,0,0.45)]`}
      >
        <iframe ref={iframeRef} key={componentKey} src={src} title={title} className="h-full w-full border-0" />
      </div>
      <p aria-live="polite" className="mt-2 min-h-[1.25rem] text-xs text-[var(--color-titanium)]">
        {status === 'saved' && 'Saved to your vault.'}
        {status === 'error' && 'That entry could not be saved. Your work in the activity is still on screen.'}
        {status === 'guest' && (
          <>
            You are previewing as a guest, so this work is not kept.{' '}
            <Link to="/signup" className="text-[var(--color-gold)] hover:underline">
              Create an account
            </Link>{' '}
            to save it to your vault.
          </>
        )}
      </p>
    </div>
  )
}
