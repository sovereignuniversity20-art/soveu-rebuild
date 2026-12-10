import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { fetchBoardPreview, fetchClassBySlug, fetchModuleContent, fetchModules, isModuleLocked } from '../../lib/classroom'
import { useAuth } from '../../lib/AuthContext'
import { useReadingTheme } from '../../lib/readingTheme'
import { CLASSROOM_MODULES } from '../../lib/classroomModules'
import EmbeddedActivity from './EmbeddedActivity'
import MarkFinished from './MarkFinished'
import ModuleNav, { neighbors } from './ModuleNav'
import ModuleReader from './ModuleReader'
import ContentBlocks from './ContentBlocks'
import Whiteboard from './Whiteboard'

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
  const { user, profile, loading: authLoading } = useAuth()
  const [klass, setKlass] = useState(null)
  const [modules, setModules] = useState(null)
  const [content, setContent] = useState(null)
  const [previewBoard, setPreviewBoard] = useState(null)
  const [status, setStatus] = useState('loading') // loading | ok | denied | error | empty
  const [fullscreen, setFullscreen] = useState(readFullscreen)
  const overlayRef = useRef(null)
  const { isLight } = useReadingTheme()

  useEffect(() => {
    // Wait for sign-in to settle: reading content as a guest by mistake
    // would show a signed-in scholar the locked screen.
    if (authLoading) return
    let active = true
    window.scrollTo(0, 0)
    overlayRef.current?.scrollTo(0, 0)
    setStatus('loading')
    setContent(null)
    setPreviewBoard(null)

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
          // Row-level security hides a locked module's content without an
          // error, so "no row" has to be told apart from "no content yet"
          // (2026-12-03: guests were seeing "doesn't have content yet").
          const firstOrder = Math.min(...mods.map((m) => m.order_index))
          const locked =
            mod.order_index !== firstOrder &&
            (!user ||
              (profile ? isModuleLocked({ classTierRequired: c.tier_required, isFirstModule: false, profile }) : false))
          if (locked) {
            setStatus('denied')
            const board = await fetchBoardPreview(mod.id)
            if (active) setPreviewBoard(board)
            return
          }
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
  }, [slug, orderIndex, authLoading, user?.id])

  const currentModule = modules?.find((m) => String(m.order_index) === String(orderIndex))
  const backLink = `/classroom/${slug}`
  const embed = currentModule?.content_type === 'custom' ? CLASSROOM_MODULES[currentModule.component_key] : null
  const where = { classSlug: slug, moduleOrder: currentModule?.order_index ?? null, nextOrder: neighbors(modules, currentModule).next?.order_index ?? null }
  // Full screen applies to lesson (standard) modules; app modules have
  // their own enlarge button in EmbeddedActivity.
  const isFull = fullscreen && !embed && status === 'ok'

  // Full-screen lesson (2026-12-02, Hero's request: lessons were a narrow
  // phone-width column on desktop). Same pattern as the Arcade cabinet: a
  // CSS overlay, not the browser Fullscreen API. While it's open the page
  // behind stops scrolling, Esc exits (unless an enlarged activity inside
  // the lesson should take that Esc), and on large screens the root font
  // size steps up so the whole rem-based lesson scales for projecting to a
  // room. The choice persists for the session, so Previous/Next stay full
  // screen.
  useEffect(() => {
    try {
      sessionStorage.setItem(FULLSCREEN_KEY, fullscreen ? '1' : '0')
    } catch {
      // storage unavailable: the toggle still works for this page
    }
  }, [fullscreen])

  useEffect(() => {
    if (!isFull) return
    const root = document.documentElement
    const prevOverflow = document.body.style.overflow
    const prevFont = root.style.fontSize
    document.body.style.overflow = 'hidden'
    const scale = () => {
      root.style.fontSize = window.innerWidth >= 1600 ? '125%' : window.innerWidth >= 1024 ? '112.5%' : ''
    }
    scale()
    function onKeyDown(e) {
      if (e.key !== 'Escape' || document.querySelector('[data-activity-maximized]')) return
      setFullscreen(false)
    }
    window.addEventListener('resize', scale)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      root.style.fontSize = prevFont
      window.removeEventListener('resize', scale)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [isFull])

  if (status === 'loading' || !klass) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center text-sm text-[var(--color-titanium)]">
        Loading...
      </div>
    )
  }

  if (status === 'denied') {
    // The sign-up offer (2026-12-03). Hero's buy-in rule: a visitor stopped
    // here should still *see* the module, so it opens like the real page
    // (title, its whiteboard or its art) before asking them to join.
    const art = currentModule?.cover_art
    return (
      <div className="mx-auto max-w-2xl px-6 py-20">
        <Link to={backLink} className="text-xs uppercase tracking-wide text-[var(--color-titanium)]/60 hover:text-[var(--color-gold)]">
          ← {klass.title}
        </Link>
        <h1 className="mt-4 text-2xl text-[var(--color-paper)] md:text-3xl" style={{ fontFamily: 'var(--font-impact)' }}>
          {currentModule?.title || 'Module'}
        </h1>

        {previewBoard ? (
          <Whiteboard board={previewBoard} />
        ) : art ? (
          <div className="mt-8 flex justify-center">
            <span className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-sm border border-[var(--color-gold)]/30 bg-[radial-gradient(circle_at_30%_25%,#24244a,#121226_70%)] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)]">
              <img src={art} alt="" className="h-full w-full object-cover" />
            </span>
          </div>
        ) : null}

        <div className="mt-8 rounded-sm border border-[var(--color-gold)]/35 bg-[var(--color-onyx-2)]/70 p-6 text-center">
          <p className="text-xs uppercase tracking-wide text-[var(--color-gold)]/80">Locked</p>
          <h2 className="mt-3 text-2xl text-[var(--color-paper)]">
            {user ? 'This module needs a higher tier' : 'Sign up to keep going'}
          </h2>
          <p className="mt-4 text-sm text-[var(--color-titanium)]">
            {user
              ? `"${klass.title}" opens further modules on a higher membership tier.`
              : `You've seen the free preview of "${klass.title}". Create a free account to unlock the rest of this class and more.`}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/paths"
              className="rounded-sm bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)]"
            >
              Compare paths
            </Link>
            {!user && (
              <Link
                to="/login"
                className="rounded-sm border border-[var(--color-titanium)]/30 px-5 py-3 text-sm text-[var(--color-titanium)] hover:border-[var(--color-gold)]/50"
              >
                Log in
              </Link>
            )}
          </div>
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

  const page = (
    <div className={`mx-auto px-6 ${isFull ? 'max-w-3xl pb-20 pt-6' : `py-20 ${embed ? 'max-w-5xl' : 'max-w-2xl'}`}`}>
      <div className="flex items-start justify-between gap-4">
        <Link to={backLink} className="text-xs uppercase tracking-wide text-[var(--color-titanium)]/60 hover:text-[var(--color-gold)]">
          ← {klass.title}
        </Link>
        {!embed && status === 'ok' && (
          <button
            type="button"
            onClick={() => setFullscreen((f) => !f)}
            aria-pressed={isFull}
            title={isFull ? 'Exit full screen (Esc)' : 'Full screen'}
            className="hidden shrink-0 items-center gap-2 rounded-full border border-[var(--color-gold)]/30 px-3 py-1.5 text-xs text-[var(--color-paper)]/80 transition-colors hover:border-[var(--color-gold)]/70 hover:text-[var(--color-gold-bright)] md:inline-flex"
          >
            {isFull ? (
              <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M8 3H3v5M12 17h5v-5M3 3l6 6M17 17l-6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            ) : (
              <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M3 7V3h4M17 13v4h-4M3 3l6 6M17 17l-6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
            {isFull ? 'Exit full screen' : 'Full screen'}
          </button>
        )}
      </div>
      <h1 className="mt-4 text-2xl text-[var(--color-paper)] md:text-3xl" style={{ fontFamily: 'var(--font-impact)' }}>
        {currentModule?.title || 'Module'}
      </h1>
      <ModuleNav slug={slug} modules={modules} currentModule={currentModule} compact />

      {status === 'ok' && <Whiteboard board={content?.whiteboard_activity} contentId={content?.id} />}

      {embed ? (
        // Sits full-width in the page like a lesson, with an Arcade-style
        // enlarge button (added 2026-11-30 at Hero's request; it replaces
        // the earlier no-maximize planning call).
        <div className="mt-8">
          {/* A custom module can carry a few content blocks of its own (an
              image, a caption) shown above the app, e.g. the Charles Alston
              drawing of Benjamin Banneker on Almanac Module 2 (2026-12-03). */}
          {Array.isArray(content?.body?.blocks) && content.body.blocks.length > 0 && (
            <div className="mb-8">
              <ContentBlocks blocks={content.body.blocks} layer="foundations" where={where} />
            </div>
          )}
          <EmbeddedActivity
            src={embed.embedPath}
            title={currentModule.title}
            componentKey={currentModule.component_key}
            classSlug={where.classSlug}
            moduleOrder={where.moduleOrder}
          />
          <MarkFinished classSlug={where.classSlug} moduleOrder={where.moduleOrder} componentKey={currentModule.component_key} />
        </div>
      ) : (
        <ModuleReader body={content?.body} videoUrl={content?.video_url} where={where} empty={status === 'empty'} />
      )}

      <ModuleNav slug={slug} modules={modules} currentModule={currentModule} />
    </div>
  )

  if (!isFull) return page
  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${currentModule?.title || 'Module'}, full screen`}
      className={`fixed inset-0 z-[90] overflow-y-auto bg-[var(--color-onyx)] ${isLight ? 'reading-light' : ''}`}
    >
      {page}
    </div>
  )
}

const FULLSCREEN_KEY = 'soveu_lesson_fullscreen'

function readFullscreen() {
  try {
    return sessionStorage.getItem(FULLSCREEN_KEY) === '1'
  } catch {
    return false
  }
}
