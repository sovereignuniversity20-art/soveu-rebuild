import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

/**
 * Transition to the next module (2026-12-10), Chemistry Module 5 (Hero:
 * "fade to black on 'next module' click"). The screen fades softly to
 * black, then opens the next published module, or the classroom when there
 * is none yet.
 *
 * { type: 'nextmodule', text, button }
 */
export default function NextModule({ block, Inline, where = {} }) {
  const navigate = useNavigate()
  const [fading, setFading] = useState(false)
  const go = () => {
    setFading(true)
    const to = where.classSlug ? (where.nextOrder != null ? `/classroom/${where.classSlug}/module/${where.nextOrder}` : `/classroom/${where.classSlug}`) : null
    setTimeout(() => {
      if (to) navigate(to)
      window.scrollTo(0, 0)
      setTimeout(() => setFading(false), 50)
    }, 800)
  }
  return (
    <section className="my-10 text-center">
      <p className="mx-auto max-w-md whitespace-pre-line font-display text-2xl leading-snug text-[var(--color-paper)]">
        <Inline text={block.text} />
      </p>
      <button type="button" onClick={go} className="mt-5 rounded-sm bg-[var(--color-gold)] px-6 py-3 text-base font-semibold text-[var(--color-ink-on-gold)]">
        {block.button}
      </button>
      <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-[100] bg-black transition-opacity duration-700 ${fading ? 'opacity-100' : 'opacity-0'}`} />
    </section>
  )
}
