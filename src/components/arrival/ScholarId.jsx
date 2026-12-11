import { Link } from 'react-router-dom'

/**
 * The scholar ID (2026-12-10, Hero: "make the student id image stronger").
 * Drawn as a real card you could hold: ID-card proportions, deep indigo with
 * a fine gold guilloche (the engraved lines on banknotes and passports), a
 * gold foil header, a photo window, a contact chip, a holographic SoveU seal
 * and a lanyard slot. The words are the approved ones, unchanged.
 *
 * `stampRef` lets the parent fade the "Admitted" stamp in as you scroll
 * without re-rendering. Buttons sit below the card, not on it.
 */
function Guilloche() {
  // Static SVG: overlapping rosette rings, drawn once.
  const rings = Array.from({ length: 14 }, (_, i) => i)
  return (
    <svg className="absolute inset-0 h-full w-full" viewBox="0 0 320 200" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="#e8c879" strokeOpacity="0.09" strokeWidth="0.6">
        {rings.map((i) => (
          <ellipse key={`a${i}`} cx="250" cy="120" rx={30 + i * 9} ry={18 + i * 7} transform={`rotate(${i * 7} 250 120)`} />
        ))}
        {rings.map((i) => (
          <circle key={`b${i}`} cx="40" cy="30" r={20 + i * 10} />
        ))}
      </g>
    </svg>
  )
}

function Chip() {
  return (
    <svg viewBox="0 0 40 30" className="h-7 w-9" aria-hidden="true">
      <defs>
        <linearGradient id="sid-chip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f3d98f" />
          <stop offset="0.5" stopColor="#b8862f" />
          <stop offset="1" stopColor="#f0cf7e" />
        </linearGradient>
      </defs>
      <rect x="0.5" y="0.5" width="39" height="29" rx="5" fill="url(#sid-chip)" stroke="#7a5a26" />
      <path d="M0 10 H13 M0 20 H13 M27 10 H40 M27 20 H40 M13 0 V30 M27 0 V30 M13 15 H27" stroke="#7a5a26" strokeWidth="1" fill="none" />
    </svg>
  )
}

export default function ScholarId({ member = false, stampRef, onLookAround }) {
  return (
    <div className="mx-auto w-[min(94vw,30rem)]">
      <div className="relative" style={{ transform: 'rotate(-2deg)' }}>
        {/* lanyard slot */}
        <div className="absolute left-1/2 top-2 z-10 h-2 w-14 -translate-x-1/2 rounded-full bg-[#05040c] shadow-[inset_0_1px_2px_rgba(0,0,0,0.8)]" aria-hidden="true" />
        <div
          className="relative overflow-hidden rounded-[18px] p-[2px] shadow-[0_40px_90px_rgba(0,0,0,0.75),0_0_0_1px_rgba(232,200,121,0.35)]"
          style={{ aspectRatio: '1.586', background: 'linear-gradient(135deg,#f3d98f,#8a6a3e 30%,#e8c879 55%,#7a5a26 80%,#f0cf7e)' }}
        >
          <div className="relative flex h-full flex-col overflow-hidden rounded-[16px] text-[#f4ecdc]" style={{ background: 'radial-gradient(ellipse at 80% 70%, #2b2766, #1e1b4b 45%, #0e0c2a)' }}>
            <Guilloche />
            {/* gold foil header */}
            <div
              className="relative flex items-center gap-3 px-4 pb-2 pt-5"
              style={{ background: 'linear-gradient(180deg, rgba(232,200,121,0.22), rgba(232,200,121,0))', borderBottom: '1px solid rgba(232,200,121,0.45)' }}
            >
              <img src="/media/campus/buildings/soveu-logo.webp" alt="" className="h-10 w-10 shrink-0 rounded-full bg-[#0e0c2a] object-contain p-1 ring-2 ring-[#e8c879]" />
              <div className="min-w-0">
                <p className="font-display text-[clamp(1.05rem,4.6vw,1.35rem)] leading-tight text-[#f3d98f]">Sovereign University</p>
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#d4a574]">Scholar identification</p>
              </div>
              <div className="ml-auto">
                <Chip />
              </div>
            </div>

            <div className="relative flex flex-1 gap-4 px-4 py-3">
              {/* photo window */}
              <div
                className="relative aspect-[4/5] h-full max-h-[8.5rem] shrink-0 overflow-hidden rounded-md ring-2 ring-[#e8c879]/80"
                style={{ background: 'linear-gradient(180deg,#d9c39a,#b89466)' }}
                aria-hidden="true"
              >
                {/* Hero's face-scan mark (2026-12-10): corner brackets, the scholar, a red scan line */}
                <svg viewBox="0 0 80 100" className="absolute inset-0 h-full w-full">
                  <g fill="none" stroke="#2a1c0d" strokeWidth="5" strokeLinecap="round">
                    <path d="M11 27 V18 Q11 12 17 12 H26" />
                    <path d="M54 12 H63 Q69 12 69 18 V27" />
                    <path d="M11 73 V82 Q11 88 17 88 H26" />
                    <path d="M54 88 H63 Q69 88 69 82 V73" />
                  </g>
                  <circle cx="40" cy="38" r="12" fill="#2a1c0d" />
                  <path d="M22 76 V63 Q22 53 32 53 H48 Q58 53 58 63 V76 Z" fill="#2a1c0d" />
                  <line x1="18" y1="62" x2="62" y2="62" stroke="#c4402b" strokeWidth="4" strokeLinecap="round" />
                </svg>
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-3 pr-12 text-sm">
                <p>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#d4a574]">Scholar</span>
                  <span className="mt-1 block h-5 border-b border-dashed border-[#e8c879]/50" />
                </p>
                <p>
                  <span className="block text-[10px] uppercase tracking-[0.18em] text-[#d4a574]">Path</span>
                  <span className="mt-1.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-[#5d6a4a] px-2 py-0.5 text-[10px] font-semibold">Origins</span>
                    <span className="rounded-full bg-[#8c5a3c] px-2 py-0.5 text-[10px] font-semibold">Rooted</span>
                    <span className="rounded-full bg-[#f4ecdc] px-2 py-0.5 text-[10px] font-semibold text-[#1e1b4b]">Vanguard</span>
                  </span>
                </p>
              </div>
              {/* holographic seal */}
              <div
                className="absolute bottom-3 right-3 h-12 w-12 rounded-full opacity-90 ring-1 ring-white/40"
                style={{ background: 'conic-gradient(from 210deg, #f3d98f, #9fd8c9, #b9a6f2, #f2a6c4, #f3d98f, #9fd8c9, #f3d98f)' }}
                aria-hidden="true"
              >
                <img src="/media/campus/buildings/soveu-logo.webp" alt="" className="absolute inset-1.5 h-9 w-9 object-contain opacity-70" />
              </div>
            </div>
            {/* engraved gold rule along the foot */}
            <div
              className="relative h-3 border-t border-[#e8c879]/40"
              style={{ background: 'repeating-linear-gradient(90deg, rgba(232,200,121,0.55) 0 2px, transparent 2px 5px, rgba(232,200,121,0.3) 5px 6px, transparent 6px 9px)' }}
              aria-hidden="true"
            />
          </div>
        </div>

        {member && (
          <div
            ref={stampRef}
            className="pointer-events-none absolute left-1/2 top-1/2 rounded-md border-[5px] border-[#c4402b] bg-[#c4402b]/10 px-5 py-1 font-impact text-4xl uppercase tracking-[0.14em] text-[#e0553d]"
            style={{ opacity: 0, transform: 'translate(-50%, -50%) rotate(-14deg) scale(1.6)', textShadow: '0 0 1px #c4402b' }}
          >
            Admitted
          </div>
        )}
      </div>

      {!member && (
        <div className="mt-5 grid gap-2">
          <Link to="/login" className="rounded-sm bg-[var(--color-gold)] px-4 py-3 text-center text-base font-semibold text-[var(--color-ink-on-gold)]">
            Show my scholar ID
          </Link>
          <Link to="/signup" className="rounded-sm border border-[#e8c879]/60 bg-[#0e0c2a]/70 px-4 py-3 text-center text-base font-semibold text-[#f4ecdc]">
            Apply for admission
          </Link>
          <a href="#story" onClick={onLookAround} className="pt-1 text-center text-sm text-[#d4a574] underline underline-offset-4">
            Look around first
          </a>
        </div>
      )}
    </div>
  )
}
