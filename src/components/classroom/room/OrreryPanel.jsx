import { useCallback, useEffect, useRef, useState } from 'react'

import { useAuth } from '../../../lib/AuthContext'
import { saveVaultEntry } from '../../../lib/vault'
import SavedToPortfolio from '../../vault/SavedToPortfolio'
import VaultNote from '../../vault/VaultNote'
import NavArrow from '../../ui/NavArrow'
import { PLANETS, clock, clockDate, onPick, resetToToday, setPlaying, stepBy, subscribe } from './orreryClock'

/**
 * The orrery's controls (2026-12-12): the date the orrery shows, buttons to
 * move time (the keyboard and screen reader route, and the way to move it
 * with reduced motion), planet cards, and three missions that turn spinning
 * into learning. Missions save to the Portfolio. Wording is DRAFT for Hero.
 */

const SPUN_KEY = 'soveu-orrery-spun'

const MISSIONS = [
  {
    question: 'Spin forward exactly one Earth year (watch the date). How many times did Mercury go around the Sun?',
    options: ['About 1', 'About 2', 'About 4', 'About 8'],
    answer: 'About 4',
    why: "Mercury's year is only 88 Earth days, so it goes around about 4 times while Earth goes around once.",
  },
  {
    question: 'Watch Earth (blue) and Mars (red). A gold line appears when they line up on the same side of the Sun. About how long until they line up again?',
    options: ['About 1 year', 'About 2 years and 2 months', 'About 5 years'],
    answer: 'About 2 years and 2 months',
    why: 'About every 26 months, Earth catches up to Mars and passes between it and the Sun. That is when Mars looks brightest in our sky.',
  },
  {
    question: 'Why does Mercury have the shortest year?',
    options: ['It is the smallest planet', 'It is closest to the Sun, so its path is shortest and it moves fastest', 'It spins the fastest'],
    answer: 'It is closest to the Sun, so its path is shortest and it moves fastest',
    why: 'Planets closer to the Sun travel shorter paths and move faster. The farther out a planet is, the longer its year.',
  },
]

const KEPLER = [
  ['Mercury', '0.39', '0.24'],
  ['Venus', '0.72', '0.62'],
  ['Earth', '1.00', '1.00'],
  ['Mars', '1.52', '1.88'],
]

function useDialog(onClose) {
  const firstRef = useRef(null)
  useEffect(() => {
    const back = document.activeElement
    firstRef.current?.focus()
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      back?.focus?.()
    }
  }, [onClose])
  return firstRef
}

const SHEET = 'relative max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-md border border-[#d9b46a]/60 bg-[#0e0c22]/95 p-6 text-[var(--color-paper)] shadow-[0_20px_60px_rgba(0,0,0,0.7)]'
const GOLD_BTN =
  'rounded-full bg-[#d9b46a] px-4 py-2 text-sm font-semibold text-[#14102a] hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9b46a]'
const LINE_BTN =
  'rounded-full border border-[#d9b46a]/60 px-4 py-2 text-sm text-[#f1dcae] hover:border-[#d9b46a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d9b46a]'

function PlanetCard({ planetKey, onClose }) {
  const p = PLANETS.find((x) => x.key === planetKey)
  const closeRef = useDialog(onClose)
  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="planet-card-title" className={SHEET} onClick={(e) => e.stopPropagation()}>
        <h2 id="planet-card-title" className="font-serif text-2xl">
          {p.name}
        </h2>
        <p className="mt-2 text-sm text-[#f1dcae]">One year: {p.year}</p>
        <p className="mt-3 leading-relaxed">{p.fact}</p>
        <button ref={closeRef} type="button" onClick={onClose} className={`${LINE_BTN} mt-5`}>
          Close
        </button>
      </div>
    </div>
  )
}

function Missions({ onClose }) {
  const { user, canSaveToVault } = useAuth()
  const [chosen, setChosen] = useState({})
  const [status, setStatus] = useState(null)
  const closeRef = useDialog(onClose)
  const done = MISSIONS.every((_, i) => chosen[i])

  async function save() {
    if (!user) return setStatus('guest')
    if (!canSaveToVault) return setStatus('free')
    setStatus('saving')
    const answers = MISSIONS.map((m, i) => ({ question: m.question, chosen: chosen[i], correct: chosen[i] === m.answer }))
    const { ok } = await saveVaultEntry(
      {
        source_app: 'soveu-classroom',
        module_id: null,
        entry_type: 'quiz',
        prompt_id: 'orrery-missions',
        tags: ['orrery'],
        content: { prompt: 'Orrery missions', answers, score: answers.filter((a) => a.correct).length, total: answers.length },
        vault_version: '1.0',
        client_timestamp: new Date().toISOString(),
      },
      { classSlug: 'ancient-astrologers-almanac' }
    )
    setStatus(ok ? 'saved' : 'error')
  }

  return (
    <section
      aria-labelledby="missions-title"
      className="absolute inset-x-3 bottom-3 z-30 max-h-[50%] overflow-y-auto rounded-md border border-[#d9b46a]/60 bg-[#0e0c22]/95 p-5 text-[var(--color-paper)] shadow-[0_20px_60px_rgba(0,0,0,0.7)] md:bottom-auto md:left-6 md:right-auto md:top-16 md:max-h-[80%] md:w-[24rem]"
    >
      <div>
        <div className="flex items-start justify-between gap-4">
          <h2 id="missions-title" className="font-serif text-2xl">
            Orrery missions
          </h2>
          <button ref={closeRef} type="button" onClick={onClose} className={LINE_BTN}>
            Close
          </button>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-[#f1dcae]">Spin the orrery to find each answer. You can keep these missions open while you spin.</p>
        <ol className="mt-5 space-y-6">
          {MISSIONS.map((m, i) => (
            <li key={i}>
              <p className="font-semibold leading-snug">
                {i + 1}. {m.question}
              </p>
              <div role="radiogroup" aria-label={`Mission ${i + 1}`} className="mt-2 flex flex-col gap-2">
                {m.options.map((o) => {
                  const on = chosen[i] === o
                  return (
                    <button
                      key={o}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setChosen((c) => ({ ...c, [i]: o }))}
                      className={`rounded-md border px-3 py-2 text-left text-sm ${on ? 'border-[#d9b46a] bg-[#d9b46a]/15' : 'border-white/15 hover:border-[#d9b46a]/60'}`}
                    >
                      {o}
                    </button>
                  )
                })}
              </div>
              {chosen[i] && (
                <p aria-live="polite" className={`mt-2 text-sm leading-relaxed ${chosen[i] === m.answer ? 'text-[#9fe0a8]' : 'text-[#ffc2a8]'}`}>
                  {chosen[i] === m.answer ? 'Yes. ' : 'Not quite. '}
                  {m.why}
                </p>
              )}
            </li>
          ))}
        </ol>

        <details className="mt-6 rounded-md border border-white/15 p-4">
          <summary className="cursor-pointer font-semibold">Deep Dive: the pattern Kepler found</summary>
          <p className="mt-3 text-sm leading-relaxed">
            Distance is in AU (1 AU is Earth&apos;s distance from the Sun) and a year is in Earth years. Square each year and cube each distance: for every planet the two numbers come out about the
            same. Johannes Kepler found this pattern in 1619. It is called his third law.
          </p>
          <table className="mt-3 w-full text-left text-sm">
            <thead>
              <tr className="text-[#f1dcae]">
                <th className="py-1 font-semibold">Planet</th>
                <th className="py-1 font-semibold">Distance (AU)</th>
                <th className="py-1 font-semibold">Year (Earth years)</th>
              </tr>
            </thead>
            <tbody>
              {KEPLER.map(([n, a, t]) => (
                <tr key={n} className="border-t border-white/10">
                  <td className="py-1">{n}</td>
                  <td className="py-1">{a}</td>
                  <td className="py-1">{t}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-sm">Try Mars: 1.52 × 1.52 × 1.52 is about 3.5, and 1.88 × 1.88 is about 3.5 too.</p>
        </details>

        <p className="mt-5 text-sm leading-relaxed text-[#f1dcae]">
          Benjamin Banneker did this kind of prediction by hand. His almanacs told readers where the Sun, Moon and planets would be on dates in the coming year.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button type="button" onClick={save} disabled={!done || status === 'saving' || status === 'saved'} className={`${GOLD_BTN} disabled:opacity-50`}>
            {status === 'saved' ? 'Saved' : 'Save to my Portfolio'}
          </button>
          {status === 'saved' && <SavedToPortfolio className="text-sm text-[#f1dcae]" />}
          {status === 'error' && <span className="text-sm text-[#ffc2a8]">That could not be saved. Please try again.</span>}
          {(status === 'guest' || status === 'free') && <VaultNote kind={status} what="your missions" className="text-sm text-[#f1dcae]" />}
        </div>
      </div>
    </section>
  )
}

export default function OrreryPanel() {
  const [date, setDate] = useState(() => clockDate())
  const [offset, setOffset] = useState(0)
  const [playing, setPlay] = useState(true)
  const [planetKey, setPlanetKey] = useState(null)
  const [missions, setMissions] = useState(false)
  const [hint, setHint] = useState(() => {
    try {
      return localStorage.getItem(SPUN_KEY) !== '1'
    } catch {
      return true
    }
  })

  useEffect(() => {
    let lastPaint = 0
    const off = subscribe((s) => {
      const now = performance.now()
      if (now - lastPaint < 120) return
      lastPaint = now
      setDate(clockDate(s))
      setOffset(Math.round(s.offset))
      if (s.spun && hint) {
        setHint(false)
        try {
          localStorage.setItem(SPUN_KEY, '1')
        } catch {
          /* fine */
        }
      }
    })
    const offPick = onPick((key) => setPlanetKey(key))
    return () => {
      off()
      offPick()
    }
  }, [hint])

  const toggle = () => {
    const next = !clock.playing
    setPlaying(next)
    setPlay(next)
  }
  const closePlanet = useCallback(() => setPlanetKey(null), [])
  const closeMissions = useCallback(() => setMissions(false), [])
  const dateText = date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  const from = offset === 0 ? 'Today' : `${offset > 0 ? '+' : ''}${offset.toLocaleString()} days from today`

  return (
    <>
      {hint && (
        <div className="pointer-events-none absolute left-1/2 top-[36%] z-10 -translate-x-1/2">
          <span className="nav-arrow-active block rounded-full border border-[#d9b46a] bg-[#0b0a14]/80 px-4 py-1.5 text-sm text-[#f1dcae] [--nav-arrow:#f3c46b]">Spin me</span>
        </div>
      )}
      <section
        aria-label="Orrery controls"
        // 2026-12-12 (Hero: the whole Almanac bookcase shook): the date
        // text changed width several times a second, and with a blur behind
        // it iPhone browsers re-laid out and re-snapped the whole sideways
        // track. The card is now sealed off (contain), the numbers keep a
        // fixed width, and the blur is gone.
        className="absolute right-3 top-14 z-10 w-[14.5rem] rounded-md border border-[#d9b46a]/60 bg-[#0b0a14]/90 p-2.5 text-[var(--color-paper)] tabular-nums md:right-6 md:top-5 md:w-[15rem] md:p-3"
        style={{ contain: 'layout paint style' }}
      >
        <p className="text-[11px] uppercase tracking-[0.2em] text-[#f3c46b]">The orrery shows</p>
        <p className="h-6 overflow-hidden whitespace-nowrap font-serif text-lg leading-tight md:h-7 md:text-xl">{dateText}</p>
        <p className="h-4 overflow-hidden whitespace-nowrap text-xs text-[#f1dcae]/80">{from}</p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <NavArrow dir="left" size="sm" active={false} label="Back 30 days" onClick={() => stepBy(-30)} color="#f3c46b" />
          <button type="button" onClick={toggle} className="rounded-full border border-[#d9b46a]/60 px-2.5 py-1.5 text-xs font-semibold text-[#f1dcae] hover:border-[#d9b46a]">
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={resetToToday} className="rounded-full border border-[#d9b46a]/60 px-2.5 py-1.5 text-xs font-semibold text-[#f1dcae] hover:border-[#d9b46a]">
            Today
          </button>
          <NavArrow dir="right" size="sm" active={false} label="Forward 30 days" onClick={() => stepBy(30)} color="#f3c46b" />
        </div>
        <p className="mt-2 hidden text-xs leading-snug text-[#f1dcae]/80 md:block">Drag the orrery to spin time. Tap a planet to learn about it.</p>
        <label className="mt-2 hidden text-xs text-[#f1dcae]/80 md:block">
          <span className="sr-only">Learn about a planet</span>
          <select
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) setPlanetKey(e.target.value)
              e.target.value = ''
            }}
            className="mt-1 w-full rounded border border-[#d9b46a]/40 bg-[#14102a] px-2 py-1 text-xs text-[#f1dcae]"
          >
            <option value="">Learn about a planet</option>
            {PLANETS.map((p) => (
              <option key={p.key} value={p.key}>
                {p.name}
              </option>
            ))}
          </select>
        </label>
        <button type="button" onClick={() => setMissions(true)} className={`${GOLD_BTN} mt-3 w-full`}>
          Orrery missions
        </button>
        <p className="mt-2 text-[10px] leading-snug text-[#f1dcae]/60">Times are true. Sizes and distances are not to scale.</p>
      </section>
      {planetKey && <PlanetCard planetKey={planetKey} onClose={closePlanet} />}
      {missions && <Missions onClose={closeMissions} />}
    </>
  )
}
