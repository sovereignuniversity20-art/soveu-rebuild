import { useCallback, useEffect, useRef, useState } from 'react'

import { baobab, pickPart, seasonAt, setLifted, setSeason, setSeasonPlaying, subscribe } from './baobabState'
import { PARTS } from './baobabParts'
import { usePrefersReducedMotion } from '../MediaBlocks'

/**
 * The baobab's controls (2026-12-12), like the orrery's: a Season dial, a
 * button to lift the soil layers, and a list of the parts (the keyboard and
 * screen reader route to the same cards the dots open). Wording is DRAFT
 * for Hero. The card is sealed (contain, no blur, fixed-height lines) so it
 * cannot shake the Almanac-style sideways bookcase on iPhone.
 */
const SEEN_KEY = 'soveu-baobab-touched'
const GOLD_BTN =
  'rounded-full bg-[#d9b46a] px-4 py-2 text-sm font-semibold text-[#14102a] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9b46a]'
const LINE_BTN =
  'whitespace-nowrap rounded-full border border-[#d9b46a]/60 px-3 py-1.5 text-xs font-semibold text-[#f1dcae] hover:border-[#d9b46a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9b46a]'

function PartCard({ id, onClose }) {
  const part = PARTS.find((p) => p.id === id)
  const closeRef = useRef(null)
  useEffect(() => {
    const back = document.activeElement
    closeRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      back?.focus?.()
    }
  }, [onClose])
  if (!part) return null
  return (
    // 2026-12-15 (Hero): the card no longer sits over the tree. On a laptop
    // or desktop it opens in the open space to the left of the tree, with no
    // dimming layer; on a phone it is a short sheet along the bottom.
    <div
      role="dialog"
      aria-labelledby="baobab-card-title"
      className="fixed inset-x-3 bottom-3 z-[130] max-h-[40vh] overflow-y-auto rounded-md border border-[#d9b46a]/60 bg-[#0e0c22]/95 p-4 text-sm text-[var(--color-paper)] shadow-[0_20px_60px_rgba(0,0,0,0.7)] md:text-base md:inset-x-auto md:bottom-auto md:left-6 md:top-[22%] md:max-h-[68vh] md:w-[min(24rem,calc(50vw-13rem))] md:p-6"
    >
      <div>
        <h2 id="baobab-card-title" className="font-serif text-xl md:text-2xl">
          {part.name}
        </h2>
        {part.detail && <p className="mt-1 text-sm text-[#f1dcae]">{part.detail}</p>}
        {part.text.map((t, i) => (
          <p key={i} className="mt-3 leading-relaxed">
            {t}
          </p>
        ))}
        {part.sources.length > 0 && (
          <p className="mt-4 text-xs leading-relaxed text-[#f1dcae]/80">
            Sources:{' '}
            {part.sources.map((s, i) => (
              <span key={s.url}>
                {i > 0 && '; '}
                <a href={s.url} target="_blank" rel="noreferrer" className="text-[#f3c46b] underline">
                  {s.label}
                </a>
              </span>
            ))}
          </p>
        )}
        <button ref={closeRef} type="button" onClick={onClose} className={`${LINE_BTN} mt-5`}>
          Close
        </button>
      </div>
    </div>
  )
}

export default function BaobabPanel() {
  const still = usePrefersReducedMotion()
  const [season, setS] = useState(baobab.season)
  const [playing, setPlay] = useState(baobab.playing)
  const [lifted, setLift] = useState(baobab.lifted)
  const [picked, setPicked] = useState(null)
  const [open, setOpen] = useState(false) // phones start with the card folded so it does not cover the tree
  const [hint, setHint] = useState(() => {
    try {
      return localStorage.getItem(SEEN_KEY) !== '1'
    } catch {
      return true
    }
  })

  useEffect(() => {
    let lastPaint = 0
    return subscribe((s) => {
      const now = performance.now()
      setPicked(s.picked)
      setPlay(s.playing)
      setLift(s.lifted)
      if (now - lastPaint < 120 && s.playing) return
      lastPaint = now
      setS(s.season)
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const touched = () => {
    if (!hint) return
    setHint(false)
    try {
      localStorage.setItem(SEEN_KEY, '1')
    } catch {
      /* fine */
    }
  }
  const closeCard = useCallback(() => pickPart(null), [])
  const now = seasonAt(season)

  return (
    <>
      {hint && (
        <div className="pointer-events-none absolute left-1/2 top-[30%] z-10 -translate-x-1/2">
          <span className="nav-arrow-active block rounded-full border border-[#d9b46a] bg-[#0b0a14]/80 px-4 py-1.5 text-sm text-[#f1dcae] [--nav-arrow:#f3c46b]">Tap the glowing dots</span>
        </div>
      )}
      <section
        aria-label="Baobab controls"
        className="absolute right-3 top-14 z-10 w-[13.5rem] rounded-md border border-[#d9b46a]/60 bg-[#0b0a14]/90 p-2.5 text-[var(--color-paper)] tabular-nums md:right-6 md:top-5 md:w-[15rem] md:p-3"
        style={{ contain: 'layout paint style' }}
      >
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center justify-between gap-2 text-left md:pointer-events-none">
          <span className="min-w-0">
            <span className="block text-[11px] uppercase tracking-[0.2em] text-[#f3c46b]">The season</span>
            <span className="block h-6 overflow-hidden whitespace-nowrap font-serif text-lg leading-tight md:h-7 md:text-xl">{now.name}</span>
          </span>
          <span aria-hidden="true" className="text-[#f3c46b] md:hidden">
            {open ? '\u2212' : '+'}
          </span>
        </button>
        <div className={`${open ? 'block' : 'hidden'} md:block`}>
          <p className="h-8 overflow-hidden text-xs leading-snug text-[#f1dcae]/80">{now.text}</p>
          <label className="mt-1 block">
            <span className="sr-only">Season dial</span>
            <input
              type="range"
              min="0"
              max="999"
              step="1"
              value={Math.round(season * 1000)}
              aria-valuetext={now.name}
              onChange={(e) => {
                touched()
                setSeason(Number(e.target.value) / 1000)
              }}
              className="h-6 w-full cursor-pointer accent-[#f3c46b]"
            />
          </label>
          <div className="mt-1 flex items-center gap-2">
            {!still && (
              <button type="button" onClick={() => setSeasonPlaying(!playing)} className={LINE_BTN}>
                {playing ? 'Pause' : 'Play year'}
              </button>
            )}
            <button
              type="button"
              aria-pressed={lifted}
              onClick={() => {
                touched()
                setLifted(!lifted)
              }}
              className={LINE_BTN}
            >
              {lifted ? 'Lower layers' : 'Lift layers'}
            </button>
          </div>
          <label className="mt-2 hidden text-xs text-[#f1dcae]/80 md:block">
            <span className="sr-only">Learn about a part</span>
            <select
              defaultValue=""
              onChange={(e) => {
                if (e.target.value) {
                  touched()
                  pickPart(e.target.value)
                }
                e.target.value = ''
              }}
              className="w-full rounded border border-[#d9b46a]/40 bg-[#14102a] px-2 py-1 text-xs text-[#f1dcae]"
            >
              <option value="">Learn about a part</option>
              {PARTS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <p className="mt-2 hidden text-[10px] leading-snug text-[#f1dcae]/60 md:block">The timing of the rains is different in different places. This is an illustration.</p>
        </div>
      </section>
      {picked && <PartCard id={picked} onClose={closeCard} />}
    </>
  )
}
