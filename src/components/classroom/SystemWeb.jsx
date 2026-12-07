import { useEffect, useMemo, useState } from 'react'

import { useAuth } from '../../lib/AuthContext'
import { fetchLatestVaultEntry, saveVaultEntry } from '../../lib/vault'
import VaultNote from '../vault/VaultNote'

/**
 * The System Web (2026-12-01). The course-long progress marker from the
 * Human Body plan, now interactive: scholars tap two organs to connect
 * them and write how they help each other. Saving puts the web in the
 * scholar's vault; the next module's System Web loads their latest one
 * and adds that module's new organs, so the web grows all course long
 * (Sankofa: go back and get it).
 *
 * Organ colors follow Hero's visual themes guide (Nervous blue/purple,
 * Circulatory red, Respiratory light blue, Digestive green, Integumentary
 * gold/tan). Images are frames from Hero's own system videos; organs
 * without one yet show a plain colored circle.
 *
 * Tapping works on the picture; the two dropdowns do the same job for
 * keyboard and screen-reader users, and on small screens.
 */
const MEDIA = '/media/human-body/systems'
export const ORGANS = {
  brain: { label: 'Brain', system: 'Nervous', color: '#8b7cf6', image: `${MEDIA}/brain.jpg` },
  'spinal-cord': { label: 'Spinal Cord', system: 'Nervous', color: '#a99df8', image: `${MEDIA}/spinal-cord.jpg` },
  heart: { label: 'Heart', system: 'Circulatory', color: '#e5554f', image: `${MEDIA}/heart.jpg` },
  lungs: { label: 'Lungs', system: 'Respiratory', color: '#6cc3e6', image: `${MEDIA}/lungs.jpg` },
  stomach: { label: 'Stomach', system: 'Digestive', color: '#4fb47c', image: `${MEDIA}/stomach.jpg` },
  skin: { label: 'Skin', system: 'Integumentary', color: '#d6a44f', image: `${MEDIA}/skin.jpg` },
  // Module 7 (2026-12-06): Hero's muscular clip
  muscles: { label: 'Muscles', system: 'Muscular', color: '#e0803a', image: `${MEDIA}/muscular.jpg` },
  bones: { label: 'Bones', system: 'Skeletal', color: '#d8cdb4', image: `${MEDIA}/skeletal-b.jpg` },
}
const ORDER = Object.keys(ORGANS)
const pairKey = (a, b) => [a, b].sort().join('+')

function layout(ids) {
  const cx = 170
  const cy = 170
  const r = 118
  return Object.fromEntries(
    ids.map((id, i) => {
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / ids.length
      return [id, { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }]
    })
  )
}

export default function SystemWeb({ block, where }) {
  const { user, canSaveToVault } = useAuth()
  const promptId = block.promptId || 'system-web'
  const [extraNodes, setExtraNodes] = useState([])
  const [links, setLinks] = useState([]) // [{ a, b, how }]
  const [a, setA] = useState('')
  const [b, setB] = useState('')
  const [how, setHow] = useState('')
  const [status, setStatus] = useState(null) // loaded | saving | saved | error | guest | free
  const [dirty, setDirty] = useState(false)

  const nodes = useMemo(() => {
    const set = new Set([...(block.nodes || []), ...extraNodes])
    return ORDER.filter((id) => set.has(id))
  }, [block.nodes, extraNodes])
  const pos = useMemo(() => layout(nodes), [nodes])

  // Bring the scholar's latest web forward from earlier modules.
  useEffect(() => {
    if (!user) return
    let active = true
    fetchLatestVaultEntry(promptId)
      .then((entry) => {
        if (!active || !entry?.content?.links) return
        const saved = entry.content.links.filter((l) => ORGANS[l.a] && ORGANS[l.b])
        setExtraNodes([...new Set(saved.flatMap((l) => [l.a, l.b]))])
        setLinks(saved)
        if (saved.length) setStatus('loaded')
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [user, promptId])

  function tapNode(id) {
    if (!a || (a && b)) {
      setA(id)
      setB('')
    } else if (id !== a) {
      setB(id)
    } else {
      setA('')
    }
  }

  function addLink(e) {
    e.preventDefault()
    if (!a || !b || a === b || !how.trim()) return
    const key = pairKey(a, b)
    setLinks((prev) => [...prev.filter((l) => pairKey(l.a, l.b) !== key), { a, b, how: how.trim() }])
    setA('')
    setB('')
    setHow('')
    setDirty(true)
    if (status === 'saved') setStatus(null)
  }

  function removeLink(key) {
    setLinks((prev) => prev.filter((l) => pairKey(l.a, l.b) !== key))
    setDirty(true)
    if (status === 'saved') setStatus(null)
  }

  async function save() {
    if (!user) {
      setStatus('guest')
      return
    }
    if (!canSaveToVault) {
      setStatus('free')
      return
    }
    setStatus('saving')
    const summary = links.map((l) => `${ORGANS[l.a].label} and ${ORGANS[l.b].label}: ${l.how}`).join('\n')
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: promptId,
        tags: ['system-web'],
        content: {
          activity: 'System Web',
          prompt: `My System Web (${links.length} ${links.length === 1 ? 'connection' : 'connections'})`,
          response: summary,
          nodes,
          links,
        },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
    if (ok) setDirty(false)
  }

  const selectCls =
    'min-w-0 flex-1 rounded-sm border border-[var(--color-titanium)]/30 bg-[var(--color-onyx)] px-2 py-2 text-sm text-[var(--color-paper)] focus:border-[var(--color-gold)] focus:outline-none'

  return (
    <div className="rounded-sm border border-[var(--color-gold)]/35 bg-[var(--color-onyx-2)]/50 p-4 sm:p-5">
      {status === 'loaded' && (
        <p className="mb-3 text-sm text-[var(--color-gold)]">
          Your System Web from earlier modules is here. Add what you learned today.
        </p>
      )}

      <svg viewBox="0 0 340 340" className="mx-auto block w-full max-w-[340px]" role="group" aria-label="System Web">
        <defs>
          {nodes.map((id) => (
            <clipPath key={id} id={`sw-clip-${id}`}>
              <circle cx={pos[id].x} cy={pos[id].y} r="31" />
            </clipPath>
          ))}
        </defs>
        {links.map((l) => (
          <line
            key={pairKey(l.a, l.b)}
            x1={pos[l.a]?.x}
            y1={pos[l.a]?.y}
            x2={pos[l.b]?.x}
            y2={pos[l.b]?.y}
            stroke="var(--color-gold)"
            strokeWidth="2.5"
            strokeLinecap="round"
            opacity="0.85"
          />
        ))}
        {a && b && (
          <line x1={pos[a].x} y1={pos[a].y} x2={pos[b].x} y2={pos[b].y} stroke="var(--color-gold)" strokeWidth="2" strokeDasharray="5 5" />
        )}
        {nodes.map((id) => {
          const o = ORGANS[id]
          const p = pos[id]
          const selected = id === a || id === b
          return (
            <g
              key={id}
              role="button"
              tabIndex={0}
              aria-pressed={selected}
              aria-label={`${o.label}, ${o.system} system${selected ? ', selected' : ''}`}
              onClick={() => tapNode(id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  tapNode(id)
                }
              }}
              className="cursor-pointer outline-none [&:focus-visible>circle:last-of-type]:stroke-[var(--color-paper)]"
            >
              <circle cx={p.x} cy={p.y} r="31" fill={o.image ? '#0b1020' : o.color} opacity={o.image ? 1 : 0.85} />
              {o.image && (
                <image
                  href={o.image}
                  x={p.x - 31}
                  y={p.y - 31}
                  width="62"
                  height="62"
                  clipPath={`url(#sw-clip-${id})`}
                  preserveAspectRatio="xMidYMid slice"
                />
              )}
              <circle
                cx={p.x}
                cy={p.y}
                r={selected ? 35 : 32}
                fill="none"
                stroke={selected ? 'var(--color-gold)' : o.color}
                strokeWidth={selected ? 4 : 2.5}
              />
              <text
                x={p.x}
                y={p.y + 50}
                textAnchor="middle"
                className="fill-[var(--color-paper)] text-[12px]"
                style={{ fontFamily: 'var(--font-body)' }}
              >
                {o.label}
              </text>
            </g>
          )
        })}
      </svg>

      <form onSubmit={addLink} className="mt-4 space-y-2">
        <p className="text-xs text-[var(--color-titanium)]">Tap two organs, or pick them here, then write how they help each other.</p>
        <div className="flex items-center gap-2">
          <label className="sr-only" htmlFor="sw-a">
            First organ
          </label>
          <select id="sw-a" value={a} onChange={(e) => setA(e.target.value)} className={selectCls}>
            <option value="">Pick one</option>
            {nodes.map((id) => (
              <option key={id} value={id}>
                {ORGANS[id].label}
              </option>
            ))}
          </select>
          <span className="text-xs text-[var(--color-titanium)]">and</span>
          <label className="sr-only" htmlFor="sw-b">
            Second organ
          </label>
          <select id="sw-b" value={b} onChange={(e) => setB(e.target.value)} className={selectCls}>
            <option value="">Pick one</option>
            {nodes
              .filter((id) => id !== a)
              .map((id) => (
                <option key={id} value={id}>
                  {ORGANS[id].label}
                </option>
              ))}
          </select>
        </div>
        <label className="sr-only" htmlFor="sw-how">
          How do they help each other?
        </label>
        <input
          id="sw-how"
          value={how}
          onChange={(e) => setHow(e.target.value)}
          maxLength={200}
          placeholder={
            a && b ? `How do the ${ORGANS[a].label} and ${ORGANS[b].label} help each other?` : 'How do they help each other?'
          }
          className="w-full rounded-sm border border-[var(--color-titanium)]/30 bg-[var(--color-onyx)] p-2.5 text-sm text-[var(--color-paper)] placeholder:text-[var(--color-titanium)]/60 focus:border-[var(--color-gold)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={!a || !b || !how.trim()}
          className="rounded-sm border border-[var(--color-gold)]/60 px-4 py-2 text-sm text-[var(--color-gold)] hover:border-[var(--color-gold)] disabled:opacity-40"
        >
          Add connection
        </button>
      </form>

      {links.length > 0 && (
        <ul className="mt-5 space-y-2">
          {links.map((l) => {
            const key = pairKey(l.a, l.b)
            return (
              <li key={key} className="flex items-start justify-between gap-3 rounded-sm border border-[var(--color-titanium)]/20 p-3">
                <span className="text-sm leading-relaxed text-[var(--color-titanium)]">
                  <span className="text-[var(--color-paper)]">
                    {ORGANS[l.a].label} and {ORGANS[l.b].label}:
                  </span>{' '}
                  {l.how}
                </span>
                <button
                  type="button"
                  onClick={() => removeLink(key)}
                  aria-label={`Remove the ${ORGANS[l.a].label} and ${ORGANS[l.b].label} connection`}
                  className="shrink-0 text-xs text-[var(--color-titanium)]/70 hover:text-red-400"
                >
                  Remove
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-xs text-[var(--color-titanium)]">
          {status === 'saved' && 'Saved to your vault. Your web will be waiting in the next module.'}
          {status === 'error' && 'Your web could not be saved. Please try again.'}
          {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your web" className="" />}
          {!status && links.length > 0 && dirty && 'You have changes that are not saved yet.'}
        </p>
        <button
          type="button"
          onClick={save}
          disabled={!links.length || status === 'saving'}
          className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-medium text-[var(--color-ink-on-gold)] hover:bg-[var(--color-gold-bright)] disabled:opacity-40"
        >
          {status === 'saving' ? 'Saving...' : 'Save my System Web'}
        </button>
      </div>
    </div>
  )
}
