import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { fetchClassBySlug, fetchModuleContent, fetchModules } from '../../lib/classroom'
import { useAuth } from '../../lib/AuthContext'
import { CLASSROOM_MODULES } from '../../lib/classroomModules'
import EmbeddedActivity from './EmbeddedActivity'
import ModuleNav from './ModuleNav'
import ModuleReader from './ModuleReader'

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
 *
 * 2026-11-30: `standard` modules now render structured content blocks via
 * ModuleReader (falling back to the old plain `body.text`), and `custom`
 * embeds go through EmbeddedActivity, which saves the app's entries to the
 * signed-in scholar's vault over postMessage. The `?learner=` query param
 * is gone; no user ID goes into a URL.
 */
export default function ModulePage() {
  const { slug, orderIndex } = useParams()
  const { user } = useAuth()
  const [klass, setKlass] = useState(null)
  const [modules, setModules] = useState(null)
  const [content, setContent] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ok | denied | error | empty

  useEffect(() => {
    let active = true
    window.scrollTo(0, 0)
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
  const where = { classSlug: slug, moduleOrder: currentModule?.order_index ?? null }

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
        <div className="text-left">
          <ModuleNav slug={slug} modules={modules} currentModule={currentModule} />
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
      <ModuleNav slug={slug} modules={modules} currentModule={currentModule} compact />

      {embed ? (
        // Sits full-width in the page like a lesson, with an Arcade-style
        // enlarge button (added 2026-11-30 at Hero's request; it replaces
        // the earlier no-maximize planning call).
        <div className="mt-8">
          <EmbeddedActivity
            src={embed.embedPath}
            title={currentModule.title}
            componentKey={currentModule.component_key}
            classSlug={where.classSlug}
            moduleOrder={where.moduleOrder}
          />
        </div>
      ) : (
        <ModuleReader body={content?.body} videoUrl={content?.video_url} where={where} empty={status === 'empty'} />
      )}

      <ModuleNav slug={slug} modules={modules} currentModule={currentModule} />
    </div>
  )
}
