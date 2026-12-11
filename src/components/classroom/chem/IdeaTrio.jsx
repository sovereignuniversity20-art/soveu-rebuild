import SystemIcon from './SystemIcons'

/**
 * Idea trio (2026-12-11), Chemistry Module 8, base44 Screen 2: the three
 * ideas scientists look for, as bold, minimal icons: lightning (energy),
 * particles colliding (collisions), a wall (barriers).
 *
 * { type: 'ideatrio', label, items: [{ icon, name, line }] }
 */
export default function IdeaTrio({ block }) {
  return (
    <ul className="my-6 grid grid-cols-3 gap-3" aria-label={block.label}>
      {(block.items || []).map((it) => (
        <li key={it.name} className="flex flex-col items-center rounded-sm border border-[var(--color-gold)]/35 bg-[#0e0c2a]/70 px-2 py-4 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-[var(--color-gold)] text-[var(--color-gold)] shadow-[0_0_18px_rgba(232,200,121,0.3)]">
            <SystemIcon name={it.icon} className="h-9 w-9" strokeWidth={2.8} />
          </span>
          <span className="mt-2 text-base font-semibold text-[var(--color-paper)]">{it.name}</span>
          {it.line && <span className="mt-1 text-xs leading-snug text-[var(--color-paper)]/75">{it.line}</span>}
        </li>
      ))}
    </ul>
  )
}
