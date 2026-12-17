import { U, circle, ellipseRadii, faceMatrix, faceRect, iso, pts, spts } from './campusGeometry'

/**
 * The four campus buildings and the trees (2026-12-05). Each building is a
 * model built from a photograph of a real African building of learning,
 * gathering or trade, set on a stone plinth like a museum diorama:
 *
 *   Classrooms  a Sudano-Sahelian mud-brick building in Djenné, Mali
 *   Library     the pylon of the Temple of Horus at Edfu, Ancient Kemet
 *   Bookstore   the conical tower of Great Zimbabwe, beside coursed granite
 *   Arcade      Musgum earthen shell houses from Pouss, Cameroon
 *
 * Flat walls are laid onto the faces of each model (see faceMatrix); round
 * buildings stand on round plinths. All photos share one moonlit grade.
 * Light falls from the upper left, so the left-facing walls are the lit
 * ones. A building that is "coming soon" keeps its doors dark.
 * Photo credits and licences: docs/campus-photo-credits.md.
 */
export const PAL = {
  // Moonlit, model-like materials (2026-12-05, Hero: "more serious ...
  // more realistic"): quieter colors, so the texture and shadows do the work.
  adobe: { top: '#6e523d', lit: '#9b7150', shade: '#5c412d', line: '#3f2c1d' },
  stone: { top: '#7c725e', lit: '#b2a481', shade: '#786c56', line: '#5a4f3d' },
  granite: { top: '#5e584b', lit: '#878070', shade: '#565041', line: '#3e3a2f' },
  clay: { lit: '#82695a', shade: '#3b2d27' },
  wood: '#2f1f14',
  gold: '#b8974f',
  glow: '#e9bd6a',
}

function Box({ x, y, z = 0, w, d, h, c }) {
  return (
    <g>
      <polygon
        points={pts([
          [x + w, y, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x + w, y, z + h],
        ])}
        fill={c.shade}
      />
      <polygon
        points={pts([
          [x, y + d, z],
          [x + w, y + d, z],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ])}
        fill={c.lit}
      />
      <polygon
        points={pts([
          [x, y, z + h],
          [x + w, y, z + h],
          [x + w, y + d, z + h],
          [x, y + d, z + h],
        ])}
        fill={c.top}
      />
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

const MEDIA = '/media/campus/buildings'

/**
 * Lamplight in a few real window openings of a face photo (2026-12-12,
 * campus parallax step 3). Each box is [x, y, w, h] in the photo's own
 * pixels plus a breathing period and offset in seconds: the light slowly
 * rises and falls, never flashes. Reduced motion holds it at a steady glow.
 */
function WindowLight({ face, at, from, to, z1, w, h, boxes }) {
  return (
    <g style={{ mixBlendMode: 'screen' }}>
      {boxes.map(([px, py, pw, ph, period, offset]) => {
        const t0 = from + ((to - from) * px) / w
        const t1 = from + ((to - from) * (px + pw)) / w
        const zt = z1 * (1 - py / h)
        const zb = z1 * (1 - (py + ph) / h)
        const quad = pts(faceRect({ face, at, from: t0, to: t1, z0: zb, z1: zt }))
        const style = { animationDuration: `${period}s`, animationDelay: `${-offset}s` }
        return (
          <g key={`${px},${py}`} className="campus-window" style={style}>
            <polygon points={quad} fill={PAL.glow} filter="url(#window-halo)" />
            <polygon points={quad} fill="#ffd994" />
          </g>
        )
      })}
    </g>
  )
}

// Openings found in the photos (parapet slots in Djenné, light slots in the
// Edfu pylon). Only some are lit, so the buildings feel lived in.
const DJENNE_WINDOWS = [
  [100, 82, 12, 33, 17, 3],
  [160, 81, 10, 32, 23, 11],
  [423, 75, 15, 32, 19, 7],
  [491, 74, 13, 32, 26, 18],
]
const EDFU_WINDOWS = [
  [122, 90, 16, 11, 21, 5],
  [424, 74, 18, 9, 16, 13],
  [548, 91, 14, 12, 24, 1],
]

/** The plaza's bulletin board: a wooden frame on two posts with a thatched hood and notices pinned to cork. */
export function BulletinBoard({ x, y }) {
  const x0 = x - 0.85
  const x1 = x + 0.85
  const zb = 0.55
  const zt = 1.45
  const at = (u, v) => [x0 + (x1 - x0) * u, y, zb + (zt - zb) * v]
  const notes = [
    [0.08, 0.3, 0.46, 0.86, '#efe6cf'],
    [0.36, 0.6, 0.56, 0.9, '#e8d7ae'],
    [0.66, 0.92, 0.36, 0.8, '#f2ead6'],
    [0.38, 0.58, 0.12, 0.44, '#d9c79a'],
  ]
  const post = (px) => (
    <polygon
      points={pts([
        [px - 0.07, y, 0],
        [px + 0.07, y, 0],
        [px + 0.07, y, zt + 0.12],
        [px - 0.07, y, zt + 0.12],
      ])}
      fill={PAL.wood}
    />
  )
  const [gx, gy] = iso(x, y)
  return (
    <g>
      <ellipse cx={gx} cy={gy + 2} rx="22" ry="6" fill="#000" opacity="0.35" />
      {post(x0 + 0.12)}
      {post(x1 - 0.12)}
      <polygon
        points={pts([
          [x0 - 0.07, y, zb - 0.07],
          [x1 + 0.07, y, zb - 0.07],
          [x1 + 0.07, y, zt + 0.07],
          [x0 - 0.07, y, zt + 0.07],
        ])}
        fill="#4a301b"
      />
      <polygon points={pts([at(0, 0), at(1, 0), at(1, 1), at(0, 1)])} fill="#9a7650" filter="url(#grain)" />
      {notes.map(([u0, u1, v0, v1, c], i) => {
        const [px, py] = iso(...at((u0 + u1) / 2, v1 - 0.06))
        return (
          <g key={i}>
            <polygon points={pts([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)])} fill={c} />
            <circle cx={px} cy={py} r="1" fill="#c0392b" />
          </g>
        )
      })}
      {/* thatched hood */}
      <polygon
        points={pts([
          [x0 - 0.24, y + 0.3, zt + 0.08],
          [x1 + 0.24, y + 0.3, zt + 0.08],
          [x1 + 0.12, y - 0.12, zt + 0.44],
          [x0 - 0.12, y - 0.12, zt + 0.44],
        ])}
        fill="#7a5d3a"
        filter="url(#grain)"
      />
      <polyline
        points={pts([
          [x0 - 0.24, y + 0.3, zt + 0.08],
          [x1 + 0.24, y + 0.3, zt + 0.08],
        ])}
        fill="none"
        stroke="#f1dcae"
        strokeOpacity="0.4"
        strokeWidth="1"
      />
    </g>
  )
}

/** A low stone base under each building, like the plinth of a museum model. */
function Plinth({ x, y, w, d, h = 0.16 }) {
  return (
    <g>
      <Box x={x} y={y} z={0} w={w} d={d} h={h} c={PLINTH} />
      <polyline
        points={pts([
          [x, y + d, h],
          [x + w, y + d, h],
          [x + w, y, h],
        ])}
        fill="none"
        stroke={PAL.gold}
        strokeOpacity="0.35"
        strokeWidth="1"
      />
    </g>
  )
}

const PLINTH = { top: '#3b342b', lit: '#2c2620', shade: '#1b1713' }

/** A round plinth; returns its top centre on screen. */
function RoundPlinth({ x, y, r, h = 0.18 }) {
  const [cx, cy] = iso(x, y, 0)
  const [rx, ry] = ellipseRadii(r)
  const top = cy - h * U
  return (
    <g>
      <path d={`M${cx - rx},${top} L${cx - rx},${cy} A${rx},${ry} 0 0 0 ${cx + rx},${cy} L${cx + rx},${top} Z`} fill={PLINTH.lit} />
      <path d={`M${cx},${top + ry} L${cx},${cy + ry} A${rx},${ry} 0 0 0 ${cx + rx},${cy} L${cx + rx},${top} A${rx},${ry} 0 0 1 ${cx},${top + ry} Z`} fill={PLINTH.shade} />
      <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill={PLINTH.top} />
      <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill="none" stroke={PAL.gold} strokeOpacity="0.3" strokeWidth="1" />
    </g>
  )
}

/** A photographed wall laid onto a face of the model. */
function Face({ href, w, h, shade = false, lit = false, ...face }) {
  return <image href={href} width={w} height={h} preserveAspectRatio="none" transform={faceMatrix({ ...face, w, h })} filter={shade ? 'url(#face-shade)' : lit ? 'url(#face-lit)' : undefined} />
}

/** Moonlight catching the lit edges of a box: its front corner and top front edge. */
function RimLight({ points }) {
  return <polyline points={pts(points)} fill="none" stroke="#f1dcae" strokeOpacity="0.4" strokeWidth="1.1" strokeLinecap="round" />
}

/**
 * Classrooms: a Sudano-Sahelian mud-brick building in Djenné, Mali (photo:
 * UNESCO / Francesco Bandarin, Old Towns of Djenné 107937, CC BY-SA 3.0 IGO).
 * The street front is rebuilt from the photograph without the trees, wires
 * and signboard that stand in front of it, and mirrored to face the quad.
 */
function ClassroomsHall({ lit }) {
  const X0 = 3.4
  const X1 = 8.4
  const Y0 = 5.7
  const Y1 = 8.5
  const wall = 2.67
  const roof = 2.35
  const door = faceRect({ face: 'y', at: Y1, from: 5.41, to: 6.03, z1: 1.77 })
  return (
    <g>
      <Plinth x={X0 - 0.3} y={Y0 - 0.3} w={X1 - X0 + 0.6} d={Y1 - Y0 + 0.6} />
      <g transform={`translate(0 ${-0.16 * U})`}>
        <polygon
          points={pts([
            [X0, Y0, roof],
            [X1, Y0, roof],
            [X1, Y1, roof],
            [X0, Y1, roof],
          ])}
          fill={PAL.adobe.top}
          filter="url(#grain)"
        />
        <polygon
          points={pts([
            [X0, Y0, roof],
            [X1, Y0, roof],
            [X1, Y0, wall],
            [X0, Y0, wall],
          ])}
          fill={PAL.adobe.shade}
        />
        <Face href={`${MEDIA}/djenne-side.webp`} w={260} h={320} face="x" at={X1} from={Y1} to={Y0} z1={wall} shade />
        <Face href={`${MEDIA}/djenne-front.webp`} w={600} h={391} face="y" at={Y1} from={X0} to={X1} z1={3.26} lit />
        <polygon points={pts(door)} fill={lit ? PAL.glow : '#1b1410'} opacity={lit ? 0.28 : 0.5} style={{ mixBlendMode: lit ? 'screen' : 'multiply' }} />
        <WindowLight face="y" at={Y1} from={X0} to={X1} z1={3.26} w={600} h={391} boxes={DJENNE_WINDOWS} />
        <RimLight
          points={[
            [X1, Y1, 0],
            [X1, Y1, wall],
            [X1, Y0, wall],
          ]}
        />
      </g>
    </g>
  )
}

/**
 * Library: the first pylon of the Temple of Horus at Edfu, Ancient Kemet
 * (modern-day Egypt), set in front of a stone hall (photo: Argenberg,
 * Wikimedia Commons).
 */
function LibraryHall({ lit }) {
  const c = PAL.stone
  const X0 = 15.3
  const X1 = 20.7
  const YF = 9.4
  const YB = 8.5
  const H = 5.4 * (351 / 680)
  const gapL = X0 + (X1 - X0) * (1160 / 2576)
  const gapR = X0 + (X1 - X0) * (1664 / 2576)
  const lintel = H * (1 - 285 / 1330)
  const door = faceRect({ face: 'y', at: YF, from: X0 + (X1 - X0) * (1180 / 2576), to: X0 + (X1 - X0) * (1410 / 2576), z1: H * (1 - 690 / 1330) })
  return (
    <g>
      <Plinth x={15.0} y={4.2} w={6.0} d={5.5} />
      <g transform={`translate(0 ${-0.16 * U})`}>
        <g filter="url(#grain)">
          <Box x={16} y={4.5} w={4} d={4} h={1.3} c={c} />
          <polygon
            points={pts([
              [20, 4.8, 0],
              [20, 8.1, 0],
              [20, 8.1, 1.05],
              [20, 4.8, 1.05],
            ])}
            fill="#3b3123"
            opacity="0.75"
          />
          {[5.1, 5.8, 6.5, 7.2, 7.9].map((yy) => {
            const [bx, by] = iso(20.12, yy, 0)
            const [tx, ty] = iso(20.12, yy, 1.05)
            return (
              <g key={yy}>
                <line x1={bx} y1={by} x2={tx} y2={ty} stroke={c.top} strokeWidth="5" />
                <path d={`M${tx - 6},${ty - 5} L${tx + 6},${ty - 5} L${tx + 3},${ty + 2} L${tx - 3},${ty + 2} Z`} fill={c.top} />
              </g>
            )
          })}
          <polyline
            points={pts([
              [20, 8.5, 1.3],
              [20, 4.5, 1.3],
            ])}
            fill="none"
            stroke={PAL.gold}
            strokeWidth="2.5"
          />
          {/* tops of the two towers, the lintel between them, and the inner wall seen through the gap */}
          <polygon
            points={pts([
              [X0, YB, H],
              [gapL, YB, H],
              [gapL, YF, H],
              [X0, YF, H],
            ])}
            fill={c.top}
          />
          <polygon
            points={pts([
              [gapR, YB, H],
              [X1, YB, H],
              [X1, YF, H],
              [gapR, YF, H],
            ])}
            fill={c.top}
          />
          <polygon
            points={pts([
              [gapL, YB, lintel],
              [gapR, YB, lintel],
              [gapR, YF, lintel],
              [gapL, YF, lintel],
            ])}
            fill={c.top}
          />
          <polygon
            points={pts([
              [gapL, YB, lintel],
              [gapL, YF, lintel],
              [gapL, YF, H],
              [gapL, YB, H],
            ])}
            fill={c.shade}
          />
        </g>
        <Face href={`${MEDIA}/edfu-side.webp`} w={150} h={387} face="x" at={X1} from={YF} to={YB} z1={H} shade />
        <Face href={`${MEDIA}/edfu-front.webp`} w={680} h={351} face="y" at={YF} from={X0} to={X1} z1={H} lit />
        {lit && <polygon points={pts(door)} fill={PAL.glow} opacity="0.5" style={{ mixBlendMode: 'screen' }} />}
        <WindowLight face="y" at={YF} from={X0} to={X1} z1={H} w={680} h={351} boxes={EDFU_WINDOWS} />
        <RimLight
          points={[
            [X1, YF, 0],
            [X1, YF, H],
            [gapR, YF, H],
          ]}
        />
        <RimLight
          points={[
            [gapL, YF, H],
            [X0, YF, H],
          ]}
        />
      </g>
    </g>
  )
}

/**
 * Bookstore: coursed granite with the chevron band of Great Zimbabwe, and the
 * conical tower of the Great Enclosure beside it (photo: Fanny Schertzer,
 * Wikimedia Commons).
 */
function Bookstore({ lit }) {
  const c = PAL.granite
  const chevron = (along, at, face, v0, v1, n) => {
    const out = []
    for (let i = 0; i <= n; i += 1) {
      const t = along[0] + ((along[1] - along[0]) * i) / n
      const v = i % 2 ? v1 : v0
      out.push(face === 'x' ? [at, t, v] : [t, at, v])
    }
    return pts(out)
  }
  // the tower photo: 300 by 296, its base nearly the full width
  const [tx, ty] = iso(2.85, 20.6, 0)
  const top = ty - 0.18 * U
  const tw = 92
  const th = tw * (296 / 300)
  const [brx, bry] = [tw / 2, (tw / 2) * Math.tan(Math.PI / 6)]
  return (
    <g>
      <Plinth x={3.2} y={15.2} w={5.6} d={5.1} />
      <g transform={`translate(0 ${-0.16 * U})`}>
        <Box x={3.5} y={15.5} w={5} d={4.5} h={1.7} c={c} />
        <Face href={`${MEDIA}/granite-wall.webp`} w={480} h={269} face="y" at={20} from={3.5} to={8.5} z1={1.7} lit />
        <Face href={`${MEDIA}/granite-wall.webp`} w={480} h={269} face="x" at={8.5} from={20} to={15.5} z1={1.7} shade />
        <g fill="none" stroke={c.top} strokeWidth="1.6" strokeOpacity="0.9">
          <polyline points={chevron([3.6, 8.4], 20, 'y', 1.18, 1.42, 16)} />
          <polyline points={chevron([15.6, 19.9], 8.5, 'x', 1.18, 1.42, 14)} />
        </g>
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
      </g>
      <g transform={`translate(0 ${-0.16 * U})`}>
        <RimLight
          points={[
            [8.5, 20, 0],
            [8.5, 20, 1.7],
            [8.5, 15.5, 1.7],
          ]}
        />
      </g>
      <RoundPlinth x={2.85} y={20.6} r={1.55} />
      <defs>
        <clipPath id="tower-base">
          <path d={`M${tx - brx},${top - th} L${tx + brx},${top - th} L${tx + brx},${top} A${brx},${bry} 0 0 1 ${tx - brx},${top} Z`} />
        </clipPath>
      </defs>
      <image href={`${MEDIA}/zimbabwe.webp`} x={tx - tw / 2} y={top + bry - th + 2} width={tw} height={th} clipPath="url(#tower-base)" />
    </g>
  )
}

/**
 * Arcade: Musgum "case obus" (shell houses) of earth, at Pouss, Cameroon
 * (photo: Cam0505, Wikimedia Commons).
 */
function Arcade({ lit }) {
  const [cx, cy] = iso(18, 18, 0)
  const W = 150
  const H = W * (467 / 520)
  const top = cy - 0.18 * U
  const left = cx - 0.52 * W
  const base = top + 16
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
      <RoundPlinth x={18.2} y={18.1} r={2.55} />
      <image href={`${MEDIA}/musgum.webp`} x={left} y={base - 0.985 * H} width={W} height={H} />
      <path
        d={`M${cx - 8},${base - 3} L${cx - 8},${base - 18} A8,8 0 0 1 ${cx + 8},${base - 18} L${cx + 8},${base - 3} Z`}
        fill={lit ? 'url(#arcade-door)' : '#1b1410'}
        stroke="#2a1d16"
        strokeWidth="1.5"
        opacity={lit ? 0.75 : 0.85}
      />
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
    const lightness = ((cx - x) / rx) * 0.5 + ((cy - y) / ry) * 0.5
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
      <path
        d={`M${bx + w * 0.05},${by} C${bx + w * 0.45},${by - h * 0.6} ${bx + w * 0.3},${by - h * 0.9} ${bx + w * 0.6},${by - h} C${bx + w * 0.55},${by - h * 0.85} ${bx + w * 1.25},${by - h * 0.55} ${bx + w},${by} Z`}
        fill="#4f4238"
      />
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

/**
 * MOCK (2026-12-16): the Museum, after the royal pyramids and offering
 * chapels of Meroë, Kingdom of Kush (modern-day Sudan). Steep sandstone
 * pyramids in a row, each with a small chapel on its east face, on a low
 * plinth. Drawn in code like the other buildings; not yet photo-based.
 */
const MEROE = { top: '#8a6a4c', lit: '#b98d5e', shade: '#6d5037', line: '#4a3524' }

function Pyramid({ x, y, w, h, courses = 12 }) {
  const x1 = x + w
  const y1 = y + w
  const cx = x + w / 2
  const cy = y + w / 2
  const apex = [cx, cy, h]
  const lines = []
  for (let k = 1; k < courses; k += 1) {
    const t = k / courses
    const ax = x + (cx - x) * t
    const bx = x1 - (x1 - cx) * t
    const ay = y + (cy - y) * t
    const by = y1 - (y1 - cy) * t
    const z = h * t
    lines.push(
      <polyline
        key={k}
        points={pts([
          [ax, by, z],
          [bx, by, z],
          [bx, ay, z],
        ])}
        fill="none"
        stroke={MEROE.line}
        strokeOpacity="0.55"
        strokeWidth="0.7"
      />
    )
  }
  return (
    <g>
      <polygon points={pts([[x1, y, 0], [x1, y1, 0], apex])} fill={MEROE.shade} filter="url(#grain)" />
      <polygon points={pts([[x, y1, 0], [x1, y1, 0], apex])} fill={MEROE.lit} filter="url(#grain)" />
      {lines}
      <polyline points={pts([[x, y1, 0], apex, [x1, y, 0]])} fill="none" stroke="#e9bd6a" strokeOpacity="0.25" strokeWidth="0.8" />
    </g>
  )
}

function MeroeMuseum({ lit }) {
  const rows = [
    { x: 2.95, y: 9.5, w: 2.0, h: 4.9, chapel: { y: 10.0, d: 0.8, h: 0.85, wd: 0.7 } },
    { x: 3.1, y: 11.7, w: 1.5, h: 3.7, chapel: { y: 12.0, d: 0.7, h: 0.68, wd: 0.6 } },
    { x: 3.2, y: 13.4, w: 1.15, h: 2.8, chapel: { y: 13.6, d: 0.6, h: 0.52, wd: 0.5 } },
  ]
  return (
    <g>
      <Plinth x={2.7} y={9.2} w={3.2} d={5.6} />
      {rows.map((r) => (
        <g key={r.y}>
          <Pyramid x={r.x} y={r.y} w={r.w} h={r.h} />
          <Box x={r.x + r.w} y={r.chapel.y} z={0.16} w={r.chapel.wd} d={r.chapel.d} h={r.chapel.h} c={MEROE} />
          <Door face="x" at={r.x + r.w + r.chapel.wd} along={r.chapel.y + r.chapel.d / 2} width={r.chapel.d * 0.4} height={r.chapel.h * 0.62} lit={lit} />
        </g>
      ))}
    </g>
  )
}

export const BUILDINGS = {
  classroom: { Draw: ClassroomsHall, depth: 12, anchor: [5.6, 5.6, 3.3] },
  library: { Draw: LibraryHall, depth: 24, anchor: [18, 6.5, 3.2] },
  bookstore: { Draw: Bookstore, depth: 24.5, anchor: [5.6, 17.4, 2.3], labelDx: -70 },
  museum: { Draw: MeroeMuseum, depth: 15.5, anchor: [4.0, 11.6, 5.2], labelDx: -75 },
  arcade: { Draw: Arcade, depth: 36, anchor: [19.6, 19.6, -0.4], below: true },
}

export { circle }
