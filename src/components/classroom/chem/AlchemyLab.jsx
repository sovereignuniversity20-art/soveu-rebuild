import { useEffect, useRef, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Alchemy Lab (2026-12-09), Chemistry Module 3, the safe version of the
 * base44 lab. Tap atoms to put them on the bench, then Combine. If the
 * atoms make a real, everyday substance, it snaps together with a glow and
 * joins the scholar's collection; if not, the lab says so. The collection
 * saves to the Portfolio as one activity.
 *
 * { type: 'alchemylab', title, hint, promptId, atoms: [{ symbol, name, color }],
 *   recipes: [{ id, atoms: { H: 2, O: 1 }, name, formula, about }],
 *   labels: { bench, empty, combine, clear, made, noMatch, collection, of, save, saved, error } }
 */
function count(bench) {
  const c = {}
  bench.forEach((s) => (c[s] = (c[s] || 0) + 1))
  return c
}
function same(a, b) {
  const ka = Object.keys(a)
  return ka.length === Object.keys(b).length && ka.every((k) => a[k] === b[k])
}

export default function AlchemyLab({ block, Inline, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const atoms = block.atoms || []
  const recipes = block.recipes || []
  const color = Object.fromEntries(atoms.map((a) => [a.symbol, a.color]))
  const [bench, setBench] = useState([])
  const [result, setResult] = useState(null) // recipe | 'none'
  const [made, setMade] = useState([])
  const [status, setStatus] = useState(null)
  const benchRef = useRef(null)
  const dragRef = useRef(null)
  const [ghost, setGhost] = useState(null) // { symbol, x, y, over }

  const overBench = (x, y) => {
    const r = benchRef.current?.getBoundingClientRect()
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
  }
  useEffect(() => {
    if (!ghost) return
    const move = (e) => {
      const d = dragRef.current
      if (!d) return
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) d.moved = true
      if (d.moved) setGhost({ symbol: d.symbol, x: e.clientX, y: e.clientY, over: overBench(e.clientX, e.clientY) })
    }
    const up = (e) => {
      const d = dragRef.current
      if (d?.moved && overBench(e.clientX, e.clientY)) add(d.symbol)
      setGhost(null)
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  })
  const startDrag = (e, symbol) => {
    dragRef.current = { symbol, x0: e.clientX, y0: e.clientY, moved: false }
    setGhost({ symbol, x: e.clientX, y: e.clientY, over: false, hidden: true })
  }
  const tap = (symbol) => {
    if (dragRef.current?.moved) {
      dragRef.current = null
      return
    }
    add(symbol)
  }

  const add = (s) => {
    if (bench.length >= 6) return
    setResult(null)
    setBench((b) => [...b, s])
  }
  const combine = () => {
    const c = count(bench)
    const hit = recipes.find((r) => same(r.atoms, c))
    setResult(hit || 'none')
    if (hit && !made.includes(hit.id)) setMade((m) => [...m, hit.id])
  }
  const clear = () => {
    setBench([])
    setResult(null)
  }

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const names = recipes.filter((r) => made.includes(r.id)).map((r) => `${r.name} (${r.formula})`)
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['alchemy-lab'],
        content: { activity: block.title, prompt: `${block.title}: made ${made.length} of ${recipes.length} substances`, response: names.join('\n') },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  const hit = result && result !== 'none' ? result : null

  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      {block.hint && <p className="mt-1 text-base text-[var(--color-titanium)]">{block.hint}</p>}

      <div className="mt-4 flex flex-wrap gap-2">
        {atoms.map((a) => (
          <button
            key={a.symbol}
            type="button"
            onClick={() => tap(a.symbol)}
            onPointerDown={(e) => startDrag(e, a.symbol)}
            aria-label={`Add ${a.name}`}
            className="flex h-14 w-14 touch-none select-none flex-col items-center justify-center rounded-full text-lg font-bold text-[#14110c] transition-transform active:scale-95"
            style={{ background: a.color, boxShadow: `0 0 10px ${a.color}66` }}
          >
            {a.symbol}
            <span className="text-[8px] font-normal">{a.name}</span>
          </button>
        ))}
      </div>

      <div
        ref={benchRef}
        className={`mt-4 rounded-sm border border-dashed bg-[#0c0a1c] p-4 transition-colors ${ghost?.over ? 'border-[var(--color-gold)]' : 'border-[var(--color-gold)]/40'}`}
        aria-live="polite"
      >
        <p className="text-xs uppercase tracking-[0.14em] text-[var(--color-gold)]">{L.bench}</p>
        <div className={`mt-3 flex min-h-[3.5rem] flex-wrap items-center gap-1.5 transition-all duration-500 ${hit ? 'justify-center' : ''}`}>
          {bench.length === 0 && <span className="text-sm text-[var(--color-titanium)]">{L.empty}</span>}
          {bench.map((s, i) => (
            <span
              key={i}
              className="flex h-11 w-11 items-center justify-center rounded-full text-base font-bold text-[#14110c] transition-all duration-500"
              style={{ background: color[s], marginLeft: hit && i > 0 ? -10 : 0, boxShadow: hit ? '0 0 22px rgba(243,196,107,0.8)' : 'none' }}
            >
              {s}
            </span>
          ))}
        </div>
        {hit && (
          <div className="mt-3 text-base text-[var(--color-paper)]/90">
            <p className="font-display text-2xl text-[var(--color-gold)]">
              {L.made} {hit.name} ({hit.formula})
            </p>
            {L.feedback && <p className="mt-1 text-[var(--color-gold)]/90">{L.feedback}</p>}
            <p className="mt-1">
              <Inline text={hit.about} />
            </p>
          </div>
        )}
        {result === 'none' && <p className="mt-3 text-base text-[var(--color-paper)]/90">{L.noMatch}</p>}
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={combine}
          disabled={bench.length < 2}
          className="rounded-sm bg-[var(--color-gold)] px-4 py-2 text-sm font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40"
        >
          {L.combine}
        </button>
        <button type="button" onClick={clear} className="rounded-sm border border-[var(--color-gold)]/40 px-4 py-2 text-sm font-semibold text-[var(--color-paper)]">
          {L.clear}
        </button>
      </div>

      <div className="mt-5 border-t border-[var(--color-gold)]/20 pt-4">
        <p className="text-sm text-[var(--color-titanium)]">
          {L.collection}: {made.length} {L.of} {recipes.length}
        </p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {recipes.map((r) => (
            <li
              key={r.id}
              className={`rounded-sm border px-2.5 py-1 text-sm ${made.includes(r.id) ? 'border-[var(--color-gold)] text-[var(--color-paper)]' : 'border-[var(--color-titanium)]/20 text-[var(--color-titanium)]/50'}`}
            >
              {made.includes(r.id) ? `${r.name} (${r.formula})` : '?'}
            </li>
          ))}
        </ul>
        {made.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={save}
              disabled={status === 'saving' || status === 'saved'}
              className="rounded-sm border border-[var(--color-gold)]/60 px-4 py-2 text-sm font-semibold text-[var(--color-paper)]"
            >
              {status === 'saved' ? L.saved : L.save}
            </button>
            {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
            {status === 'error' && <span className="text-sm text-[var(--color-titanium)]">{L.error}</span>}
            {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your collection" className="text-sm text-[var(--color-titanium)]" />}
          </div>
        )}
      </div>
      {ghost && !ghost.hidden && (
        <span
          aria-hidden="true"
          className="pointer-events-none fixed z-50 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full text-base font-bold text-[#14110c]"
          style={{ left: ghost.x, top: ghost.y, background: color[ghost.symbol], boxShadow: '0 0 18px rgba(243,196,107,0.7)' }}
        >
          {ghost.symbol}
        </span>
      )}
    </section>
  )
}
