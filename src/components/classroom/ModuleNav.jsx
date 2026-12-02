import { Link } from 'react-router-dom'

/**
 * Previous / next module navigation (2026-12-01, Hero's request: "buttons
 * in module to transition between mods forward and backwards").
 *
 * `compact` is the small "Module 2 of 9" row with arrows under the title;
 * the full version sits at the bottom of the module with each neighbor's
 * title. Links go to the neighbor's normal module URL, so tier gating still
 * happens there (a locked next module shows its own sign-up/upgrade wall).
 */
function Chevron({ dir }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden="true">
      <path
        d={dir === 'left' ? 'M12.5 4.5 7 10l5.5 5.5' : 'M7.5 4.5 13 10l-5.5 5.5'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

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
      'flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-titanium)]/25 text-[var(--color-titanium)] transition-colors hover:border-[var(--color-gold)]/60 hover:text-[var(--color-gold)]'
    return (
      <nav aria-label="Module navigation" className="mt-3 flex items-center gap-3">
        {prev ? (
          <Link to={href(prev)} aria-label={`Previous module: ${prev.title}`} className={arrow}>
            <Chevron dir="left" />
          </Link>
        ) : (
          <span className={`${arrow} pointer-events-none opacity-30`} aria-hidden="true">
            <Chevron dir="left" />
          </span>
        )}
        <span className="text-xs text-[var(--color-titanium)]">
          Module {index + 1} of {total}
        </span>
        {next ? (
          <Link to={href(next)} aria-label={`Next module: ${next.title}`} className={arrow}>
            <Chevron dir="right" />
          </Link>
        ) : (
          <span className={`${arrow} pointer-events-none opacity-30`} aria-hidden="true">
            <Chevron dir="right" />
          </span>
        )}
      </nav>
    )
  }

  const card =
    'group flex min-w-0 flex-1 items-center gap-3 rounded-sm border border-[var(--color-titanium)]/25 px-4 py-3 transition-colors hover:border-[var(--color-gold)]/60'
  return (
    <nav aria-label="Module navigation" className="mt-12 flex flex-col gap-3 border-t border-[var(--color-titanium)]/20 pt-8 sm:flex-row">
      {prev ? (
        <Link to={href(prev)} className={card}>
          <span className="text-[var(--color-titanium)] group-hover:text-[var(--color-gold)]">
            <Chevron dir="left" />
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
            <Chevron dir="right" />
          </span>
        </Link>
      ) : (
        <Link to={`/classroom/${slug}`} className={`${card} justify-end text-right`}>
          <span className="min-w-0">
            <span className="block text-xs text-[var(--color-titanium)]">You finished the last module</span>
            <span className="block truncate text-sm text-[var(--color-paper)]">Back to the class</span>
          </span>
          <span className="text-[var(--color-gold)]">
            <Chevron dir="right" />
          </span>
        </Link>
      )}
    </nav>
  )
}
