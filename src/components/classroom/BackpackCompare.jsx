/**
 * Backpack comparison (2026-12-06), Human Body Module 7, "How heavy is too
 * heavy?" Two scholars drawn in code, side view: one leaning forward under
 * a heavy pack that hangs low, one standing tall with a snug pack. Numbered
 * markers on each figure match the notes below it. A gauge underneath shows
 * each pack as a percent of body weight, with the suggested band marked.
 *
 * Every word lives in the block:
 *   { type: 'backpackcompare', title, alt,
 *     figures: [{ tone: 'heavy'|'good', label, percent, notes: [3 strings] }],
 *     gauge: { label, band, unit } }
 */

const SKIN = '#6b4429'
const HAIR = '#1c1410'
const SHIRT = { heavy: '#5a6c8f', good: '#c9a24b' }
const SHORTS = '#2f3a4f'
const PACK = { heavy: '#7a2a22', good: '#2f6b4a' }
const TONE = { heavy: '#c0503a', good: '#3f8f5a' }
const GROUND = 262

function Marker({ x, y, n, color }) {
  return (
    <g>
      <circle cx={x} cy={y} r="9" fill="#fff" stroke={color} strokeWidth="2.5" />
      <text x={x} y={y + 4} textAnchor="middle" fontSize="11" fontWeight="700" fill={color}>{n}</text>
    </g>
  )
}

function Scholar({ x0, tone }) {
  const heavy = tone === 'heavy'
  const lean = heavy ? 17 : 0
  const hipY = 192
  const color = TONE[tone]
  return (
    <g>
      <ellipse cx={x0 + (heavy ? 8 : 0)} cy={GROUND + 2} rx="34" ry="5" fill="#000" opacity="0.12" />
      {/* legs, bent a little when leaning */}
      <path d={heavy ? `M${x0 - 3},${hipY} L${x0 - 6},${GROUND - 34} L${x0 - 4},${GROUND - 4}` : `M${x0 - 3},${hipY} L${x0 - 3},${GROUND - 4}`} stroke={SKIN} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <path d={heavy ? `M${x0 + 4},${hipY} L${x0 + 6},${GROUND - 34} L${x0 + 10},${GROUND - 4}` : `M${x0 + 4},${hipY} L${x0 + 4},${GROUND - 4}`} stroke={SKIN} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      <ellipse cx={x0} cy={GROUND - 1} rx="11" ry="5" fill="#f4efe4" stroke="#8a8270" />
      <ellipse cx={x0 + (heavy ? 13 : 7)} cy={GROUND - 1} rx="11" ry="5" fill="#f4efe4" stroke="#8a8270" />
      <path d={`M${x0 - 14},${hipY - 8} L${x0 + 14},${hipY - 8} L${x0 + 15},${hipY + 18} L${x0 - 15},${hipY + 18} Z`} fill={SHORTS} />
      {/* upper body turns around the hip */}
      <g transform={`rotate(${lean} ${x0} ${hipY})`}>
        {heavy ? (
          <g transform={`rotate(${-lean - 6} ${x0 - 20} ${hipY - 44})`}>
            <rect x={x0 - 58} y={hipY - 42} width="40" height="64" rx="9" fill={PACK.heavy} />
            <rect x={x0 - 54} y={hipY - 24} width="30" height="20" rx="5" fill="#5e1f19" />
            <path d={`M${x0 - 22},${hipY - 40} Q${x0 - 12},${hipY - 74} ${x0 + 6},${hipY - 62}`} stroke="#3d1410" strokeWidth="4" fill="none" />
          </g>
        ) : (
          <>
            <rect x={x0 - 40} y={hipY - 64} width="28" height="48" rx="8" fill={PACK.good} />
            <rect x={x0 - 37} y={hipY - 46} width="21" height="14" rx="4" fill="#245540" />
            <path d={`M${x0 - 13},${hipY - 62} Q${x0 - 2},${hipY - 66} ${x0 + 8},${hipY - 52} L${x0 + 9},${hipY - 30}`} stroke="#183a2b" strokeWidth="4" fill="none" />
          </>
        )}
        <path d={`M${x0 - 13},${hipY - 4} L${x0 - 14},${hipY - 58} Q${x0},${hipY - 70} ${x0 + 14},${hipY - 58} L${x0 + 13},${hipY - 4} Z`} fill={SHIRT[tone]} />
        <rect x={x0 - 4} y={hipY - 76} width="9" height="10" fill={SKIN} />
        <circle cx={x0 + 3} cy={hipY - 90} r="16" fill={SKIN} />
        <path d={`M${x0 - 13},${hipY - 92} Q${x0 - 8},${hipY - 110} ${x0 + 8},${hipY - 107} Q${x0 + 18},${hipY - 104} ${x0 + 18},${hipY - 95} Q${x0 + 4},${hipY - 100} ${x0 - 6},${hipY - 84} Z`} fill={HAIR} />
        <circle cx={x0 + 12} cy={hipY - 91} r="1.8" fill={HAIR} />
        <path d={`M${x0 + 4},${hipY - 56} L${x0 + 10},${hipY - 28} L${x0 + 8},${hipY - 4}`} stroke={SKIN} strokeWidth="8.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
        {heavy ? (
          <>
            <Marker x={x0 + 30} y={hipY - 98} n="1" color={color} />
            <Marker x={x0 - 44} y={hipY + 36} n="2" color={color} />
            <Marker x={x0 - 34} y={hipY - 70} n="3" color={color} />
          </>
        ) : (
          <>
            <Marker x={x0 + 30} y={hipY - 98} n="1" color={color} />
            <Marker x={x0 - 52} y={hipY - 40} n="2" color={color} />
            <Marker x={x0 + 26} y={hipY - 46} n="3" color={color} />
          </>
        )}
      </g>
    </g>
  )
}

function Gauge({ gauge, figures }) {
  const MAXP = 25
  const x = (p) => 20 + (p / MAXP) * 320
  return (
    <svg viewBox="0 0 360 98" role="img" aria-label={`${gauge.label}. ${gauge.band}. ${figures.map((f) => `${f.label}: ${f.percent} ${gauge.unit}`).join('. ')}`} className="mt-2 block h-auto w-full">
      <text x="20" y="12" fontSize="12" fontWeight="700" fill="#f4efe4">{gauge.label}</text>
      <rect x="20" y="46" width="320" height="14" rx="7" fill="#2a2e38" />
      <rect x={x(10)} y="46" width={x(15) - x(10)} height="14" fill="#c9a24b" />
      <text x={(x(10) + x(15)) / 2} y="75" textAnchor="middle" fontSize="10.5" fill="#c9a24b">{gauge.band}</text>
      {[0, 5, 10, 15, 20, 25].map((p) => (
        <text key={p} x={x(p)} y="93" textAnchor="middle" fontSize="10" fill="#9aa0ac">{p}</text>
      ))}
      {figures.map((f) => (
        <g key={f.tone}>
          <path d={`M${x(f.percent)},45 l-6,-9 h12 Z`} fill={TONE[f.tone]} />
          <text x={x(f.percent)} y="33" textAnchor="middle" fontSize="10.5" fontWeight="700" fill={TONE[f.tone]}>{f.percent}</text>
        </g>
      ))}
    </svg>
  )
}

export default function BackpackCompare({ block, Inline }) {
  const figures = block.figures || []
  return (
    <section aria-label={block.title} className="my-6 rounded-sm border border-[var(--color-gold)]/30 bg-[var(--color-onyx)]/40 p-4 md:p-5">
      {block.title && <h3 className="mb-3 font-impact text-2xl uppercase tracking-wide text-[var(--color-paper)]">{block.title}</h3>}
      <div className="grid gap-4 sm:grid-cols-2">
        {figures.map((f) => (
          <div key={f.tone} className="overflow-hidden rounded-sm border border-[var(--color-gold)]/25 bg-[var(--color-onyx)]/60">
            <svg viewBox="0 0 180 280" role="img" aria-label={f.alt} className="block h-auto w-full bg-[#f6efe3]">
              <rect x="0" y={GROUND} width="180" height={280 - GROUND} fill="#d9cdb4" />
              <Scholar x0={f.tone === 'heavy' ? 92 : 100} tone={f.tone} />
            </svg>
            <div className="p-4 text-base leading-relaxed text-[var(--color-titanium)]">
              <p className="mb-2 font-impact text-lg uppercase tracking-wide" style={{ color: TONE[f.tone] }}>{f.label}</p>
              <ol className="grid gap-1.5">
                {f.notes.map((n, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 bg-white text-xs font-bold" style={{ borderColor: TONE[f.tone], color: TONE[f.tone] }}>{i + 1}</span>
                    <span><Inline text={n} /></span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        ))}
      </div>
      {block.gauge && <Gauge gauge={block.gauge} figures={figures} />}
    </section>
  )
}
