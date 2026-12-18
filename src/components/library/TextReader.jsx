import { useEffect, useRef, useState } from 'react'

/* The Library's reader for books whose text we may host (public domain). The text comes from a
 * JSON file made from the free edition, with the license pages taken out and a credit kept.
 * One chapter at a time, readable type, and a chapter list. */

export default function TextReader({ src, title, author, credit, href, link, onClose }) {
  const [book, setBook] = useState(null)
  const [err, setErr] = useState(false)
  const [ci, setCi] = useState(0)
  const [size, setSize] = useState(19)
  const box = useRef(null)

  useEffect(() => {
    let live = true
    fetch(src)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => live && setBook(d))
      .catch(() => live && setErr(true))
    return () => {
      live = false
    }
  }, [src])

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', k, true)
    return () => window.removeEventListener('keydown', k, true)
  }, [onClose])

  useEffect(() => {
    box.current?.scrollTo({ top: 0 })
  }, [ci])

  const n = book?.chapters.length || 0
  const go = (d) => setCi((c) => Math.max(0, Math.min(n - 1, c + d)))
  const btn = 'inline-flex min-h-[44px] items-center rounded-full border border-[#8a6a2a]/60 px-4 text-sm hover:bg-black/5 disabled:opacity-30'

  return (
    <div className="fixed inset-0 z-[80] flex flex-col bg-[#f3e9d2] text-[#2a2118]" role="dialog" aria-modal="true" aria-label={`${title}, reader`}>
      <style>{`
        .rd-text p { margin: 0 0 1em; text-indent: 1.4em } .rd-text p:first-of-type { text-indent: 0 }
        .rd-text h1, .rd-text h2, .rd-text h3 { font-weight: 700; line-height: 1.25; margin: 1.4em 0 .8em; text-align: center }
        .rd-text h1 { font-size: 1.5em } .rd-text h2 { font-size: 1.3em } .rd-text h3 { font-size: 1.1em }
        .rd-text blockquote { margin: 1em 1.2em; font-style: italic }
        .rd-text hr { margin: 1.5em auto; width: 30%; border: 0; border-top: 1px solid #8a6a2a66 }
      `}</style>
      <div className="flex flex-wrap items-center gap-2 border-b border-[#8a6a2a]/40 px-3 py-2">
        <button type="button" onClick={onClose} className={btn}>
          Close
        </button>
        <label className="sr-only" htmlFor="rd-ch">
          Chapter
        </label>
        <select id="rd-ch" value={ci} onChange={(e) => setCi(Number(e.target.value))} className="min-h-[44px] min-w-0 flex-1 rounded-full border border-[#8a6a2a]/60 bg-transparent px-3 text-sm">
          {(book?.chapters || []).map((c, i) => (
            <option key={i} value={i}>
              {c.t}
            </option>
          ))}
        </select>
        <button type="button" onClick={() => setSize((s) => Math.max(15, s - 2))} aria-label="Smaller text" className={btn}>
          A−
        </button>
        <button type="button" onClick={() => setSize((s) => Math.min(30, s + 2))} aria-label="Larger text" className={btn}>
          A+
        </button>
      </div>
      <div ref={box} className="flex-1 overflow-y-auto overscroll-contain px-5 py-6" style={{ touchAction: 'pan-y' }}>
        <article className="mx-auto max-w-[38rem]" style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontSize: size, lineHeight: 1.7 }}>
          {!book && !err && <p className="text-center text-sm">Opening the book</p>}
          {err && <p className="text-center text-sm">This book did not load. Close it and try again.</p>}
          {book && (
            <>
              {ci === 0 && (
                <header className="mb-8 text-center">
                  <h1 className="text-3xl font-bold">{title}</h1>
                  <p className="mt-2 italic">{author}</p>
                </header>
              )}
              <div className="rd-text" dangerouslySetInnerHTML={{ __html: book.chapters[ci].h }} />
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-[#8a6a2a]/40 pt-4">
                <button type="button" onClick={() => go(-1)} disabled={ci === 0} className={btn}>
                  Previous chapter
                </button>
                <span className="text-xs">
                  {ci + 1} of {n}
                </span>
                <button type="button" onClick={() => go(1)} disabled={ci === n - 1} className={btn}>
                  Next chapter
                </button>
              </div>
              <p className="mt-6 pb-8 text-center text-[11px] leading-snug text-[#2a2118]/70">
                {credit}{' '}
                {href && (
                  <a href={href} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {link}
                  </a>
                )}
              </p>
            </>
          )}
        </article>
      </div>
    </div>
  )
}
