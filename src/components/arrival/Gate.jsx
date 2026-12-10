import { usePrefersReducedMotion } from '../classroom/MediaBlocks'

/**
 * The SoveU gate (2026-12-10, Hero: "I want the gates to be stronger and
 * really read like an entrance"). One front elevation, after the temple
 * gateways of Ancient Kemet: two great sloping pylons with banners on tall
 * flagstaffs, a taller central gateway with a cavetto cornice and a winged
 * disk carrying the SoveU seal, cedar doors with bronze bands, a flight of
 * steps, fire bowls either side and a processional path running up to it.
 * Seen whole from a distance, it can only be an entrance.
 *
 * `open` (0 to 1) swings the doors inward. A stand-in drawn in code until
 * the layers from the locked prompt template replace it.
 */
const W = 1000
const H = 720

function Banner({ x, color, delay, still }) {
  return (
    <g>
      <rect x={x - 3} y="40" width="6" height="430" fill="#3d2914" />
      <circle cx={x} cy="38" r="7" fill="#e8c879" />
      <path
        d={`M${x + 3} 52 h46 l-10 22 l10 22 h-46 z`}
        fill={color}
        style={still ? undefined : { transformOrigin: `${x + 3}px 74px`, transformBox: 'view-box', animation: `banner-wave 3.4s ease-in-out ${delay}s infinite` }}
      />
      <path d={`M${x + 3} 60 h30`} stroke="#e8c879" strokeWidth="2" />
    </g>
  )
}

function FireBowl({ x, still }) {
  return (
    <g>
      <ellipse cx={x} cy="566" rx="60" ry="38" fill="#e8a54b" opacity="0.18" />
      <rect x={x - 6} y="560" width="12" height="70" fill="#3d2914" />
      <path d={`M${x - 26} 548 h52 l-10 16 h-32 z`} fill="#8a6a3e" stroke="#e8c879" strokeWidth="2" />
      <g style={still ? undefined : { transformOrigin: `${x}px 548px`, transformBox: 'view-box', animation: 'flame-sway 2.2s ease-in-out infinite' }}>
        <path d={`M${x} 548 C${x - 18} 536 ${x - 14} 516 ${x} 496 C${x + 14} 516 ${x + 18} 536 ${x} 548 Z`} fill="#e0603b" />
        <path d={`M${x} 548 C${x - 9} 540 ${x - 7} 528 ${x} 514 C${x + 7} 528 ${x + 9} 540 ${x} 548 Z`} fill="#f3c46b" />
      </g>
    </g>
  )
}

export default function Gate({ open = 0, className = '', style }) {
  const still = usePrefersReducedMotion()
  // Each door swings inward on its hinge: narrowing it reads as a swing.
  const swing = 1 - open * 0.92
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id="g-stone-l" x1="0" x2="1">
          <stop offset="0" stopColor="#c9a36a" />
          <stop offset="1" stopColor="#8a6a3e" />
        </linearGradient>
        <linearGradient id="g-stone-r" x1="0" x2="1">
          <stop offset="0" stopColor="#7c5c35" />
          <stop offset="1" stopColor="#4e3820" />
        </linearGradient>
        <linearGradient id="g-portal" x1="0" x2="1">
          <stop offset="0" stopColor="#b08a56" />
          <stop offset="1" stopColor="#6e5030" />
        </linearGradient>
        <linearGradient id="g-cornice" y1="0" y2="1">
          <stop offset="0" stopColor="#2a1c0d" />
          <stop offset="1" stopColor="#8a6a3e" />
        </linearGradient>
        <linearGradient id="g-cedar" x1="0" x2="1">
          <stop offset="0" stopColor="#3b2212" />
          <stop offset="0.5" stopColor="#6b3e1f" />
          <stop offset="1" stopColor="#3b2212" />
        </linearGradient>
        <radialGradient id="g-light" cx="50%" cy="65%" r="60%">
          <stop offset="0" stopColor="#fff4d6" />
          <stop offset="0.45" stopColor="#e8c879" />
          <stop offset="1" stopColor="#8a6a3e" />
        </radialGradient>
        <linearGradient id="g-path" y1="0" y2="1">
          <stop offset="0" stopColor="#5a4126" />
          <stop offset="1" stopColor="#2a1c0d" />
        </linearGradient>
        <pattern id="g-courses" width="40" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 21.5 H40" stroke="#2a1c0d" strokeOpacity="0.3" />
          <path d="M20 0 V22" stroke="#2a1c0d" strokeOpacity="0.12" />
        </pattern>
      </defs>

      {/* ground and the processional path up to the steps */}
      <rect x="0" y="628" width={W} height="92" fill="#1a120a" />
      <path d="M430 628 L570 628 L700 720 L300 720 Z" fill="url(#g-path)" />
      <path d="M430 628 L300 720 M570 628 L700 720" stroke="#d4a574" strokeOpacity="0.35" strokeWidth="2" />

      {/* banners on tall flagstaffs, rising above the pylons */}
      <Banner x={150} color="#1e1b4b" delay={0} still={still} />
      <Banner x={300} color="#8c5a3c" delay={0.6} still={still} />
      <Banner x={700} color="#8c5a3c" delay={0.3} still={still} />
      <Banner x={850} color="#1e1b4b" delay={0.9} still={still} />

      {/* left pylon: lit by the moon from the upper left */}
      <path d="M110 150 L390 150 L400 628 L60 628 Z" fill="url(#g-stone-l)" />
      <path d="M110 150 L390 150 L400 628 L60 628 Z" fill="url(#g-courses)" />
      <path d="M110 150 L60 628" stroke="#f1d28a" strokeOpacity="0.6" strokeWidth="5" />
      <path d="M96 150 Q120 112 86 98 L404 98 L398 150 Z" fill="url(#g-cornice)" />
      <path d="M86 98 L404 98" stroke="#e8c879" strokeWidth="4" />
      {/* right pylon: in shadow */}
      <path d="M610 150 L890 150 L940 628 L600 628 Z" fill="url(#g-stone-r)" />
      <path d="M610 150 L890 150 L940 628 L600 628 Z" fill="url(#g-courses)" />
      <path d="M890 150 L940 628" stroke="#e8c879" strokeOpacity="0.35" strokeWidth="5" />
      <path d="M904 150 Q880 112 914 98 L596 98 L602 150 Z" fill="url(#g-cornice)" />
      <path d="M596 98 L914 98" stroke="#e8c879" strokeWidth="4" />
      {/* carved gold bands across both pylons */}
      {[300, 330].map((y) => (
        <g key={y}>
          <path d={`M86 ${y} L404 ${y}`} stroke="#d4a574" strokeOpacity="0.55" strokeWidth="3" />
          <path d={`M596 ${y} L914 ${y}`} stroke="#d4a574" strokeOpacity="0.35" strokeWidth="3" />
        </g>
      ))}
      <path
        d="M90 315 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10"
        fill="none"
        stroke="#e8c879"
        strokeOpacity="0.7"
        strokeWidth="2.5"
      />
      <path
        d="M598 315 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10 l16 -10 l16 10"
        fill="none"
        stroke="#e8c879"
        strokeOpacity="0.45"
        strokeWidth="2.5"
      />

      {/* the central gateway, taller and set forward */}
      <rect x="386" y="190" width="228" height="438" fill="url(#g-portal)" />
      <rect x="386" y="190" width="228" height="438" fill="url(#g-courses)" />
      <path d="M372 190 Q392 150 360 136 L640 136 Q608 150 628 190 Z" fill="url(#g-cornice)" />
      <path d="M360 136 L640 136" stroke="#e8c879" strokeWidth="4" />
      <rect x="380" y="186" width="240" height="8" fill="#d4a574" />
      {/* winged disk with the SoveU seal */}
      <path d="M500 214 C460 200 420 206 396 222 C430 222 462 226 486 236 Z" fill="#e8c879" />
      <path d="M500 214 C540 200 580 206 604 222 C570 222 538 226 514 236 Z" fill="#e8c879" />
      <circle cx="500" cy="226" r="26" fill="#1e1b4b" stroke="#e8c879" strokeWidth="4" />
      <image href="/media/campus/buildings/soveu-logo.webp" x="478" y="204" width="44" height="44" preserveAspectRatio="xMidYMid meet" />

      {/* the doorway: light behind, cedar doors in front */}
      <rect x="426" y="268" width="148" height="342" fill="url(#g-light)" />
      <g style={{ transform: `scaleX(${swing})`, transformOrigin: '426px 0', transformBox: 'view-box' }}>
        <rect x="426" y="268" width="74" height="342" fill="url(#g-cedar)" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x="426" y={292 + i * 54} width="74" height="5" fill="#b8862f" />
            {[436, 454, 472, 490].map((cx) => (
              <circle key={cx} cx={cx} cy={294 + i * 54} r="3.5" fill="#e8c879" />
            ))}
          </g>
        ))}
        <circle cx="490" cy="440" r="6" fill="none" stroke="#e8c879" strokeWidth="3" />
      </g>
      <g style={{ transform: `scaleX(${swing})`, transformOrigin: '574px 0', transformBox: 'view-box' }}>
        <rect x="500" y="268" width="74" height="342" fill="url(#g-cedar)" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <g key={i}>
            <rect x="500" y={292 + i * 54} width="74" height="5" fill="#b8862f" />
            {[510, 528, 546, 564].map((cx) => (
              <circle key={cx} cx={cx} cy={294 + i * 54} r="3.5" fill="#e8c879" />
            ))}
          </g>
        ))}
        <circle cx="510" cy="440" r="6" fill="none" stroke="#e8c879" strokeWidth="3" />
      </g>
      {/* door frame */}
      <path d="M420 610 V262 H580 V610" fill="none" stroke="#2a1c0d" strokeWidth="10" />
      <path d="M420 610 V262 H580 V610" fill="none" stroke="#e8c879" strokeOpacity="0.5" strokeWidth="2" />

      {/* steps */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={400 - i * 16} y={610 + i * 6} width={200 + i * 32} height="6" fill={i % 2 ? '#8a6a3e' : '#a5814f'} />
          <path d={`M${400 - i * 16} ${610 + i * 6} h${200 + i * 32}`} stroke="#e8c879" strokeOpacity="0.4" />
        </g>
      ))}

      {/* fire bowls either side of the steps */}
      <FireBowl x={350} still={still} />
      <FireBowl x={650} still={still} />
    </svg>
  )
}
