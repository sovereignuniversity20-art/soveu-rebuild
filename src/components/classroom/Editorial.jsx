import { useState } from 'react'
import { Credit } from './MediaBlocks'

/*
 * Editorial spreads (DRAFT, 2027-01-01). A module screen laid out like a magazine, not a web form:
 * no frames or boxes, the picture is the scene the words sit on.
 *
 * layout 'wrap'  : a round-cut picture the text flows around (shape-outside), with a margin note on the picture.
 * layout 'bleed' : a picture edge to edge with the headline set over it, then two columns, big numerals and a pull quote.
 *
 * block = { layout, src, alt, kicker, headline, deck, paragraphs[], pull, stats[{n,label}], note{x,y,text}, credit, caption, accent }
 * Weights on purpose: hairline rules for structure, one heavy rule for the claim, gold only for the reveal.
 */

const DISPLAY = 'font-[family-name:var(--font-impact)] uppercase leading-[0.9] tracking-[0.01em]'

function Kicker({ children, accent }) {
  return (
    <p className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em]" style={{ color: accent }}>
      <span aria-hidden="true" className="h-px w-8" style={{ background: accent }} />
      {children}
    </p>
  )
}

function Paragraphs({ items, Inline, dropCap, accent }) {
  return items.map((t, i) => (
    <p
      key={i}
      className={`mb-4 text-[17px] leading-[1.7] text-[var(--color-paper)]/90 ${
        dropCap && i === 0
          ? 'first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:font-[family-name:var(--font-impact)] first-letter:text-[4.4rem] first-letter:leading-[0.8] first-letter:text-[var(--dc)]'
          : ''
      }`}
      style={{ '--dc': accent }}
    >
      <Inline text={t} />
    </p>
  ))
}

function Pull({ children, accent }) {
  return (
    <blockquote className="my-10 border-l-[3px] pl-5" style={{ borderColor: accent }}>
      <p className={`${DISPLAY} text-[clamp(1.9rem,8vw,3.4rem)] text-[var(--color-paper)]`}>{children}</p>
    </blockquote>
  )
}

function Stats({ stats = [], accent }) {
  if (!stats.length) return null
  return (
    <dl className="my-8 grid grid-cols-3 gap-4 border-y border-[var(--color-paper)]/20 py-5">
      {stats.map((s) => (
        <div key={s.label}>
          <dt className={`${DISPLAY} text-[clamp(2.4rem,11vw,4rem)]`} style={{ color: accent }}>
            {s.n}
          </dt>
          <dd className="mt-1 text-[11px] uppercase leading-snug tracking-[0.12em] text-[var(--color-titanium)]">{s.label}</dd>
        </div>
      ))}
    </dl>
  )
}

function WrapSpread({ block, Inline }) {
  const { src, alt = '', kicker, headline, deck, paragraphs = [], pull, note, credit, accent = '#8fb4ff' } = block
  const [open, setOpen] = useState(false)
  return (
    <section className="my-6">
      <Kicker accent={accent}>{kicker}</Kicker>
      <h2 className={`${DISPLAY} mt-3 text-[clamp(3rem,14vw,6.5rem)] text-[var(--color-paper)]`}>{headline}</h2>
      {deck && <p className="mt-3 max-w-xl text-lg italic leading-snug text-[var(--color-paper)]/75">{deck}</p>}

      <div className="mt-6 flow-root">
        {/* the round cut: the text follows its curve. The picture is larger than its box and fades out, so it has no edge. */}
        <div
          className="relative float-right -mr-6 mb-3 ml-2 h-[46vw] w-[46vw] max-h-[420px] max-w-[420px] md:-mr-16 md:h-[420px] md:w-[420px]"
          style={{ shapeOutside: 'circle(50% at 50% 50%)', shapeMargin: '0.9rem' }}
        >
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="absolute left-1/2 top-1/2 h-[170%] w-[170%] max-w-none -translate-x-1/2 -translate-y-1/2 object-cover"
            style={{ WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 26%, transparent 50%)', maskImage: 'radial-gradient(circle at 50% 50%, #000 26%, transparent 50%)' }}
          />
          {note && (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-label="Note 1: the tiny dot"
              className="group absolute z-10 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center"
              style={{ left: `${note.x * 100}%`, top: `${note.y * 100}%` }}
            >
              <span className="absolute h-5 w-5 animate-ping rounded-full opacity-40 motion-reduce:animate-none" style={{ background: accent }} />
              <span className="relative h-2 w-2 rounded-full ring-1 ring-white/70 transition-all group-hover:h-3 group-hover:w-3" style={{ background: '#fff' }} />
            </button>
          )}
        </div>
        <Paragraphs items={paragraphs} Inline={Inline} accent={accent} />
      </div>

      {note && open && (
        <p className="mt-2 max-w-md border-l border-[var(--color-paper)]/40 pl-3 text-[12px] leading-snug text-[var(--color-paper)]/70">
          <span className="font-semibold" style={{ color: accent }}>
            1
          </span>{' '}
          {note.text}
        </p>
      )}
      {pull && <Pull accent={accent}>{pull}</Pull>}
      <Credit credit={credit} />
    </section>
  )
}

function BleedSpread({ block, Inline }) {
  const { src, alt = '', kicker, headline, deck, paragraphs = [], pull, stats, credit, caption, accent = '#f0b24c' } = block
  return (
    <section className="my-6">
      {/* edge to edge: the picture breaks out of the reading column */}
      <div className="relative left-1/2 w-screen -translate-x-1/2">
        <div className="relative aspect-[4/5] max-h-[88vh] w-full overflow-hidden md:aspect-[16/9]">
          <img src={src} alt={alt} className="absolute inset-0 h-full w-full object-cover" loading="eager" />
          <div
            aria-hidden="true"
            className="absolute inset-0"
            style={{ background: 'linear-gradient(to bottom, rgba(9,12,20,.55) 0%, rgba(9,12,20,0) 22%, rgba(9,12,20,0) 40%, rgba(9,12,20,.88) 82%, rgb(9,12,20) 100%)' }}
          />
          <div className="absolute inset-x-0 bottom-0 mx-auto max-w-3xl px-5 pb-6">
            <Kicker accent={accent}>{kicker}</Kicker>
            <h2 className={`${DISPLAY} mt-3 text-[clamp(3rem,15vw,7.5rem)] text-[var(--color-paper)] [text-shadow:0_2px_24px_rgba(0,0,0,.5)]`}>{headline}</h2>
          </div>
        </div>
        {caption && <p className="mx-auto max-w-3xl px-5 pt-2 text-[11px] leading-snug text-[var(--color-titanium)]/80">{caption}</p>}
      </div>

      {deck && <p className="mt-6 max-w-xl text-xl italic leading-snug text-[var(--color-paper)]/80">{deck}</p>}
      <Stats stats={stats} accent={accent} />
      <div className="md:columns-2 md:gap-10">
        <Paragraphs items={paragraphs} Inline={Inline} dropCap accent={accent} />
      </div>
      {pull && <Pull accent={accent}>{pull}</Pull>}
      <Credit credit={credit} />
    </section>
  )
}

export default function Editorial({ block, Inline }) {
  return block.layout === 'wrap' ? <WrapSpread block={block} Inline={Inline} /> : <BleedSpread block={block} Inline={Inline} />
}
