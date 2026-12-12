import { Link } from 'react-router-dom'
import { Chevron } from '../ui/NavArrow'
import { moduleLabel } from '../../lib/classroom'

/**
 * Previous / next module navigation (2026-12-01, Hero's request: "buttons
 * in module to transition between mods forward and backwards").
 *
 * `compact` is the small "Module 2 of 9" row with arrows under the title;
 * the full version sits at the bottom of the module with each neighbor's
 * title. Links go to the neighbor's normal module URL, so tier gating still
 * happens there (a locked next module shows its own sign-up/upgrade wall).
 */
export function neighbors(modules, currentModule) {
  if (!modules?.length || !currentModule) return { prev: null, next: null, index: -1, total: 0 }
  const sorted = [...modules].sort((a, b) => a.order_index - b.order_index)
  const index = sorted.findIndex((m) => m.id === currentModule.id)
  return { prev: sorted[index - 1] ?? null, next: sorted[index + 1] ?? null, index, total: sorted.length }
}

export default function ModuleNav({ slug, modules, currentModule, compact = false }) {
  const { prev, next, index, total } = neighbors(modules, currentModule)
  if (index < 0) return null
  const href = (m) => `/classroom/${slug}/module/${m.order_index}`

  if (compact) {
    const arrow =
      'nav-arrow flex h-9 w-9 items-center justify-center rounded-full border-2 border-[var(--color-gold)] bg-[#0b0906]/70 text-[var(--color-gold)] [--nav-arrow:var(--color-gold)] transition-transform hover:scale-110'
    return (
      <nav aria-label="Module navigation" className="mt-3 flex items-center gap-3">
        {prev ? (
          <Link to={href(prev)} aria-label={`Previous module: ${prev.title}`} className={arrow}>
            <Chevron dir="left" className="h-5 w-5" stroke={2.4} />
          </Link>
        ) : (
          <span className={`${arrow} pointer-events-none opacity-30`} aria-hidden="true">
            <Chevron dir="left" className="h-5 w-5" stroke={2.4} />
          </span>
        )}
        <span className="text-xs text-[var(--color-titanium)]">
          {currentModule.order_index === 0 ? moduleLabel(0) : `${moduleLabel(currentModule.order_index)} of ${Math.max(...modules.map((m) => m.order_index))}`}
        </span>
        {next ? (
          <Link to={href(next)} aria-label={`Next module: ${next.title}`} className={arrow}>
            <Chevron dir="right" className="h-5 w-5" stroke={2.4} />
          </Link>
        ) : (
          <span className={`${arrow} pointer-events-none opacity-30`} aria-hidden="true">
            <Chevron dir="right" className="h-5 w-5" stroke={2.4} />
          </span>
        )}
      </nav>
    )
  }

  const card = 'group flex min-w-0 flex-1 items-center gap-3 rounded-sm border border-[var(--color-titanium)]/25 px-4 py-3 transition-colors hover:border-[var(--color-gold)]/60'
  return (
    <nav aria-label="Module navigation" className="mt-12 flex flex-col gap-3 border-t border-[var(--color-titanium)]/20 pt-8 sm:flex-row">
      {prev ? (
        <Link to={href(prev)} className={card}>
          <span className="text-[var(--color-gold)]">
            <Chevron dir="left" className="h-5 w-5" stroke={2.4} />
          </span>
          <span className="min-w-0">
            <span className="block text-xs text-[var(--color-titanium)]">Previous module</span>
            <span className="block truncate text-sm text-[var(--color-paper)]">{prev.title}</span>
          </span>
        </Link>
      ) : (
        <span className="hidden flex-1 sm:block" />
      )}
      {next ? (
        <Link to={href(next)} className={`${card} justify-end text-right`}>
          <span className="min-w-0">
            <span className="block text-xs text-[var(--color-titanium)]">Next module</span>
            <span className="block truncate text-sm text-[var(--color-paper)]">{next.title}</span>
          </span>
          <span className="text-[var(--color-gold)]">
            <Chevron dir="right" className="h-5 w-5" stroke={2.4} />
          </span>
        </Link>
      ) : (
        <Link to={`/classroom/${slug}`} className={`${card} justify-end text-right`}>
          <span className="min-w-0">
            <span className="block text-xs text-[var(--color-titanium)]">You finished the last module</span>
            <span className="block truncate text-sm text-[var(--color-paper)]">Back to the class</span>
          </span>
          <span className="text-[var(--color-gold)]">
            <Chevron dir="right" className="h-5 w-5" stroke={2.4} />
          </span>
        </Link>
      )}
    </nav>
  )
}
