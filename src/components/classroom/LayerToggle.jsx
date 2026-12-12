/**
 * Foundations / Explorer switch (2026-11-30). A two-option radio group, so
 * screen readers announce it as one choice with two states rather than two
 * unrelated buttons. Labels are draft copy pending Hero's approval.
 */
const OPTIONS = [
  { value: 'foundations', label: 'Foundations', hint: 'Grades 3 to 5' },
  { value: 'explorer', label: 'Explorer', hint: 'Grades 6 to 8, goes deeper' },
]

export default function LayerToggle({ layer, onChange, labels }) {
  return (
    <div role="radiogroup" aria-label="Lesson layer" className="inline-flex rounded-sm border border-[var(--color-titanium)]/30 p-0.5">
      {OPTIONS.map((base) => {
        const o = labels?.[base.value] ? { ...base, label: labels[base.value], hint: labels[`${base.value}Hint`] || base.hint } : base
        const active = layer === o.value
        return (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={active}
            title={o.hint}
            onClick={() => onChange(o.value)}
            className={`rounded-sm px-3 py-1.5 text-xs transition-colors ${
              active ? 'bg-[var(--color-gold)] font-medium text-[var(--color-ink-on-gold)]' : 'text-[var(--color-titanium)] hover:text-[var(--color-gold)]'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}
