import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { BrassPin } from './PortfolioCover'

/**
 * The Portfolio's two dialogs (2026-12-12): a badge card (how to earn it)
 * and the guide. Both are real dialogs: focus moves in, Escape closes, and
 * focus goes back to what opened them. Wording is DRAFT for Hero's approval.
 */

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

const SHEET = 'relative w-full max-w-md rounded-md p-6 text-[#2b1d10] shadow-[0_20px_60px_rgba(0,0,0,0.7)]'
const PAPER = { background: 'linear-gradient(#f6eedb, #ecdfc0)', boxShadow: 'inset 0 0 0 1px rgba(90,60,20,0.25), 0 20px 60px rgba(0,0,0,0.7)' }
const BTN = 'rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7a3d14]'

export function BadgeCard({ badge, earned, onClose }) {
  const closeRef = useDialog(onClose)
  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-labelledby="badge-card-title" className={SHEET} style={PAPER} onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-4">
          <BrassPin name={badge.name} earned={earned} className="h-20 w-20 shrink-0" />
          <div>
            <p className="text-xs uppercase tracking-[0.12em] text-[#7a5530]">{earned ? 'Badge earned' : 'Not earned yet'}</p>
            <h2 id="badge-card-title" className="font-serif text-2xl leading-tight">
              {badge.name}
            </h2>
            <p className="text-sm text-[#5a4026]">
              {badge.classTitle}, Module {badge.module}
            </p>
          </div>
        </div>
        <p className="mt-4 text-sm leading-relaxed">{badge.meaning}</p>
        <h3 className="mt-4 text-sm font-semibold">How to earn it</h3>
        <ol className="mt-1 list-decimal space-y-1 pl-5 text-sm leading-relaxed">
          {badge.steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to={`/classroom/${badge.classSlug}/module/${badge.module}`} className={`${BTN} bg-[#2a170b] text-[#f1dcae] hover:bg-black`}>
            Go to Module {badge.module}
          </Link>
          <button ref={closeRef} type="button" onClick={onClose} className={`${BTN} border border-[#7a5530]/50 hover:bg-white/40`}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

const STEPS = [
  {
    title: 'This is your Portfolio',
    body: 'Everything you finish in class is kept here: reflections, quick checks, exit tickets, activities and badges. Your work saves here on its own when you complete it in a module.',
  },
  {
    key: 'badges',
    title: 'Badges pin to the cover',
    firstBadgeTitle: 'You earned your first badge',
    body: 'Finish a badge challenge in a module and its brass pin is pressed into your cover. Faint outlines show the badges you can still earn. Tap any badge to see how to earn it.',
  },
  {
    title: 'Each tab is a class',
    body: 'Choose a tab to see one class, or All work to see everything. Your pages are grouped by module, newest first. You can edit your notes at any time.',
  },
  {
    title: 'Your work is yours',
    body: 'Export everything with one tap, or delete any page. SoveU never sells your work or tracks you.',
  },
]

/** The guide. `firstBadge` runs it again starting with the badge step. */
export function PortfolioGuide({ firstBadge = false, onClose }) {
  const steps = firstBadge ? STEPS.slice(1) : STEPS
  const [i, setI] = useState(0)
  const nextRef = useDialog(onClose)
  const step = steps[i]
  const last = i === steps.length - 1
  useEffect(() => nextRef.current?.focus(), [i, nextRef])
  return (
    <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 p-4">
      <div role="dialog" aria-modal="true" aria-labelledby="pf-guide-title" aria-describedby="pf-guide-body" className={SHEET} style={PAPER}>
        <p className="text-xs uppercase tracking-[0.12em] text-[#7a5530]">
          Step {i + 1} of {steps.length}
        </p>
        <h2 id="pf-guide-title" className="mt-1 font-serif text-2xl leading-tight">
          {firstBadge && step.key === 'badges' ? step.firstBadgeTitle : step.title}
        </h2>
        <p id="pf-guide-body" className="mt-3 text-[15px] leading-relaxed">
          {step.body}
        </p>
        <div className="mt-5 flex gap-1.5" aria-hidden="true">
          {steps.map((s, k) => (
            <span key={s.title} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-6 bg-[#7a3d14]' : 'w-1.5 bg-[#7a5530]/40'}`} />
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {i > 0 && (
            <button type="button" onClick={() => setI(i - 1)} className={`${BTN} border border-[#7a5530]/50 hover:bg-white/40`}>
              Back
            </button>
          )}
          <button ref={nextRef} type="button" onClick={() => (last ? onClose() : setI(i + 1))} className={`${BTN} bg-[#2a170b] text-[#f1dcae] hover:bg-black`}>
            {last ? 'Done' : 'Next'}
          </button>
          {!last && (
            <button type="button" onClick={onClose} className="ml-auto text-sm text-[#5a4026] underline underline-offset-2">
              Skip
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
