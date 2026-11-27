import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { fetchClassBySlug, fetchModules, isModuleLocked } from '../../lib/classroom'
import { useAuth } from '../../lib/AuthContext'

const TIER_LABEL = {
  origins: 'Origins',
  rooted_collective: 'The Rooted Collective',
  vanguard: 'The Vanguard',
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
          Back to Classroom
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

  return (
    <div className="mx-auto max-w-2xl px-6 py-20">
      <Link to="/classroom" className="text-xs uppercase tracking-wide text-[var(--color-titanium)]/60 hover:text-[var(--color-gold)]">
        ← Back to Classroom
      </Link>
      <h1
        className="mt-4 text-3xl text-[var(--color-paper)] md:text-4xl"
        style={{ fontFamily: 'var(--font-impact)' }}
      >
        {klass.title}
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
                className="flex items-center justify-between rounded-sm border border-[var(--color-titanium)]/20 bg-[var(--color-onyx-2)]/50 px-5 py-4 transition-colors hover:border-[var(--color-gold)]/40"
              >
                <span className="text-sm text-[var(--color-paper)]">{mod.title}</span>
                {locked ? (
                  <span className="text-xs uppercase tracking-wide text-[var(--color-titanium)]/50">
                    🔒 {user ? 'Upgrade' : 'Sign up'}
                  </span>
                ) : isFirst ? (
                  <span className="text-xs uppercase tracking-wide text-[var(--color-gold)]">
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
