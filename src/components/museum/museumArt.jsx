/* Drawn-in-code art for the Museum: the four hallway doors, the carved gallery
 * frame, and the helper that bends a flat drawing onto a wall in perspective.
 * Doors are modelled on the Midjourney set Hero chose (a sandstone doorway
 * with a winged lintel, and three carved wooden doors), not copied from it. */

/* Maps a w by h rectangle onto four corner points (TL, TR, BR, BL) with a CSS
 * matrix3d, so a flat SVG can sit on a wall that recedes into the picture. */
export function quadMatrix(w, h, [p0, p1, p2, p3]) {
  const [x0, y0] = p0,
    [x1, y1] = p1,
    [x2, y2] = p2,
    [x3, y3] = p3
  const dx1 = x1 - x2,
    dx2 = x3 - x2,
    dx3 = x0 - x1 + x2 - x3
  const dy1 = y1 - y2,
    dy2 = y3 - y2,
    dy3 = y0 - y1 + y2 - y3
  const den = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / den
  const k = (dx1 * dy3 - dx3 * dy1) / den
  const a = x1 - x0 + g * x1,
    b = x3 - x0 + k * x3
  const d = y1 - y0 + g * y1,
    e = y3 - y0 + k * y3
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`
}

/* Small seeded random so the stars and studs are the same on every render. */
export function rng(seed) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const STONE = 'url(#stone-grain)'

function Defs() {
  return (
    <defs>
      <filter id="stone-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.06  0 0 0 0 0.03  0 0 0 0.55 0" />
      </filter>
      <linearGradient id="sand" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#c99068" />
        <stop offset="1" stopColor="#a56f4d" />
      </linearGradient>
      <linearGradient id="sand-dark" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#8a5a3d" />
        <stop offset="1" stopColor="#6b4330" />
      </linearGradient>
      <radialGradient id="niche" cx="0.5" cy="0.55" r="0.75">
        <stop offset="0" stopColor="#5a3524" />
        <stop offset="1" stopColor="#1d0f09" />
      </radialGradient>
    </defs>
  )
}

/* ---------- Cosmos door: sandstone doorway, winged lintel, starry niche ---------- */
export function CosmosDoorArt({ lit = false }) {
  const r = rng(11)
  const stars = Array.from({ length: 64 }, (_, i) => ({
    x: 84 + r() * 132,
    y: 98 + r() * 330,
    s: 0.7 + r() * 1.9,
    d: 2 + r() * 4,
    t: r() * 4,
    big: r() > 0.86,
  }))
  const feathers = Array.from({ length: 9 }, (_, i) => i)
  return (
    <svg viewBox="0 0 300 500" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
      <Defs />
      {/* cornice slabs */}
      <rect x="0" y="0" width="300" height="34" rx="3" fill="url(#sand)" />
      <path d="M118 0V34M212 0V34" stroke="#5a3a28" strokeWidth="2" opacity="0.7" />
      {/* lintel with the winged disc */}
      <rect x="10" y="34" width="280" height="58" fill="url(#sand)" />
      <g fill="none" stroke="#6a4430" strokeWidth="1.6" strokeLinecap="round" opacity="0.9">
        <circle cx="150" cy="62" r="11" fill="#b98156" />
        <circle cx="150" cy="62" r="5" fill="#7a4f35" />
        {feathers.map((i) => (
          <g key={i}>
            <path d={`M${138 - i * 11} ${52 + i * 1.6}Q${100 - i * 11} ${54 + i * 2.4} ${70 - i * 11} ${60 + i * 2.2}`} />
            <path d={`M${162 + i * 11} ${52 + i * 1.6}Q${200 + i * 11} ${54 + i * 2.4} ${230 + i * 11} ${60 + i * 2.2}`} />
          </g>
        ))}
        <path d="M18 86H282" />
      </g>
      {/* jambs with carved columns of marks */}
      {[10, 220].map((x) => (
        <g key={x}>
          <rect x={x} y="92" width="70" height="400" fill="url(#sand)" />
          <rect x={x + 10} y="104" width="50" height="376" fill="none" stroke="#6a4430" strokeWidth="1.8" />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} transform={`translate(${x + 35} ${130 + i * 40})`} fill="none" stroke="#6a4430" strokeWidth="1.8" strokeLinecap="round">
              {i % 3 === 0 && <path d="M-12 -8h24M-12 6h24M0 -8V6" />}
              {i % 3 === 1 && (
                <>
                  <circle r="8" />
                  <circle r="2" fill="#6a4430" />
                </>
              )}
              {i % 3 === 2 && <path d="M-12 8l6-14 6 14 6-14 6 14" />}
            </g>
          ))}
        </g>
      ))}
      {/* the recess with the sky in it */}
      <rect x="80" y="92" width="140" height="398" fill="url(#niche)" />
      <rect x="80" y="92" width="140" height="22" fill="#000" opacity="0.28" />
      {stars.map((s, i) => (
        <g key={i} className="museum-star" style={{ animationDuration: `${s.d}s`, animationDelay: `-${s.t}s`, opacity: lit ? 1 : 0.8 }}>
          {s.big ? (
            <path
              d={`M${s.x} ${s.y - 3.4}L${s.x + 1} ${s.y - 1}L${s.x + 3.4} ${s.y}L${s.x + 1} ${s.y + 1}L${s.x} ${s.y + 3.4}L${s.x - 1} ${s.y + 1}L${s.x - 3.4} ${s.y}L${s.x - 1} ${s.y - 1}Z`}
              fill="#fff1cf"
            />
          ) : (
            <circle cx={s.x} cy={s.y} r={s.s * 0.8} fill="#ffe9bd" />
          )}
        </g>
      ))}
      <rect x="80" y="92" width="140" height="398" fill="none" stroke="#3a2012" strokeWidth="3" />
      {/* threshold */}
      <rect x="0" y="488" width="300" height="12" fill="url(#sand-dark)" />
      <rect x="0" y="0" width="300" height="500" filter={STONE} opacity="0.55" style={{ mixBlendMode: 'multiply' }} />
    </svg>
  )
}

/* ---------- Dark studded door (Medicine) ---------- */
export function StuddedDoorArt() {
  const rows = [150, 255, 360]
  return (
    <svg viewBox="0 0 260 480" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="wd-dark" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#4a2f21" />
          <stop offset="0.5" stopColor="#5c3a28" />
          <stop offset="1" stopColor="#3c2418" />
        </linearGradient>
        <pattern id="rosettes" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r="8" fill="none" stroke="#1d110a" strokeWidth="1.6" />
          <circle cx="11" cy="11" r="4" fill="none" stroke="#1d110a" strokeWidth="1.4" />
          <circle cx="11" cy="11" r="1.4" fill="#1d110a" />
        </pattern>
        <pattern id="grain-lines" width="6" height="40" patternUnits="userSpaceOnUse">
          <path d="M1 0V40M4 0V40" stroke="#1b0f08" strokeWidth="0.8" opacity="0.5" />
        </pattern>
      </defs>
      <rect width="260" height="480" fill="#3d2519" />
      {/* lintel */}
      <rect x="0" y="0" width="260" height="62" fill="url(#wd-dark)" />
      <rect x="8" y="8" width="244" height="46" fill="none" stroke="#1d110a" strokeWidth="2" />
      <rect x="94" y="12" width="72" height="38" fill="#2a1a11" stroke="#8a6a48" strokeWidth="1.2" />
      <g fill="none" stroke="#1d110a" strokeWidth="1.8" strokeLinecap="round">
        <path d="M16 30q14-14 28 0t28 0M188 30q14-14 28 0t28 0" />
      </g>
      {/* rosette posts */}
      <rect x="0" y="62" width="40" height="418" fill="url(#wd-dark)" />
      <rect x="220" y="62" width="40" height="418" fill="url(#wd-dark)" />
      <rect x="0" y="62" width="40" height="418" fill="url(#rosettes)" />
      <rect x="220" y="62" width="40" height="418" fill="url(#rosettes)" />
      {/* inner frame */}
      <rect x="40" y="62" width="180" height="418" fill="#2b1810" />
      <rect x="46" y="68" width="168" height="406" fill="url(#wd-dark)" />
      <rect x="46" y="68" width="168" height="406" fill="url(#grain-lines)" />
      {[88, 130, 172].map((x) => (
        <path key={x} d={`M${x} 68V474`} stroke="#1a0e07" strokeWidth="1.6" opacity="0.8" />
      ))}
      {rows.map((y) => (
        <g key={y} fill="#8c6a47" stroke="#2a190f" strokeWidth="1">
          {Array.from({ length: 11 }, (_, i) => (
            <circle key={i} cx={56 + i * 14.8} cy={y} r="3.6" />
          ))}
        </g>
      ))}
      {[78, 462].map((y) => (
        <g key={y} fill="#8c6a47" stroke="#2a190f" strokeWidth="1">
          {Array.from({ length: 11 }, (_, i) => (
            <circle key={i} cx={56 + i * 14.8} cy={y} r="3.4" />
          ))}
        </g>
      ))}
      {/* iron pulls */}
      {[84, 176].map((x) => (
        <g key={x}>
          <rect x={x - 6} y="200" width="12" height="22" rx="2" fill="#241810" stroke="#6c4e34" />
          <path d={`M${x} 218v24`} stroke="#241810" strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
      <circle cx="130" cy="290" r="9" fill="none" stroke="#8c6a47" strokeWidth="1.6" />
      <rect x="0" y="466" width="260" height="14" fill="#2f1c12" />
    </svg>
  )
}

/* ---------- Pale lattice-carved door (Medieval Africa) ---------- */
export function LatticeDoorArt() {
  return (
    <svg viewBox="0 0 260 480" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="wd-pale" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9c8264" />
          <stop offset="1" stopColor="#7a6248" />
        </linearGradient>
        <pattern id="lattice" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M0 0L20 20M20 0L0 20" stroke="#3a2a1c" strokeWidth="1.6" />
          <path d="M10 0V20M0 10H20" stroke="#3a2a1c" strokeWidth="0.9" opacity="0.7" />
          <circle cx="10" cy="10" r="2.6" fill="none" stroke="#3a2a1c" strokeWidth="1" />
        </pattern>
        <pattern id="beads" width="9" height="14" patternUnits="userSpaceOnUse">
          <ellipse cx="4.5" cy="7" rx="3.4" ry="5.4" fill="#8b7254" stroke="#3a2a1c" strokeWidth="0.9" />
        </pattern>
      </defs>
      <rect width="260" height="480" fill="#6e5841" />
      {/* carved outer border and lintel */}
      <rect x="0" y="0" width="260" height="480" fill="url(#wd-pale)" />
      <rect x="0" y="0" width="260" height="64" fill="url(#lattice)" opacity="0.95" />
      <rect x="0" y="64" width="34" height="416" fill="url(#lattice)" />
      <rect x="226" y="64" width="34" height="416" fill="url(#lattice)" />
      <rect x="90" y="10" width="80" height="44" fill="#7a6248" stroke="#3a2a1c" strokeWidth="1.6" />
      <rect x="96" y="16" width="68" height="32" fill="url(#lattice)" />
      {/* turned posts */}
      {[48, 212].map((cx) => (
        <g key={cx}>
          <rect x={cx - 11} y="64" width="22" height="404" fill="url(#wd-pale)" stroke="#3a2a1c" strokeWidth="1.2" />
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cx={cx} cy={84 + i * 32} rx={i % 3 === 0 ? 13 : 10} ry="8" fill="#8b7254" stroke="#3a2a1c" strokeWidth="1.2" />
          ))}
        </g>
      ))}
      {/* beaded reveals */}
      <rect x="66" y="70" width="12" height="398" fill="url(#beads)" />
      <rect x="182" y="70" width="12" height="398" fill="url(#beads)" />
      {/* plain plank door with a lattice square */}
      <rect x="78" y="70" width="104" height="398" fill="#8a7155" stroke="#3a2a1c" strokeWidth="1.6" />
      {[104, 130, 156].map((x) => (
        <path key={x} d={`M${x} 70V468`} stroke="#4a3826" strokeWidth="1.2" opacity="0.8" />
      ))}
      <rect x="106" y="190" width="48" height="52" fill="#6e5841" stroke="#3a2a1c" strokeWidth="1.6" />
      <rect x="110" y="194" width="40" height="44" fill="url(#lattice)" />
      <rect x="0" y="466" width="260" height="14" fill="#5a4630" />
    </svg>
  )
}

/* ---------- Star-studded door (Nubia and Kush) ---------- */
export function StarDoorArt() {
  const star = (cx, cy, r) => {
    const pts = []
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4 - Math.PI / 2
      const rr = i % 2 === 0 ? r : r * 0.38
      pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)}`)
    }
    return `M${pts.join('L')}Z`
  }
  const cols = [70, 100, 160, 190]
  return (
    <svg viewBox="0 0 260 480" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="wd-mid" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#6c5038" />
          <stop offset="0.5" stopColor="#7c5d44" />
          <stop offset="1" stopColor="#5e4430" />
        </linearGradient>
        <pattern id="scales" width="12" height="10" patternUnits="userSpaceOnUse">
          <path d="M0 10q6-12 12 0" fill="none" stroke="#1d130c" strokeWidth="1.2" />
        </pattern>
        <pattern id="pebbles" width="10" height="8" patternUnits="userSpaceOnUse">
          <ellipse cx="5" cy="4" rx="3.6" ry="2.8" fill="#4a3424" stroke="#1d130c" strokeWidth="0.8" />
        </pattern>
      </defs>
      <rect width="260" height="480" fill="#3c2a1d" />
      {/* beaded cornice and lintel */}
      <rect x="0" y="0" width="260" height="20" fill="url(#pebbles)" />
      <rect x="0" y="20" width="260" height="56" fill="#4a3424" />
      <rect x="0" y="20" width="260" height="56" fill="url(#scales)" opacity="0.9" />
      <rect x="92" y="28" width="76" height="40" fill="#6a5340" stroke="#1d130c" strokeWidth="1.4" />
      {[34, 226].map((cx) => (
        <path key={cx} d={star(cx, 48, 16)} fill="#2a1b12" stroke="#8a6d4d" strokeWidth="1" />
      ))}
      {/* carved posts */}
      <rect x="0" y="76" width="44" height="404" fill="#463121" />
      <rect x="216" y="76" width="44" height="404" fill="#463121" />
      <rect x="0" y="76" width="44" height="404" fill="url(#scales)" opacity="0.8" />
      <rect x="216" y="76" width="44" height="404" fill="url(#scales)" opacity="0.8" />
      {[0, 216].map((x) => (
        <g key={x} fill="none" stroke="#1d130c" strokeWidth="1.4">
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={i} x={x + 8} y={96 + i * 62} width="28" height="46" rx="14" />
          ))}
        </g>
      ))}
      {/* planks with star nails */}
      <rect x="44" y="76" width="172" height="400" fill="url(#wd-mid)" />
      {[87, 130, 173].map((x) => (
        <path key={x} d={`M${x} 76V476`} stroke="#241710" strokeWidth="1.6" opacity="0.85" />
      ))}
      <rect x="120" y="76" width="20" height="400" fill="#5a4230" opacity="0.7" />
      {cols.map((x, ci) =>
        Array.from({ length: 11 }, (_, i) => <path key={`${ci}-${i}`} d={star(x - (x > 130 ? 0 : 0), 104 + i * 34, i % 2 ? 6.5 : 8.5)} fill="#2a1b12" stroke="#a88660" strokeWidth="0.8" />)
      )}
      <g fill="#8a6d4d" stroke="#241710" strokeWidth="0.6">
        {Array.from({ length: 22 }, (_, i) => (
          <circle key={`l${i}`} cx="56" cy={92 + i * 17.5} r="2.2" />
        ))}
        {Array.from({ length: 22 }, (_, i) => (
          <circle key={`r${i}`} cx="204" cy={92 + i * 17.5} r="2.2" />
        ))}
      </g>
      <rect x="40" y="464" width="180" height="16" fill="#3a281b" />
    </svg>
  )
}

/* ---------- Carved wooden frame for the gallery ---------- */
let frameId = 0
export function CarvedFrame({ w, h, src, alt, thickness = 30 }) {
  const id = `cf${(frameId = (frameId + 1) % 1000)}`
  const t = thickness
  return (
    <svg viewBox={`0 0 ${w} ${h}`} width={w} height={h} role="img" aria-label={alt} style={{ display: 'block' }}>
      <defs>
        <linearGradient id={`${id}-wood`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4a2a18" />
          <stop offset="0.5" stopColor="#2e1a10" />
          <stop offset="1" stopColor="#3b2314" />
        </linearGradient>
        <pattern id={`${id}-chev`} width="16" height="14" patternUnits="userSpaceOnUse">
          <path d="M0 3L8 11L16 3" fill="none" stroke="#150b06" strokeWidth="2.6" />
          <path d="M0 3L8 11L16 3" fill="none" stroke="#7a4b2a" strokeWidth="1" transform="translate(0 -1)" />
        </pattern>
        <clipPath id={`${id}-in`}>
          <rect x={t + 2} y={t + 2} width={w - 2 * t - 4} height={h - 2 * t - 4} />
        </clipPath>
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-wood)`} />
      <rect x="2.5" y="2.5" width={w - 5} height={h - 5} fill="none" stroke="#caa04a" strokeWidth="1.6" opacity="0.85" />
      {/* carved band */}
      <rect x="9" y="9" width={w - 18} height={t - 14} fill={`url(#${id}-chev)`} />
      <rect x="9" y={h - t + 5} width={w - 18} height={t - 14} fill={`url(#${id}-chev)`} />
      <rect x="9" y="9" width={t - 14} height={h - 18} fill={`url(#${id}-chev)`} />
      <rect x={w - t + 5} y="9" width={t - 14} height={h - 18} fill={`url(#${id}-chev)`} />
      <rect x={t - 3} y={t - 3} width={w - 2 * t + 6} height={h - 2 * t + 6} fill="none" stroke="#caa04a" strokeWidth="1.4" opacity="0.9" />
      <rect x={t - 6} y={t - 6} width={w - 2 * t + 12} height={h - 2 * t + 12} fill="none" stroke="#120a05" strokeWidth="2" />
      <image href={src} x={t + 2} y={t + 2} width={w - 2 * t - 4} height={h - 2 * t - 4} preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-in)`} />
      <rect x={t + 2} y={t + 2} width={w - 2 * t - 4} height={h - 2 * t - 4} fill="none" stroke="#000" strokeOpacity="0.55" strokeWidth="3" />
      {/* soft sheen */}
      <rect width={w} height={h} fill="#fff" opacity="0.035" />
    </svg>
  )
}

/* Scholar Hall door: a plain white door, clean and minimal (2026-12-29). */
export function WhiteDoorArt() {
  return (
    <svg viewBox="0 0 260 480" width="100%" height="100%" aria-hidden="true" style={{ display: 'block' }}>
      <rect width="260" height="480" fill="#f6f5f1" />
      <rect x="22" y="24" width="216" height="432" fill="#ffffff" stroke="#d9d6cc" strokeWidth="2" />
      <rect x="44" y="48" width="172" height="170" fill="none" stroke="#e4e1d8" strokeWidth="2" />
      <rect x="44" y="244" width="172" height="190" fill="none" stroke="#e4e1d8" strokeWidth="2" />
      <circle cx="198" cy="244" r="7" fill="#b8a15a" />
    </svg>
  )
}
