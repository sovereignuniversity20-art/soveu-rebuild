import { useEffect, useRef, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { setProgress } from '../../../lib/moduleProgress'
import { saveVaultEntry } from '../../../lib/vault'
import VaultNote from '../../vault/VaultNote'
import SavedToPortfolio from '../../vault/SavedToPortfolio'

/**
 * Collision sort (2026-12-11), Chemistry Module 8, base44 Screen 3:
 * "Drag or tap each scenario into: Effective Collision / Ineffective
 * Collision." Drag a card onto a bin, or tap a card then tap a bin
 * (keyboard works the same way). Check shows why under each card that is right (a red card keeps its why hidden so the answer is not given away). Getting
 * every card right sets the `sorted` flag toward the module's badge.
 *
 * { type: 'collisionsort', title, promptId, progressKey,
 *   bins: { effective, ineffective }, items: [{ id, text, answer: 'effective'|'ineffective', why }],
 *   labels: { hint, check, feedback, tryAgain, save, saved, error } }
 */
export default function CollisionSort({ block, Inline, where = {} }) {
  const { user, canSaveToVault } = useAuth()
  const L = block.labels || {}
  const B = block.bins || {}
  const items = block.items || []
  const [placed, setPlaced] = useState({}) // id -> bin
  const [held, setHeld] = useState(null)
  const [checked, setChecked] = useState(false)
  const [status, setStatus] = useState(null)
  const binRefs = { effective: useRef(null), ineffective: useRef(null) }
  const dragRef = useRef(null)
  const [ghost, setGhost] = useState(null)

  const right = items.filter((it) => placed[it.id] === it.answer).length
  const allPlaced = items.every((it) => placed[it.id])
  const allRight = checked && right === items.length

  useEffect(() => {
    if (allRight && block.progressKey) setProgress(block.progressKey, 'sorted')
  }, [allRight, block.progressKey])

  const binAt = (x, y) =>
    Object.keys(binRefs).find((k) => {
      const r = binRefs[k].current?.getBoundingClientRect()
      return r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom
    })
  useEffect(() => {
    if (!ghost) return
    const move = (e) => {
      const d = dragRef.current
      if (!d) return
      if (Math.hypot(e.clientX - d.x0, e.clientY - d.y0) > 8) d.moved = true
      if (d.moved) setGhost({ id: d.id, x: e.clientX, y: e.clientY, over: binAt(e.clientX, e.clientY) })
    }
    const up = (e) => {
      const d = dragRef.current
      if (d?.moved) {
        const bin = binAt(e.clientX, e.clientY)
        if (bin) put(d.id, bin)
      }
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
  const put = (id, bin) => {
    setChecked(false)
    setStatus(null)
    setPlaced((p) => ({ ...p, [id]: bin }))
    setHeld(null)
  }
  const tapCard = (id) => {
    if (dragRef.current?.moved) {
      dragRef.current = null
      return
    }
    setHeld((h) => (h === id ? null : id))
  }

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'activity',
        prompt_id: block.promptId,
        tags: ['collision-sort'],
        content: { activity: block.title, prompt: block.title, response: `${right} of ${items.length} sorted correctly\n` + items.map((it) => `${it.text}: ${B[placed[it.id]] || '-'}`).join('\n') },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      where
    )
    setStatus(ok ? 'saved' : 'error')
  }

  const card = (it) => {
    const ok = checked && placed[it.id] === it.answer
    const bad = checked && placed[it.id] && placed[it.id] !== it.answer
    return (
      <li key={it.id}>
        <button
          type="button"
          aria-pressed={held === it.id}
          onPointerDown={(e) => {
            dragRef.current = { id: it.id, x0: e.clientX, y0: e.clientY, moved: false }
            setGhost({ id: it.id, x: e.clientX, y: e.clientY, hidden: true })
          }}
          onClick={() => tapCard(it.id)}
          className={`w-full touch-none select-none rounded-sm border px-3 py-2.5 text-left text-base ${
            held === it.id
              ? 'border-[var(--color-gold)] bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]'
              : ok
                ? 'border-[var(--color-gold)] bg-[var(--color-gold)]/15 text-[var(--color-paper)] shadow-[0_0_14px_rgba(232,200,121,0.35)]'
                : bad
                  ? 'border-[#c4402b] bg-[#c4402b]/10 text-[var(--color-paper)]'
                  : 'border-[var(--color-gold)]/40 bg-[#0e0c2a]/70 text-[var(--color-paper)]'
          }`}
        >
          {it.text}
        </button>
        {checked && ok && (
          <p className="mt-1 pl-2 text-sm leading-relaxed text-[var(--color-paper)]/80">
            <Inline text={it.why} />
          </p>
        )}
      </li>
    )
  }

  const bin = (key) => (
    <div
      ref={binRefs[key]}
      role="group"
      aria-label={B[key]}
      className={`rounded-sm border-2 border-dashed p-3 ${ghost?.over === key || held ? 'border-[var(--color-gold)]' : 'border-[var(--color-gold)]/35'} ${key === 'effective' ? 'bg-[#d4a574]/5' : 'bg-[#5b6fa8]/5'}`}
    >
      <button type="button" disabled={!held} onClick={() => held && put(held, key)} className="mb-2 w-full text-left font-display text-xl text-[var(--color-gold)] disabled:cursor-default">
        {B[key]}
      </button>
      <ul className="grid gap-2">{items.filter((it) => placed[it.id] === key).map(card)}</ul>
    </div>
  )

  const loose = items.filter((it) => !placed[it.id])
  return (
    <section aria-label={block.title} className="my-8 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/70 p-5">
      {block.title && <h3 className="font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <p className="mt-1 text-base text-[var(--color-paper)]/90">{L.hint}</p>
      {loose.length > 0 && <ul className="mt-3 grid gap-2">{loose.map(card)}</ul>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {bin('effective')}
        {bin('ineffective')}
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!allRight && (
          <button
            type="button"
            disabled={!allPlaced}
            onClick={() => setChecked(true)}
            className="rounded-sm bg-[var(--color-gold)] px-5 py-2.5 text-base font-semibold text-[var(--color-ink-on-gold)] disabled:opacity-40"
          >
            {L.check}
          </button>
        )}
        {checked && !allRight && <span className="text-base text-[var(--color-paper)]">{(L.tryAgain || '').replace('{n}', right).replace('{total}', items.length)}</span>}
      </div>
      {allRight && (
        <div className="mt-4 rounded-sm border border-[var(--color-gold)]/50 bg-[#0e0c2a]/80 p-4">
          <p className="whitespace-pre-line font-display text-2xl text-[var(--color-gold)]">{L.feedback}</p>
          <button
            type="button"
            onClick={save}
            disabled={status === 'saving' || status === 'saved'}
            className="mt-4 rounded-sm border border-[var(--color-gold)]/60 px-4 py-2 text-base font-semibold text-[var(--color-paper)] disabled:opacity-40"
          >
            {status === 'saved' ? L.saved : L.save}
          </button>
          {status === 'saved' && <SavedToPortfolio className="basis-full text-sm text-[var(--color-titanium)]" />}
          {status === 'error' && <p className="mt-2 text-sm text-[#e0553d]">{L.error}</p>}
          {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your sort" className="mt-2 text-sm text-[var(--color-titanium)]" />}
        </div>
      )}
      {ghost && !ghost.hidden && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed z-50 max-w-[70vw] -translate-x-1/2 -translate-y-1/2 rounded-sm bg-[var(--color-gold)] px-3 py-2 text-sm font-semibold text-[var(--color-ink-on-gold)] shadow-[0_0_18px_rgba(243,196,107,0.7)]"
          style={{ left: ghost.x, top: ghost.y }}
        >
          {items.find((i) => i.id === ghost.id)?.text}
        </div>
      )}
    </section>
  )
}
