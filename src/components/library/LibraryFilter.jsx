import { useState } from 'react'
import { BAND, FORMAT } from './ReadingRoom'

/* Search and filter bar for the Reading Room and the Map Room (Hero, 2026-12-20).
 * One search box plus a Filters drawer with chips. Pure client-side: callers pass the loaded
 * items through `applyFilter`. */

export const EMPTY_FILTER = { q: '', band: '', format: '', era: '', debate: false }

const makers = (it) =>
  (it.library_item_creators || [])
    .map((c) => c.library_creators?.name)
    .filter(Boolean)
    .join(' ')

export function applyFilter(items, f) {
  const term = f.q.trim().toLowerCase()
  return items.filter((it) => {
    if (f.band && it.age_band !== f.band) return false
    if (f.format && it.format !== f.format) return false
    if (f.era && it.era !== f.era) return false
    if (f.debate && !it.context_note) return false
    if (!term) return true
    const hay = `${it.title} ${it.subtitle || ''} ${makers(it)} ${it.summary || ''} ${it.year_label || ''} ${it.place || ''} ${(it.tags || []).join(' ')} ${it.source_name || ''}`.toLowerCase()
    return term.split(/\s+/).every((w) => hay.includes(w))
  })
}
export const isFiltering = (f) => !!(f.q.trim() || f.band || f.format || f.era || f.debate)

function Chip({ on, children, onClick }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`inline-flex min-h-[36px] items-center rounded-full border px-3.5 text-sm transition ${on ? 'border-[#e8c879] bg-[#c9a24b] font-semibold text-[#1a1208]' : 'border-[#c9a24b]/50 bg-[#0c0b10]/70 text-[#f1e6cf] hover:bg-white/10'}`}
    >
      {children}
    </button>
  )
}

export default function LibraryFilter({ value, onChange, items, formats = false, debate = false, label, count, className = '' }) {
  const [open, setOpen] = useState(false)
  const set = (patch) => onChange({ ...value, ...patch })
  const eras = [...new Set(items.map((i) => i.era).filter(Boolean))].sort()
  const fmts = formats ? [...new Set(items.map((i) => i.format).filter(Boolean))].sort() : []
  const active = isFiltering({ ...value, q: '' })
  return (
    <div className={`pointer-events-none flex flex-col items-center gap-2 px-4 ${className}`}>
      <div className="pointer-events-auto flex w-full max-w-md gap-2">
        <input
          type="search"
          value={value.q}
          onChange={(e) => set({ q: e.target.value })}
          placeholder={label}
          aria-label={label}
          className="min-h-[44px] min-w-0 flex-1 rounded-full border border-[#c9a24b]/60 bg-[#0c0b10]/85 px-5 text-base text-[#f1e6cf] placeholder:text-[#bfae88] backdrop-blur focus:outline focus:outline-2 focus:outline-[#e8c879]"
        />
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={`inline-flex min-h-[44px] items-center rounded-full border px-4 text-sm backdrop-blur ${active ? 'border-[#e8c879] text-[#e8c879]' : 'border-[#c9a24b]/55'} bg-[#0c0b10]/85`}
        >
          Filters{active ? ' on' : ''}
        </button>
      </div>
      {open && (
        <div className="pointer-events-auto w-full max-w-md space-y-3 rounded-xl border border-[#c9a24b]/50 bg-[#0c0b10]/92 p-3 backdrop-blur">
          <fieldset>
            <legend className="mb-1.5 text-xs text-[#bfae88]">Rating</legend>
            <div className="flex flex-wrap gap-1.5">
              <Chip on={!value.band} onClick={() => set({ band: '' })}>
                All
              </Chip>
              {Object.keys(BAND).map((b) => (
                <Chip key={b} on={value.band === b} onClick={() => set({ band: value.band === b ? '' : b })}>
                  {BAND[b]}
                </Chip>
              ))}
            </div>
          </fieldset>
          {fmts.length > 1 && (
            <fieldset>
              <legend className="mb-1.5 text-xs text-[#bfae88]">Kind</legend>
              <div className="flex flex-wrap gap-1.5">
                <Chip on={!value.format} onClick={() => set({ format: '' })}>
                  All
                </Chip>
                {fmts.map((f) => (
                  <Chip key={f} on={value.format === f} onClick={() => set({ format: value.format === f ? '' : f })}>
                    {FORMAT[f] || f}
                  </Chip>
                ))}
              </div>
            </fieldset>
          )}
          {eras.length > 1 && (
            <fieldset>
              <legend className="mb-1.5 text-xs text-[#bfae88]">Era</legend>
              <div className="flex flex-wrap gap-1.5">
                <Chip on={!value.era} onClick={() => set({ era: '' })}>
                  All
                </Chip>
                {eras.map((e) => (
                  <Chip key={e} on={value.era === e} onClick={() => set({ era: value.era === e ? '' : e })}>
                    {e}
                  </Chip>
                ))}
              </div>
            </fieldset>
          )}
          {debate && (
            <div className="flex flex-wrap gap-1.5">
              <Chip on={value.debate} onClick={() => set({ debate: !value.debate })}>
                Up for debate
              </Chip>
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-[#bfae88]">
            <span>{count}</span>
            <button type="button" onClick={() => onChange(EMPTY_FILTER)} className="min-h-[36px] rounded-full border border-[#c9a24b]/50 px-3 text-sm text-[#f1e6cf]">
              Clear
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
