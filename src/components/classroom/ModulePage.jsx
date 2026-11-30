import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { fetchClassBySlug, fetchModuleContent, fetchModules } from '../../lib/classroom'
import { useAuth } from '../../lib/AuthContext'
import { CLASSROOM_MODULES } from '../../lib/classroomModules'
import { useReadingTheme } from '../../lib/readingTheme'
import ReadingThemeToggle from '../ReadingThemeToggle'

/**
 * A single module's "paired scene" -- deliberately minimal for `standard`
 * modules (title + plain body text). The full bookshelf/whiteboard/
 * assessment-surface treatment per module is still an open item (see the
 * plan doc's Classroom content-model section); this is the real,
 * RLS-gated reading surface the rest of that can build on top of.
 *
 * `content_type: 'custom'` modules (the `component_key` escape hatch) got
 * their first real implementation 2026-11-29, for "The Ancient
 * Astrologer's Almanac" class's 9 Lovable-built modules -- see
 * classroomModules.js for the registry and the self-hosting reasoning.
 * Still gated through the exact same real RLS read below (fetchModuleContent
 * against module_content -- a 'custom' module still has its own, mostly
 * empty, module_content row purely so that gate has something to check);
 * only the *display* branches differently once that gate passes.
 *
 * This is also where the preview/tier wall actually bites: the component
 * tries the real RLS-gated read and shows a sign-up/upgrade wall on
 * `access_denied` rather than guessing in advance.
 */
export default function ModulePage() {
  const { slug, orderIndex } = useParams()
  const { user } = useAuth()
  const { isLight, toggle } = useReadingTheme()
  const [klass, setKlass] = useState(null)
  const [modules, setModules] = useState(null)
  const [content, setContent] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ok | denied | error | empty

  useEffect(() => {
    let active = true
    setStatus('loading')
    setContent(null)

    async function run() {
      const c = await fetchClassBySlug(slug)
      if (!active) return
      setKlass(c)
      const mods = await fetchModules(c.id)
      if (!active) return
      setModules(mods)
      const mod = mods.find((m) => String(m.order_index) === String(orderIndex))
      if (!mod) {
        setStatus('error')
        return
      }
      try {
        const data = await fetchModuleContent(mod.id)
        if (!active) return
        if (!data) {
          setStatus('empty')
          return
        }
        setContent(data)
        setStatus('ok')
      } catch (err) {
        if (!active) return
        setStatus(err.message === 'access_denied' ? 'denied' : 'error')
      }
    }

    run().catch(() => active && setStatus('error'))
    return () => {
      active = false
    }
  }, [slug, orderIndex])

  const currentModule = modules?.find((m) => String(m.order_index) === String(orderIndex))
  const backLink = `/classroom/${slug}`
  const embed = currentModule?.content_type === 'custom' ? CLASSROOM_MODULES[currentModule.component_key] : null
  const embedSrc = embed
    ? `${embed.embedPath}${user?.id ? `?learner=${encodeURIComponent(user.id)}` : ''}`
    : null

  if (status === 'loading' || !klass) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center text-sm text-[var(--color-titanium)]">
        Loading...
      </div>
    )
  }

  if (status === 'denied') {
    return (
      <div className="mx-auto max-w-lg px-6 py-24 text-center">
        <p className="text-xs uppercase tracking-wide text-[var(--color-gold)]/80">Locked</p>
        <h1 className="mt-3 text-2xl text-[var(--color-paper)]">
          {user ? 'This module needs a higher tier' : 'Sign up to keep going'}
        </h1>
        <p className="mt-4 text-sm text-[var(--color-titanium)]">
          {user
            ? `"${klass.title}" opens further modules on a higher membership tier.`
            : `You've seen the free preview of "${klass.title}". Create a free account to unlock the rest of this class and more.`}
        </p>
        <div className="mt-8 flex justify-center gap-3">
          {user ? (
            <Link
              to="/tiers/rooted"
              className="rounded-sm bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
            >
              See membership tiers
            </Link>
          ) : (
            <Link
              to="/signup"
              className="rounded-sm bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
            >
              Create free account
            </Link>
          )}
          <Link
            to={backLink}
            className="rounded-sm border border-[var(--color-titanium)]/30 px-5 py-3 text-sm text-[var(--color-titanium)] hover:border-[var(--color-gold)]/50"
          >
            Back to class
          </Link>
        </div>
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="text-sm text-red-400">Couldn't load this module.</p>
        <Link to={backLink} className="mt-4 inline-block text-sm text-[var(--color-gold)] hover:underline">
          Back to class
        </Link>
      </div>
    )
  }

  return (
    <div className={`mx-auto px-6 py-20 ${embed ? 'max-w-5xl' : 'max-w-2xl'}`}>
      <Link to={backLink} className="text-xs uppercase tracking-wide text-[var(--color-titanium)]/60 hover:text-[var(--color-gold)]">
        ← {klass.title}
      </Link>
      <h1 className="mt-4 text-2xl text-[var(--color-paper)] md:text-3xl" style={{ fontFamily: 'var(--font-impact)' }}>
        {currentModule?.title || 'Module'}
      </h1>

      {embed ? (
        // Full-width, no maximize toggle (Hero's call during planning --
        // these are learning flows to sit in the page like a lesson, not
        // games to pop in and out of, unlike Arcade's cabinet screen).
        <div className="mt-8 h-[80vh] w-full overflow-hidden rounded-sm border border-[var(--color-gold)]/25 shadow-[0_0_70px_rgba(0,0,0,0.45)]">
          <iframe
            key={currentModule.component_key}
            src={embedSrc}
            title={currentModule.title}
            className="h-full w-full border-0"
          />
        </div>
      ) : (
        // Scoped light-reading mode lives here only -- this is the actual
        // text-heavy reading surface. The embed/iframe branch above is
        // someone else's standalone app and isn't affected by this toggle.
        <div className={`-mx-6 px-6 bg-[var(--color-onyx)] ${isLight ? 'reading-light' : ''}`}>
          <div className="mt-6 flex justify-end">
            <ReadingThemeToggle isLight={isLight} onToggle={toggle} />
          </div>
          <div className="mt-2 rounded-sm border border-[var(--color-titanium)]/20 bg-[var(--color-onyx-2)]/50 p-6">
            {status === 'empty' && (
              <p className="text-sm text-[var(--color-titanium)]">
                This module doesn't have content yet.
              </p>
            )}
            {status === 'ok' && content?.body?.text && (
              <p className="text-sm leading-relaxed text-[var(--color-paper)]">{content.body.text}</p>
            )}
            {status === 'ok' && content?.video_url && (
              <p className="mt-4 text-xs text-[var(--color-titanium)]">
                Video attached (player not built yet): {content.video_url}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
