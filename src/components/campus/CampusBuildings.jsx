import { U, circle, ellipseRadii, iso, pts, spts } from './campusGeometry'

/**
 * The four campus buildings and the trees, drawn in code (2026-12-05).
 * Each building borrows from an African architectural tradition of
 * learning and gathering, simplified to clean shapes so it reads as a
 * drawing, not a rendering:
 *
 *   Classrooms  Sudano-Sahelian adobe, after the mud-brick learning halls of
 *               Timbuktu and Djenné: buttressed walls, rows of toron beams,
 *               a tapering tower.
 *   Library     A Kemetic "house of life": a gateway of two sloped towers,
 *               a gold cornice, and a columned hall.
 *   Bookstore   Great Zimbabwe granite: coursed stone, a chevron band, and
 *               a conical tower beside it.
 *   Arcade      A domed earthen pavilion after Musgum houses, with raised
 *               chevrons and a doorway lit blue and violet.
 *
 * Light falls from the upper left, so the left-facing walls are the lit
 * ones. A building that is "coming soon" keeps its doors dark.
 */
export const PAL = {
  // Moonlit, model-like materials (2026-12-05, Hero: "more serious ...
  // more realistic"): quieter colors, so the texture and shadows do the work.
  adobe: { top: '#b38b66', lit: '#9b7150', shade: '#5c412d', line: '#3f2c1d' },
  stone: { top: '#cbbf9f', lit: '#b2a481', shade: '#786c56', line: '#5a4f3d' },
  granite: { top: '#a39a88', lit: '#878070', shade: '#565041', line: '#3e3a2f' },
  clay: { lit: '#82695a', shade: '#3b2d27' },
  wood: '#2f1f14',
  gold: '#b8974f',
  glow: '#e9bd6a',
}

function Box({ x, y, z = 0, w, d, h, c }) {
  return (
    <g>
      <polygon points={pts([[x + w, y, z], [x + w, y + d, z], [x + w, y + d, z + h], [x + w, y, z + h]])} fill={c.shade} />
      <polygon points={pts([[x, y + d, z], [x + w, y + d, z], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={c.lit} />
      <polygon points={pts([[x, y, z + h], [x + w, y, z + h], [x + w, y + d, z + h], [x, y + d, z + h]])} fill={c.top} />
    </g>
  )
}

/** A box whose top is smaller than its base: sloped walls. */
function Taper({ x, y, z = 0, w, d, h, t, c }) {
  const top = z + h
  return (
    <g>
      <polygon points={pts([[x + w, y, z], [x + w, y + d, z], [x + w - t, y + d - t, top], [x + w - t, y + t, top]])} fill={c.shade} />
      <polygon points={pts([[x, y + d, z], [x + w, y + d, z], [x + w - t, y + d - t, top], [x + t, y + d - t, top]])} fill={c.lit} />
      <polygon points={pts([[x + t, y + t, top], [x + w - t, y + t, top], [x + w - t, y + d - t, top], [x + t, y + d - t, top]])} fill={c.top} />
    </g>
  )
}

/** An arched doorway on the wall facing +x (screen right) or +y (screen left). */
function Door({ face, at, along, width, height, lit, glow = PAL.glow, fill }) {
  const half = width / 2
  const arch = []
  for (let i = 0; i <= 8; i += 1) {
    const a = Math.PI - (i / 8) * Math.PI
    arch.push([along + Math.cos(a) * half, height - half + Math.sin(a) * half])
  }
  const outline = [[along - half, 0], ...arch, [along + half, 0]]
  const p = outline.map(([t, v]) => (face === 'x' ? iso(at, t, v) : iso(t, at, v)))
  return <polygon points={spts(p)} fill={lit ? fill || glow : '#1b1410'} opacity={lit ? 0.95 : 0.9} />
}

function Toron({ face, at, from, to, v, out = 0.32, step = 0.9 }) {
  const lines = []
  for (let t = from; t <= to + 0.001; t += step) {
    const a = face === 'x' ? iso(at, t, v) : iso(t, at, v)
    const b = face === 'x' ? iso(at + out, t, v) : iso(t, at + out, v)
    lines.push(<line key={`${face}${at}${t.toFixed(2)}${v}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />)
  }
  return lines
}

function Pinnacles({ face, at, from, to, z, step = 1, fill }) {
  const out = []
  for (let t = from; t <= to + 0.001; t += step) {
    const [sx, sy] = face === 'x' ? iso(at, t, z) : iso(t, at, z)
    out.push(<rect key={`${face}${at}${t.toFixed(2)}`} x={sx - 3.5} y={sy - 11} width="7" height="12" rx="3.5" fill={fill} />)
  }
  return out
}

function ClassroomsHall({ lit }) {
  const c = PAL.adobe
  return (
    <g>
      <Box x={3} y={3.5} w={6} d={5} h={2.0} c={c} />
      {/* buttress ridges */}
      {[3.7, 5.2, 6.7, 8.2].map((xx) => (
        <polyline key={`b${xx}`} points={pts([[xx, 8.5, 0], [xx, 8.5, 2.0]])} stroke={c.top} strokeOpacity="0.5" strokeWidth="3" />
      ))}
      {[4.2, 5.7].map((yy) => (
        <polyline key={`bx${yy}`} points={pts([[9, yy, 0], [9, yy, 2.0]])} stroke={c.lit} strokeOpacity="0.45" strokeWidth="3" />
      ))}
      {/* toron: palm-wood beams that stick out of the walls */}
      <g stroke={PAL.wood} strokeWidth="2.4" strokeLinecap="round">
        <Toron face="y" at={8.5} from={4.4} to={8.4} v={0.7} />
        <Toron face="y" at={8.5} from={4.4} to={8.4} v={1.4} />
        <Toron face="x" at={9} from={3.9} to={5.7} v={0.7} />
        <Toron face="x" at={9} from={3.9} to={5.7} v={1.4} />
      </g>
      <Pinnacles face="y" at={8.5} from={4.6} to={8.6} z={2.0} fill={c.lit} />
      <Pinnacles face="x" at={9} from={3.6} to={8.6} z={2.0} fill={c.shade} />
      {/* upper story */}
      <Box x={4.3} y={4.6} w={3.4} d={2.8} h={0.95} z={2.0} c={c} />
      <g stroke={PAL.wood} strokeWidth="2.2" strokeLinecap="round">
        <Toron face="y" at={7.4} from={4.7} to={7.4} v={2.5} step={0.9} />
        <Toron face="x" at={7.7} from={4.9} to={7.1} v={2.5} step={0.9} />
      </g>
      <Pinnacles face="y" at={7.4} from={4.5} to={7.7} z={2.95} step={0.8} fill={c.lit} />
      <Pinnacles face="x" at={7.7} from={4.6} to={7.4} z={2.95} step={0.7} fill={c.shade} />
      {/* windows and the main door, facing the quad */}
      {[5.0, 6.4, 7.8].map((xx) => (
        <polygon key={`w${xx}`} points={pts([[xx, 8.5, 0.95], [xx + 0.35, 8.5, 0.95], [xx + 0.35, 8.5, 1.35], [xx, 8.5, 1.35]])} fill={lit ? '#e9a850' : '#24180f'} opacity="0.85" />
      ))}
      <Door face="x" at={9} along={7.1} width={1.0} height={1.4} lit={lit} />
      {/* tapering tower at the left corner, like the minaret towers of
          Timbuktu's and Djenné's mud-brick halls */}
      <Taper x={2.4} y={7.3} w={1.9} d={1.9} h={4.3} t={0.6} c={c} />
      <g stroke={PAL.wood} strokeWidth="2.2" strokeLinecap="round">
        {[1.0, 2.0, 3.0].map((v) => {
          const t = 0.6 * (v / 4.3)
          return (
            <g key={v}>
              <Toron face="y" at={9.2 - t} from={2.7 + t} to={3.9 - t} v={v} step={0.55} out={0.28} />
              <Toron face="x" at={4.3 - t} from={7.6 + t} to={8.8 - t} v={v} step={0.55} out={0.28} />
            </g>
          )
        })}
      </g>
    </g>
  )
}

function LibraryHall({ lit }) {
  const c = PAL.stone
  return (
    <g>
      <Box x={15.5} y={4} w={5} d={4.5} h={1.8} c={c} />
      {/* columned hall along the right wall */}
      <polygon points={pts([[20.5, 4.4, 0], [20.5, 8.1, 0], [20.5, 8.1, 1.45], [20.5, 4.4, 1.45]])} fill="#3b3123" opacity="0.75" />
      {[4.7, 5.4, 6.1, 6.8, 7.5].map((yy) => {
        const [bx, by] = iso(20.62, yy, 0)
        const [tx, ty] = iso(20.62, yy, 1.45)
        return (
          <g key={yy}>
            <line x1={bx} y1={by} x2={tx} y2={ty} stroke={c.top} strokeWidth="5" />
            <path d={`M${tx - 6},${ty - 5} L${tx + 6},${ty - 5} L${tx + 3},${ty + 2} L${tx - 3},${ty + 2} Z`} fill={c.top} />
          </g>
        )
      })}
      {/* gold cornice */}
      <polyline points={pts([[15.5, 8.5, 1.8], [20.5, 8.5, 1.8], [20.5, 4, 1.8]])} fill="none" stroke={PAL.gold} strokeWidth="2.5" />
      {/* gateway: two sloped towers and the door between them */}
      <Taper x={16} y={8.5} w={1.75} d={0.95} h={2.9} t={0.24} c={c} />
      <Box x={17.75} y={8.65} w={0.5} d={0.7} h={2.25} c={c} />
      <Taper x={18.25} y={8.5} w={1.75} d={0.95} h={2.9} t={0.24} c={c} />
      <polyline points={pts([[16.24, 9.21, 2.9], [17.51, 9.21, 2.9]])} stroke={PAL.gold} strokeWidth="2.5" />
      <polyline points={pts([[18.49, 9.21, 2.9], [19.76, 9.21, 2.9]])} stroke={PAL.gold} strokeWidth="2.5" />
      <Door face="y" at={9.35} along={18} width={0.46} height={1.65} lit={lit} />
      {/* carved bands on the towers */}
      {[0.9, 1.9].map((v) => (
        <g key={v} stroke={c.line} strokeOpacity="0.55" strokeWidth="1.5">
          <polyline points={pts([[16.05, 9.43, v], [17.7, 9.43, v]])} />
          <polyline points={pts([[18.3, 9.43, v], [19.95, 9.43, v]])} />
        </g>
      ))}
    </g>
  )
}

function Bookstore({ lit }) {
  const c = PAL.granite
  const [tx, ty] = iso(2.95, 20.45, 0)
  const [rx0, ry0] = ellipseRadii(0.8)
  const [rx1, ry1] = ellipseRadii(0.45)
  const th = 2.8 * U
  const chevron = (along, at, face, v0, v1, n) => {
    const out = []
    for (let i = 0; i <= n; i += 1) {
      const t = along[0] + ((along[1] - along[0]) * i) / n
      const v = i % 2 ? v1 : v0
      out.push(face === 'x' ? [at, t, v] : [t, at, v])
    }
    return pts(out)
  }
  return (
    <g>
      <Box x={3.5} y={15.5} w={5} d={4.5} h={1.7} c={c} />
      {/* coursed stone */}
      <g stroke={c.line} strokeOpacity="0.35" strokeWidth="1">
        {[0.2, 0.4, 0.6, 0.8, 1.0, 1.55].map((v) => (
          <g key={v}>
            <polyline points={pts([[3.5, 20, v], [8.5, 20, v]])} />
            <polyline points={pts([[8.5, 15.5, v], [8.5, 20, v]])} />
          </g>
        ))}
      </g>
      {/* chevron band */}
      <g fill="none" stroke={c.top} strokeWidth="1.6" strokeOpacity="0.9">
        <polyline points={chevron([3.6, 8.4], 20, 'y', 1.18, 1.42, 16)} />
        <polyline points={chevron([15.6, 19.9], 8.5, 'x', 1.18, 1.42, 14)} />
      </g>
      {/* conical tower, after the one inside the Great Enclosure */}
      <path
        d={`M${tx - rx0},${ty} L${tx - rx1},${ty - th} A${rx1},${ry1} 0 0 0 ${tx + rx1},${ty - th} L${tx + rx0},${ty} A${rx0},${ry0} 0 0 1 ${tx - rx0},${ty} Z`}
        fill={c.lit}
      />
      <path d={`M${tx},${ty + ry0} L${tx},${ty - th + ry1} L${tx + rx1},${ty - th} L${tx + rx0},${ty} A${rx0},${ry0} 0 0 1 ${tx},${ty + ry0} Z`} fill={c.shade} opacity="0.6" />
      <ellipse cx={tx} cy={ty - th} rx={rx1} ry={ry1} fill={c.top} />
      {[0.5, 1.1, 1.7, 2.3].map((v) => {
        const k = v / 2.8
        const rx = rx0 + (rx1 - rx0) * k
        const ry = ry0 + (ry1 - ry0) * k
        const cy = ty - v * U
        return <path key={v} d={`M${tx - rx},${cy} A${rx},${ry} 0 0 0 ${tx + rx},${cy}`} fill="none" stroke={c.line} strokeOpacity="0.5" strokeWidth="1.2" />
      })}
      {/* door and striped awning */}
      <Door face="x" at={8.5} along={17.6} width={0.9} height={1.1} lit={lit} />
      {[0, 1, 2, 3].map((i) => (
        <polygon
          key={i}
          points={pts([
            [8.5, 17.05 + i * 0.275, 1.2],
            [8.5, 17.325 + i * 0.275, 1.2],
            [8.95, 17.325 + i * 0.275, 1.0],
            [8.95, 17.05 + i * 0.275, 1.0],
          ])}
          fill={i % 2 ? '#141414' : PAL.gold}
        />
      ))}
      {/* pennant */}
      <line x1={iso(8.9, 20.3, 0)[0]} y1={iso(8.9, 20.3, 0)[1]} x2={iso(8.9, 20.3, 2.9)[0]} y2={iso(8.9, 20.3, 2.9)[1]} stroke="#2b241e" strokeWidth="2" />
      <polygon points={pts([[8.9, 20.3, 2.85], [8.9, 20.3, 2.35], [9.9, 20.3, 2.6]])} fill={PAL.gold} />
      <polygon points={pts([[8.9, 20.3, 2.65], [8.9, 20.3, 2.55], [9.5, 20.3, 2.6]])} fill="#141414" />
    </g>
  )
}

function Dome({ x, y, r, H, chevrons = true, door, lit }) {
  const [cx, cy] = iso(x, y, 0)
  const [rx, ry] = ellipseRadii(r)
  const h = H * U
  const d = `M${cx - rx},${cy} C${cx - rx},${cy - h * 0.55} ${cx - rx * 0.35},${cy - h * 0.95} ${cx},${cy - h} C${cx + rx * 0.35},${cy - h * 0.95} ${cx + rx},${cy - h * 0.55} ${cx + rx},${cy} A${rx},${ry} 0 0 1 ${cx - rx},${cy} Z`
  const id = `dome-${x}-${y}`
  const rows = []
  if (chevrons) {
    for (let k = 1; k <= 6; k += 1) {
      const f = k / 7.2
      const yy = cy - h * f
      const half = rx * Math.sqrt(Math.max(0, 1 - f * f)) * 0.82
      const n = Math.max(2, Math.round((half * 2) / 16))
      for (let i = 0; i < n; i += 1) {
        const px = cx - half + ((i + 0.5) * (half * 2)) / n
        rows.push(<path key={`${k}-${i}`} d={`M${px - 4},${yy - 4} L${px},${yy + 2} L${px + 4},${yy - 4}`} fill="none" stroke="#a08672" strokeOpacity="0.45" strokeWidth="1.3" />)
      }
    }
  }
  return (
    <g>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor={PAL.clay.lit} />
          <stop offset="1" stopColor={PAL.clay.shade} />
        </linearGradient>
      </defs>
      <path d={d} fill={`url(#${id})`} />
      {rows}
      {door && (
        <path
          d={`M${cx - 11},${cy + ry - 1} L${cx - 11},${cy + ry - 24} A11,11 0 0 1 ${cx + 11},${cy + ry - 24} L${cx + 11},${cy + ry - 1} Z`}
          fill={lit ? 'url(#arcade-door)' : '#1b1410'}
        />
      )}
    </g>
  )
}

function Arcade({ lit }) {
  const [cx, cy] = iso(18, 18, 0)
  return (
    <g>
      <defs>
        <linearGradient id="arcade-door" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9c6bd6" />
          <stop offset="1" stopColor="#4a7fd0" />
        </linearGradient>
        <radialGradient id="arcade-glow">
          <stop offset="0" stopColor="#6d63c9" stopOpacity="0.35" />
          <stop offset="1" stopColor="#7a5cff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {lit && <ellipse cx={cx} cy={cy + 34} rx="120" ry="42" fill="url(#arcade-glow)" />}
      <Dome x={20.6} y={16.3} r={1.0} H={1.9} />
      <Dome x={18} y={18} r={2.0} H={3.4} door lit={lit} />
    </g>
  )
}

function seeded(seed) {
  let v = seed
  return () => {
    v = (v * 9301 + 49297) % 233280
    return v / 233280
  }
}

/** A crown of many small leaf clumps, darker below and lighter on top-left. */
function Foliage({ cx, cy, rx, ry, n, seed, tones }) {
  const rand = seeded(seed)
  const clumps = []
  for (let i = 0; i < n; i += 1) {
    const a = rand() * Math.PI * 2
    const r = Math.sqrt(rand())
    const x = cx + Math.cos(a) * rx * r
    const y = cy + Math.sin(a) * ry * r
    const size = 2.6 + rand() * 3.6
    // lighter clumps up and to the left, where the moonlight falls
    const lightness = (cx - x) / rx * 0.5 + (cy - y) / ry * 0.5
    const tone = tones[Math.max(0, Math.min(tones.length - 1, Math.round(1 + lightness * 1.5)))]
    clumps.push({ x, y, size, tone, key: i })
  }
  clumps.sort((p, q) => p.y - q.y)
  return clumps.map((c) => <ellipse key={c.key} cx={c.x} cy={c.y} rx={c.size * 1.3} ry={c.size} fill={c.tone} />)
}

const LEAVES = ['#1d2617', '#26321d', '#334227', '#43552f']

export function Baobab({ x, y, s = 1 }) {
  const [bx, by] = iso(x, y, 0)
  const w = 12 * s
  const h = 44 * s
  return (
    <g>
      <path
        d={`M${bx - w},${by} C${bx - w * 1.25},${by - h * 0.55} ${bx - w * 0.55},${by - h * 0.85} ${bx - w * 0.6},${by - h} L${bx + w * 0.6},${by - h} C${bx + w * 0.55},${by - h * 0.85} ${bx + w * 1.25},${by - h * 0.55} ${bx + w},${by} Z`}
        fill="#7d6a5a"
      />
      <path d={`M${bx + w * 0.05},${by} C${bx + w * 0.45},${by - h * 0.6} ${bx + w * 0.3},${by - h * 0.9} ${bx + w * 0.6},${by - h} C${bx + w * 0.55},${by - h * 0.85} ${bx + w * 1.25},${by - h * 0.55} ${bx + w},${by} Z`} fill="#4f4238" />
      {[0.25, 0.5, 0.72].map((f) => (
        <path key={f} d={`M${bx - w * 0.9},${by - h * f} q${w * 0.9},${3 * s} ${w * 1.8},0`} fill="none" stroke="#3e342c" strokeOpacity="0.55" strokeWidth={0.9 * s} />
      ))}
      <g stroke="#4f4238" strokeWidth={2.6 * s} strokeLinecap="round" fill="none">
        <path d={`M${bx - w * 0.4},${by - h} q${-w * 0.8},${-h * 0.22} ${-w * 1.9},${-h * 0.3}`} />
        <path d={`M${bx - w * 0.1},${by - h} q${-w * 0.2},${-h * 0.35} ${-w * 0.45},${-h * 0.52}`} />
        <path d={`M${bx + w * 0.25},${by - h} q${w * 0.5},${-h * 0.3} ${w * 1.3},${-h * 0.44}`} />
        <path d={`M${bx + w * 0.5},${by - h} q${w * 1.1},${-h * 0.04} ${w * 2.0},${-h * 0.15}`} />
      </g>
      <Foliage cx={bx - w * 1.9} cy={by - h * 1.32} rx={w * 1.0} ry={w * 0.5} n={16} seed={Math.round(x * 13 + y)} tones={LEAVES} />
      <Foliage cx={bx - w * 0.45} cy={by - h * 1.53} rx={w * 0.9} ry={w * 0.45} n={14} seed={Math.round(x * 7 + y * 3)} tones={LEAVES} />
      <Foliage cx={bx + w * 1.3} cy={by - h * 1.45} rx={w * 1.0} ry={w * 0.5} n={16} seed={Math.round(x * 5 + y * 11)} tones={LEAVES} />
      <Foliage cx={bx + w * 2.0} cy={by - h * 1.15} rx={w * 0.8} ry={w * 0.4} n={12} seed={Math.round(x * 17 + y * 2)} tones={LEAVES} />
    </g>
  )
}

export function Acacia({ x, y, s = 1 }) {
  const [bx, by] = iso(x, y, 0)
  return (
    <g>
      <path
        d={`M${bx},${by} L${bx - 1 * s},${by - 12 * s} L${bx - 6 * s},${by - 21 * s} M${bx - 1 * s},${by - 12 * s} L${bx + 7 * s},${by - 21 * s} M${bx + 2 * s},${by - 16 * s} L${bx + 1 * s},${by - 22 * s}`}
        stroke="#3f3127"
        strokeWidth={1.8 * s}
        strokeLinecap="round"
        fill="none"
      />
      <Foliage cx={bx} cy={by - 23 * s} rx={19 * s} ry={4.5 * s} n={Math.round(26 * s)} seed={Math.round(x * 31 + y * 7)} tones={LEAVES} />
    </g>
  )
}

export function Lamp({ x, y }) {
  const [bx, by] = iso(x, y, 0)
  return (
    <g>
      <line x1={bx} y1={by} x2={bx} y2={by - 16} stroke="#2f261e" strokeWidth="1.6" />
      <circle cx={bx} cy={by - 17} r="8" fill="url(#lamp-glow)" />
      <circle cx={bx} cy={by - 17} r="2.2" fill={PAL.glow} />
    </g>
  )
}

export function Scholar({ x, y, tone }) {
  const [bx, by] = iso(x, y, 0)
  return (
    <g>
      <rect x={bx - 1.6} y={by - 7.5} width="3.2" height="6.5" rx="1.4" fill={tone} />
      <circle cx={bx} cy={by - 9.4} r="1.8" fill="#4a3426" />
    </g>
  )
}

export const BUILDINGS = {
  classroom: { Draw: ClassroomsHall, depth: 11, anchor: [5.6, 5.6, 3.3] },
  library: { Draw: LibraryHall, depth: 24, anchor: [18, 6.5, 3.2] },
  bookstore: { Draw: Bookstore, depth: 24.5, anchor: [5.6, 17.4, 2.3] },
  arcade: { Draw: Arcade, depth: 36, anchor: [19.6, 19.6, -0.4], below: true },
}

export { circle }
