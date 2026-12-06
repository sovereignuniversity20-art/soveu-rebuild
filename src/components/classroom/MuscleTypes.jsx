/**
 * Three kinds of muscle (2026-12-06), Human Body Module 7. Drawn in code:
 * each card shows where the muscle lives on a small brown body, a
 * magnifier with what its cells look like, and whether you control it.
 *
 * Every word lives in the block:
 *   { type: 'muscletypes', title, alt, labels: { where, looks, control, yes, no },
 *     types: [{ key: 'skeletal'|'smooth'|'cardiac', name, where, looks, does, control: bool, alt }] }
 */

const SKIN = '#6b4429'
const SKIN_LIGHT = '#8a5a3b'
const COLORS = { skeletal: '#c0392b', smooth: '#d9822b', cardiac: '#a3243b' }
const NUCLEUS = '#3b2a5c'

function Body({ kind, color }) {
  // A simple standing figure, front view, centered at x=48
  return (
    <g>
      <circle cx="48" cy="22" r="11" fill={SKIN} />
      <rect x="44" y="31" width="8" height="6" fill={SKIN} />
      <path d="M30,38 Q48,34 66,38 L68,84 Q48,90 28,84 Z" fill={SKIN_LIGHT} />
      {/* arms */}
      <path d="M30,40 Q22,44 20,60 L18,88" stroke={SKIN} strokeWidth="8" strokeLinecap="round" fill="none" />
      <path d="M66,40 Q74,44 76,60 L78,88" stroke={SKIN} strokeWidth="8" strokeLinecap="round" fill="none" />
      {/* legs */}
      <path d="M38,86 L36,138" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      <path d="M58,86 L60,138" stroke={SKIN} strokeWidth="10" strokeLinecap="round" />
      {kind === 'skeletal' && (
        <>
          <ellipse cx="74" cy="56" rx="4.5" ry="11" fill={color} transform="rotate(-10 74 56)" />
          <ellipse cx="42" cy="112" rx="5" ry="14" fill={color} opacity="0.9" />
          <ellipse cx="57" cy="112" rx="5" ry="14" fill={color} opacity="0.9" />
        </>
      )}
      {kind === 'smooth' && (
        <>
          <path d="M44,50 Q58,46 58,56 Q58,66 46,64 Q40,62 44,56 Z" fill={color} />
          <path d="M38,70 q6,-5 12,0 t12,0 M38,77 q6,-5 12,0 t12,0" stroke={color} strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      )}
      {kind === 'cardiac' && (
        <path d="M51,49 c-3,-5 -11,-3 -10,3 c1,5 10,10 10,10 c0,0 9,-5 10,-10 c1,-6 -7,-8 -10,-3 Z" fill={color} />
      )}
    </g>
  )
}

const ANCHOR = { skeletal: [76, 56], smooth: [56, 56], cardiac: [55, 52] }

function Cells({ kind, color }) {
  if (kind === 'skeletal') {
    // long striped fibers, many nuclei along the edges
    return (
      <g>
        {[0, 1, 2].map((i) => {
          const y = 52 + i * 24
          return (
            <g key={i}>
              <rect x="102" y={y} width="96" height="20" rx="9" fill={color} opacity={0.85 - i * 0.08} />
              {Array.from({ length: 16 }, (_, k) => (
                <line key={k} x1={106 + k * 5.8} y1={y + 2} x2={106 + k * 5.8} y2={y + 18} stroke="#fff" strokeOpacity="0.45" strokeWidth="1.3" />
              ))}
              {[118, 150, 180].map((x) => (
                <ellipse key={x} cx={x + i * 4} cy={y + 2.5} rx="4" ry="2" fill={NUCLEUS} />
              ))}
            </g>
          )
        })}
      </g>
    )
  }
  if (kind === 'smooth') {
    // spindle cells, one nucleus each, no stripes
    const cells = [
      [128, 58], [168, 54], [112, 80], [150, 80], [186, 82], [128, 104], [168, 106],
    ]
    return (
      <g>
        {cells.map(([x, y], i) => (
          <g key={i}>
            <path d={`M${x - 24},${y} Q${x},${y - 9} ${x + 24},${y} Q${x},${y + 9} ${x - 24},${y} Z`} fill={color} opacity={0.75 + (i % 3) * 0.08} />
            <ellipse cx={x} cy={y} rx="5" ry="2.4" fill={NUCLEUS} />
          </g>
        ))}
      </g>
    )
  }
  // cardiac: branching striped cells joined by dark discs, one nucleus each
  return (
    <g>
      <path d="M100,60 L196,60 M100,86 L196,86 M100,112 L196,112" stroke={color} strokeWidth="18" strokeLinecap="round" />
      <path d="M140,60 L156,86 M120,86 L134,112 M172,86 L186,112 M176,60 L188,86" stroke={color} strokeWidth="12" strokeLinecap="round" />
      {[60, 86, 112].map((y) =>
        Array.from({ length: 15 }, (_, k) => (
          <line key={`${y}-${k}`} x1={104 + k * 6.2} y1={y - 7} x2={104 + k * 6.2} y2={y + 7} stroke="#fff" strokeOpacity="0.4" strokeWidth="1.2" />
        ))
      )}
      {[[146, 60], [128, 86], [164, 112]].map(([x, y]) => (
        <line key={`d${x}`} x1={x} y1={y - 9} x2={x} y2={y + 9} stroke="#2a1420" strokeWidth="2.6" />
      ))}
      {[[122, 60], [170, 60], [150, 86], [112, 112], [142, 112]].map(([x, y]) => (
        <ellipse key={`n${x}${y}`} cx={x} cy={y} rx="4" ry="2.6" fill={NUCLEUS} />
      ))}
    </g>
  )
}

function Card({ t, labels, Inline }) {
  const color = COLORS[t.key] || '#c0392b'
  const [ax, ay] = ANCHOR[t.key] || [60, 60]
  const clip = `mt-clip-${t.key}`
  return (
    <div className="flex flex-col overflow-hidden rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/60">
      <svg viewBox="0 0 210 150" role="img" aria-label={t.alt} className="block h-auto w-full bg-white">
        <defs>
          <clipPath id={clip}>
            <circle cx="150" cy="84" r="54" />
          </clipPath>
        </defs>
        <Body kind={t.key} color={color} />
        <line x1={ax} y1={ay} x2="100" y2="66" stroke={color} strokeWidth="1.4" strokeDasharray="3 3" />
        <circle cx="150" cy="84" r="54" fill="#fbf3ee" />
        <g clipPath={`url(#${clip})`}>
          <Cells kind={t.key} color={color} />
        </g>
        <circle cx="150" cy="84" r="54" fill="none" stroke={color} strokeWidth="3" />
      </svg>
      <div className="flex flex-1 flex-col gap-2 px-3 py-4 text-base leading-relaxed text-[var(--color-titanium)]">
        <h4 className="font-impact text-xl uppercase tracking-wide">
          <span className="rounded-sm px-2 py-0.5 text-white" style={{ background: color }}>{t.name}</span>
        </h4>
        <p><span className="font-semibold text-[var(--color-paper)]">{labels.where} </span><Inline text={t.where} /></p>
        <p><span className="font-semibold text-[var(--color-paper)]">{labels.looks} </span><Inline text={t.looks} /></p>
        {t.does && <p><Inline text={t.does} /></p>}
        <div className="mt-auto border-t border-[var(--color-gold)]/20 pt-2">
          <p className="font-semibold text-[var(--color-paper)]">{labels.control}</p>
          {/* the answer always sits on its own row under the question (Hero, 2026-12-06) */}
          <p className="mt-1.5">
            <span className={`inline-block whitespace-nowrap rounded-sm px-2 py-0.5 text-sm font-semibold ${t.control ? 'bg-emerald-700 text-white' : 'bg-[var(--color-gold)] text-[var(--color-ink-on-gold)]'}`}>
              {t.control ? labels.yes : labels.no}
            </span>
          </p>
        </div>
      </div>
    </div>
  )
}

export default function MuscleTypes({ block, Inline }) {
  const labels = block.labels || {}
  return (
    <section aria-label={block.title} className="my-6">
      {block.title && <h3 className="mb-3 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <div className="grid gap-4 md:grid-cols-3">
        {(block.types || []).map((t) => (
          <Card key={t.key} t={t} labels={labels} Inline={Inline} />
        ))}
      </div>
    </section>
  )
}
