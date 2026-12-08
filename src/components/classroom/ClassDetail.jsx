import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'

import { fetchClassBySlug, fetchModules, isModuleLocked, splitClassTitle } from '../../lib/classroom'
import { useBlackFade } from '../../lib/BlackFadeContext'
import ClassroomRoom from './room/ClassroomRoom'
import { roomThemeFor } from './room/roomThemes'
import { useAuth } from '../../lib/AuthContext'

const TIER_LABEL = {
  origins: 'Origins',
  rooted_collective: 'The Rooted Collective',
  vanguard: 'The Vanguard',
}

/**
 * Small preview art on each module bar (added 2026-12-03 at Hero's request).
 * Reads `modules.cover_art`: a site path to a square image, either one of
 * Hero's own clip posters (Human Body) or a gold line-art SVG (Almanac),
 * both under /media/module-icons/. Purely decorative (the title sits right
 * beside it), so alt="" keeps screen readers from announcing it twice.
 * A module without art yet gets its order number in the same frame, so the
 * shelf never shows a gap. Locked modules dim rather than hide their art.
 */
function ModuleIcon({ src, order, dim }) {
  const [failed, setFailed] = useState(false)
  const showImage = src && !failed
  return (
    <span
      className={`relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-sm border border-[var(--color-gold)]/25 bg-[radial-gradient(circle_at_30%_25%,#24244a,#121226_70%)] transition-[border-color,opacity,filter] group-hover:border-[var(--color-gold)]/60 ${
        dim ? 'opacity-60' : ''
      }`}
    >
      {showImage ? (
        <img
          src={src}
          alt=""
          width="56"
          height="56"
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span
          aria-hidden="true"
          className="text-xl text-[var(--color-gold)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {order}
        </span>
      )}
    </span>
  )
}

/**
 * A class's module list -- "the bookshelf" per the "depends on the book"
 * navigation model scoped 2026-11-23 (one self-contained scene per module,
 * no single shared whiteboard). This is the shelf itself; each module's own
 * paired scene is ModulePage.jsx, one level deeper.
 *
 * Lock state shown here is a UI guess only (isModuleLocked) -- the real
 * gate is the module_content RLS policy, checked for real when a module is
 * actually opened. A guest or an under-tier user can still click a "locked"
 * module; ModulePage is what turns them away with a real wall.
 */
export default function ClassDetail() {
  const { slug } = useParams()
  const { profile, user } = useAuth()
  const navigate = useNavigate()
  const showRoom = new URLSearchParams(useLocation().search).has('room')
  const { fadeThrough } = useBlackFade()
  // Back to the hallway of doors through a soft fade to black (Hero, 2026-12-08).
  const backToHallway = (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    fadeThrough(() => navigate('/classroom'))
  }
  const [klass, setKlass] = useState(null)
  const [modules, setModules] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    setKlass(null)
    setModules(null)
    setError(null)
    fetchClassBySlug(slug)
      .then((c) => {
        if (!active) return
        setKlass(c)
        return fetchModules(c.id)
      })
      .then((mods) => {
        if (active && mods) setModules(mods)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [slug])

  if (error) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center">
        <p className="text-sm text-red-400">Couldn't load this class: {error}</p>
        <Link to="/classroom" className="mt-4 inline-block text-sm text-[var(--color-gold)] hover:underline">
          Back to Classrooms
        </Link>
      </div>
    )
  }

  if (!klass || !modules) {
    return (
      <div className="mx-auto max-w-2xl px-6 py-24 text-center text-sm text-[var(--color-titanium)]">
        Loading...
      </div>
    )
  }

  const minOrder = Math.min(...modules.map((m) => m.order_index))

  // The classroom room (2026-12-08). On the developer preview only for now:
  // add ?room to a class's address to walk in. Classes without a room theme
  // keep the list below.
  const theme = roomThemeFor(slug)
  if (theme && showRoom) {
    return (
      <ClassroomRoom
        klass={klass}
        modules={modules}
        slug={slug}
        theme={theme}
        profile={profile}
        user={user}
        backLink={
          <Link to="/classroom" onClick={backToHallway} className="rounded-sm bg-black/40 px-2.5 py-1.5 text-xs uppercase tracking-wide text-[var(--color-paper)]/80 backdrop-blur-sm hover:text-[var(--color-gold)]">
            ← Back to Classrooms
          </Link>
        }
      />
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <Link to="/classroom" onClick={backToHallway} className="text-xs uppercase tracking-wide text-[var(--color-titanium)]/60 hover:text-[var(--color-gold)]">
        ← Back to Classrooms
      </Link>
      <h1
        className="mt-4 text-3xl text-[var(--color-paper)] md:text-4xl"
        style={{ fontFamily: 'var(--font-impact)' }}
      >
        {(() => {
          const { subject, name } = splitClassTitle(klass.title)
          return (
            <>
              {subject && (
                <span className="mb-1 block text-sm uppercase tracking-[0.18em] text-[var(--color-gold)]" style={{ fontFamily: 'var(--font-body)' }}>
                  {subject}
                  <span className="sr-only">: </span>
                </span>
              )}
              {name}
            </>
          )
        })()}
      </h1>
      {klass.description && (
        <p className="mt-3 text-sm text-[var(--color-titanium)]">{klass.description}</p>
      )}
      {klass.tier_required !== 'origins' && (
        <p className="mt-2 text-xs uppercase tracking-wide text-[var(--color-gold)]/80">
          {TIER_LABEL[klass.tier_required]}
        </p>
      )}

      <ul className="mt-10 space-y-3">
        {modules.map((mod) => {
          const isFirst = mod.order_index === minOrder
          const locked = isModuleLocked({
            classTierRequired: klass.tier_required,
            isFirstModule: isFirst,
            profile,
          })
          return (
            <li key={mod.id}>
              <Link
                to={`/classroom/${slug}/module/${mod.order_index}`}
                className="group flex items-center gap-4 rounded-sm border border-[var(--color-titanium)]/20 bg-[var(--color-onyx-2)]/50 py-3 pl-3 pr-5 transition-colors hover:border-[var(--color-gold)]/40"
              >
                <ModuleIcon src={mod.cover_art} order={mod.order_index} dim={locked} />
                <span className="min-w-0 flex-1 text-sm text-[var(--color-paper)]">
                  {mod.title}
                  {/* Unpublished modules reach admins only (RLS); the tag
                      is a reminder that scholars can't see this one yet. */}
                  {mod.published === false && (
                    <span className="ml-2 rounded-sm border border-amber-300/50 px-1.5 py-0.5 text-[10px] uppercase tracking-wide text-amber-300">
                      Draft, only admins see this
                    </span>
                  )}
                </span>
                {locked ? (
                  <span className="shrink-0 text-xs uppercase tracking-wide text-[var(--color-titanium)]/50">
                    🔒 {user ? 'Upgrade' : 'Sign up'}
                  </span>
                ) : isFirst ? (
                  <span className="shrink-0 text-xs uppercase tracking-wide text-[var(--color-gold)]">
                    Free preview
                  </span>
                ) : null}
              </Link>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
