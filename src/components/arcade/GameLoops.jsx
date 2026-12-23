/* Little looping scenes for the cabinet screens. Each one is drawn in code,
 * on a 100 by 100 canvas that is cropped to fit its screen, and moves on its
 * own with plain CSS keyframes, so ten of them cost almost nothing. */

const GOLD = '#e8c36a'
const DIM = '#3a2e17'
const INK = '#07090e'
const f = { fontFamily: 'Georgia, serif' }

const CSS = `
@keyframes gl-hop { 0%,15% { transform: translate(0,0) } 35%,55% { transform: translate(27px,-18px) } 75%,100% { transform: translate(27px,-18px) } }
@keyframes gl-hop2 { 0%,40% { transform: translate(0,0) } 60%,100% { transform: translate(-18px,18px) } }
@keyframes gl-flip { 0%,40%,100% { transform: scaleX(1) } 50% { transform: scaleX(0.05) } 60% { transform: scaleX(1) } }
@keyframes gl-seed { 0% { transform: translate(0,0) } 100% { transform: translate(60px,0) } }
@keyframes gl-pulse { 0%,100% { opacity:.35 } 50% { opacity:1 } }
@keyframes gl-fan { 0%,100% { transform: rotate(-4deg) } 50% { transform: rotate(4deg) } }
@keyframes gl-slide { 0%,20% { transform: translate(0,0) } 60%,100% { transform: translate(24px,-10px) } }
@keyframes gl-dom { 0%,20% { transform: translateX(-16px) } 50%,100% { transform: translateX(0) } }
@keyframes gl-ring { from { stroke-dashoffset: 126 } to { stroke-dashoffset: 0 } }
@keyframes gl-scan { 0% { width: 0 } 70%,100% { width: 54px } }
@keyframes gl-pillar { from { transform: translateX(0) } to { transform: translateX(-120px) } }
@keyframes gl-jump { 0%,60%,100% { transform: translateY(0) } 75% { transform: translateY(-16px) } }
.gl * { transform-box: fill-box; transform-origin: center }
@media (prefers-reduced-motion: reduce) { .gl * { animation: none !important } }
`

function Board({ n = 8, x = 14, y = 14, s = 9 }) {
  const out = []
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) out.push(<rect key={r * n + c} x={x + c * s} y={y + r * s} width={s} height={s} fill={(r + c) % 2 ? '#2a2112' : '#6b5326'} />)
  return out
}

const SCENES = {
  chess: () => (
    <>
      <Board />
      <text x="23" y="45" fontSize="9" fill={GOLD} {...f} style={{ animation: 'gl-hop 4s ease-in-out infinite' }}>
        ♞
      </text>
      <text x="59" y="36" fontSize="9" fill="#cfd8e6" {...f} style={{ animation: 'gl-hop2 4s ease-in-out infinite' }}>
        ♛
      </text>
      <text x="41" y="72" fontSize="9" fill={GOLD} {...f}>
        ♜
      </text>
    </>
  ),
  checkers: () => (
    <>
      <Board />
      {[
        [23, 23],
        [41, 23],
        [59, 23],
        [32, 32],
        [50, 32],
        [23, 59],
        [41, 59],
        [59, 68],
        [32, 68],
      ].map(([x, y], i) => (
        <circle key={i} cx={x + 4.5} cy={y + 4.5} r="3.4" fill={y < 40 ? '#111' : GOLD} stroke={GOLD} strokeWidth=".6" />
      ))}
      <circle cx="54.5" cy="63.5" r="3.4" fill={GOLD} stroke="#fff3c4" strokeWidth=".6" style={{ animation: 'gl-hop 3.6s ease-in-out infinite' }} />
    </>
  ),
  mancala: () => (
    <>
      <rect x="6" y="28" width="88" height="44" rx="12" fill="#4b3516" stroke={GOLD} strokeWidth=".8" />
      <ellipse cx="14" cy="50" rx="6" ry="15" fill={INK} />
      <ellipse cx="86" cy="50" rx="6" ry="15" fill={INK} />
      {[0, 1, 2, 3, 4, 5].flatMap((i) => [38, 62].map((y) => <circle key={`${i}${y}`} cx={26 + i * 10.4} cy={y} r="4.2" fill={INK} stroke="#8a6a2c" strokeWidth=".5" />))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} style={{ animation: `gl-pulse ${2.4 + (i % 3) * 0.5}s ease-in-out ${i * 0.3}s infinite` }}>
          <circle cx={24.5 + i * 10.4} cy="37" r="1.1" fill={GOLD} />
          <circle cx={27.5 + i * 10.4} cy="39" r="1.1" fill={GOLD} />
        </g>
      ))}
      <circle cx="24" cy="62" r="1.5" fill="#fff3c4" style={{ animation: 'gl-seed 3s linear infinite' }} />
    </>
  ),
  mahjong: () => (
    <>
      {[0, 1, 2].flatMap((r) =>
        [0, 1, 2].map((c) => (
          <g key={`${r}${c}`} style={{ animation: `gl-flip 4.5s ease-in-out ${(r * 3 + c) * 0.45}s infinite` }}>
            <rect x={20 + c * 22} y={22 + r * 20} width="18" height="17" rx="2.5" fill="#efe3c4" stroke={GOLD} strokeWidth=".7" />
            <text x={29 + c * 22} y={34 + r * 20} fontSize="10" textAnchor="middle" fill={(r + c) % 2 ? '#0f5a4a' : '#8a1f1f'} {...f}>
              {['東', '南', '西', '北', '中', '發', '白', '萬', '一'][r * 3 + c]}
            </text>
          </g>
        ))
      )}
    </>
  ),
  spades: () => (
    <g style={{ animation: 'gl-fan 5s ease-in-out infinite', transformOrigin: '50% 100%' }}>
      {[-24, -12, 0, 12, 24].map((a, i) => (
        <g key={i} transform={`rotate(${a} 50 88)`}>
          <rect x="38" y="30" width="24" height="36" rx="3" fill="#f1e7cc" stroke={GOLD} strokeWidth=".7" />
          <text x="50" y="56" fontSize="17" textAnchor="middle" fill={i % 2 ? '#8a1f1f' : '#111'} {...f}>
            {i % 2 ? '♥' : '♠'}
          </text>
        </g>
      ))}
    </g>
  ),
  solitaire: () => (
    <>
      {[0, 1, 2, 3].map((c) => (
        <g key={c}>
          {Array.from({ length: c + 1 }, (_, k) => (
            <rect key={k} x={14 + c * 20} y={30 + k * 5} width="16" height="22" rx="2" fill={k === c ? '#f1e7cc' : '#2b4a8a'} stroke={GOLD} strokeWidth=".5" />
          ))}
          <text x={22 + c * 20} y={48 + c * 5} fontSize="8" textAnchor="middle" fill={c % 2 ? '#8a1f1f' : '#111'} {...f}>
            {c % 2 ? '♦' : '♣'}
          </text>
        </g>
      ))}
      <g style={{ animation: 'gl-slide 3.6s ease-in-out infinite alternate' }}>
        <rect x="14" y="68" width="16" height="22" rx="2" fill="#f1e7cc" stroke={GOLD} strokeWidth=".6" />
        <text x="22" y="83" fontSize="9" textAnchor="middle" fill="#8a1f1f" {...f}>
          ♥
        </text>
      </g>
    </>
  ),
  bones: () => (
    <>
      {[
        [26, 34, [1, 4]],
        [50, 56, [4, 6]],
      ].map(([x, y, p], i) => (
        <g key={i} style={{ animation: `gl-dom 3.6s ease-in-out ${i * 0.6}s infinite alternate` }}>
          <rect x={x} y={y} width="44" height="20" rx="3" fill="#efe3c4" stroke={GOLD} strokeWidth=".7" />
          <line x1={x + 22} y1={y + 2} x2={x + 22} y2={y + 18} stroke="#8a6a2c" strokeWidth=".8" />
          {p.map((n, h) => Array.from({ length: Math.min(n, 4) }, (_, k) => <circle key={`${h}${k}`} cx={x + 6 + h * 22 + (k % 2) * 9} cy={y + 6 + Math.floor(k / 2) * 8} r="1.7" fill="#111" />))}
        </g>
      ))}
    </>
  ),
  trivia: () => (
    <>
      <circle cx="50" cy="36" r="20" fill="none" stroke="#2b2412" strokeWidth="3" />
      <circle
        cx="50"
        cy="36"
        r="20"
        fill="none"
        stroke={GOLD}
        strokeWidth="3"
        strokeDasharray="126"
        strokeLinecap="round"
        style={{ animation: 'gl-ring 4s linear infinite', transform: 'rotate(-90deg)' }}
      />
      <text x="50" y="45" fontSize="26" textAnchor="middle" fill={GOLD} {...f}>
        ?
      </text>
      {[0, 1, 2].map((i) => (
        <rect key={i} x="22" y={66 + i * 9} width="56" height="6" rx="3" fill={GOLD} style={{ animation: `gl-pulse 3s ease-in-out ${i}s infinite` }} />
      ))}
    </>
  ),
  'black-stele': () => (
    <>
      <rect x="30" y="14" width="40" height="74" rx="3" fill="#0a0908" stroke={GOLD} strokeWidth="1.2" />
      <path d="M30 17 Q50 4 70 17" fill="#0a0908" stroke={GOLD} strokeWidth="1.2" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect
          key={i}
          x={35 + (i % 2) * 15}
          y={24 + Math.floor(i / 2) * 20}
          width="13"
          height="16"
          rx="1.5"
          fill={GOLD}
          opacity=".9"
          style={{ animation: `gl-pulse 4.8s ease-in-out ${i * 0.7}s infinite` }}
        />
      ))}
    </>
  ),
  'search-daily': () => (
    <>
      {Array.from({ length: 7 }, (_, r) =>
        Array.from({ length: 7 }, (_, c) => (
          <text key={`${r}${c}`} x={19 + c * 10.4} y={26 + r * 10} fontSize="7" textAnchor="middle" fill="#cdbb8a" {...f}>
            {'SOVEREIGNKUSHMAATNUBIAKEMETHERU'[(r * 7 + c * 3) % 31]}
          </text>
        ))
      )}
      <rect x="15" y="42" height="9" rx="4.5" fill={GOLD} opacity=".35" style={{ animation: 'gl-scan 3.5s ease-in-out infinite', transformOrigin: 'left center' }} />
    </>
  ),
  'heru-warrior-scholar': () => (
    <>
      <circle cx="74" cy="26" r="9" fill="#e8c36a" opacity=".85" />
      <path d="M0 70 L18 52 L34 66 L56 44 L80 64 L100 50 L100 100 L0 100Z" fill="#241a0c" />
      <rect x="0" y="74" width="100" height="26" fill="#3a2a10" />
      <line x1="0" y1="74" x2="100" y2="74" stroke={GOLD} strokeWidth=".8" />
      <g style={{ animation: 'gl-pillar 2.4s linear infinite' }}>
        <rect x="120" y="62" width="7" height="12" fill="#6b5326" />
        <rect x="170" y="56" width="7" height="18" fill="#6b5326" />
      </g>
      <g style={{ animation: 'gl-jump 2.4s ease-in-out infinite' }}>
        <circle cx="26" cy="60" r="3" fill={GOLD} />
        <rect x="23.5" y="63" width="5" height="11" rx="1.5" fill={GOLD} />
      </g>
    </>
  ),
}

export default function GameLoop({ slug }) {
  const Scene = SCENES[slug] || SCENES.chess
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" className="gl absolute inset-0 h-full w-full" aria-hidden="true">
      <style>{CSS}</style>
      <defs>
        <radialGradient id={`gl-bg-${slug}`} cx="50%" cy="45%" r="75%">
          <stop offset="0" stopColor="#1d1608" />
          <stop offset="1" stopColor={INK} />
        </radialGradient>
      </defs>
      <rect width="100" height="100" fill={`url(#gl-bg-${slug})`} />
      <Scene />
    </svg>
  )
}
