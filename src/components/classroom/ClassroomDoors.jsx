import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { fetchClasses, splitClassTitle } from '../../lib/classroom'
import { useBlackFade } from '../../lib/BlackFadeContext'

import classroomBgVideo from '../../assets/classroom/classroom-bg.mp4'
import enterClipMp4 from '../../assets/classroom/enter-classroom.mp4'
import enterClipWebm from '../../assets/classroom/enter-classroom.webm'
import door1 from '../../assets/classroom/door-1.webp'
import door2 from '../../assets/classroom/door-2.webp'
import spiralBurst from '../../assets/hero-spiral-burst.webp'

// Fallback door art for classes without their own `door_art` set yet (all 3
// seeded classes, as of 2026-11-27). Rotation matches the original mockup's
// assignment (door 1, door 2, door 1) rather than one art asset per class,
// since only two renders exist so far.
const DOOR_ART_FALLBACK = [door1, door2, door1]

// Per-class door tweaks (2026-12-08). Most door art is a tall plain door
// (about 1:1.9) with an open top panel for the nameplate. Hero's archway for
// Systems of Change is wider (2:3) and its top is a gold sunburst, so it is
// widened to stand as tall as the others and its name sits on a dark plaque
// at the threshold instead.
// The Almanac's starry door has its panel molding at about 10% and a single
// gold star at 17%, so its name sits lower and narrower, inside the panel's
// gold frame (about 20% to 81% across).
const DOOR_STYLE = {
  'ancient-astrologers-almanac': { nameplateTop: '21%', nameplateWidth: '52%' },
  'systems-of-change': { widthScale: 1.28, nameplate: 'threshold' },
}

function makeTwinkles(count, seed) {
  // Same deterministic-pseudo-random approach as StarField.jsx, so this
  // reads as part of the same visual system rather than a one-off.
  let s = seed
  const rand = () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
  return Array.from({ length: count }).map(() => ({
    left: rand() * 100,
    top: rand() * 90 + 5,
    duration: 5.5 + rand() * 4,
    delay: -rand() * 9,
  }))
}

/**
 * Real port of the parked Classroom Doors mockup (build order step 6,
 * ported 2026-11-27 -- see the Claude Project plan doc's "Classroom Doors —
 * direction finalized" section for the full history of this design).
 *
 * Doors now render from the live `classes` table instead of a hardcoded
 * array. The click -> zoom -> swirl-burst -> hard black cut -> reveal
 * transition is ported as closely as the original demo's timing, with one
 * deliberate simplification: the demo's heavy `busy-burst.webp` (8.5MB,
 * already blue-tinted) is swapped for the same grayscale
 * `hero-spiral-burst.webp` already used on the real Hero.jsx, tinted blue
 * via the same `sepia -> hue-rotate -> saturate` CSS filter chain Hero.jsx
 * already established -- same visual family, far lighter asset, no new art
 * to ship.
 */
export default function ClassroomDoors() {
  const navigate = useNavigate()
  const { triggerBlackFade, videoThrough } = useBlackFade()
  const [classes, setClasses] = useState(null)
  const [error, setError] = useState(null)
  const [zooming, setZooming] = useState(false)
  const [transformOrigin, setTransformOrigin] = useState('50% 50%')
  const [activeBurst, setActiveBurst] = useState(null) // { id }
  const [fadedDoorSlug, setFadedDoorSlug] = useState(null)
  const stageRef = useRef(null)
  const doorRefs = useRef({})

  const twinkles = useMemo(() => makeTwinkles(18, 11), [])

  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    setError(null)
    fetchClasses()
      .then((data) => {
        if (active) setClasses(data)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
    return () => {
      active = false
    }
  }, [attempt])

  // Entering a classroom (2026-12-06, Hero): her clip plays full screen,
  // then the usual fade to black, then the classroom loads. This replaced
  // the zoom, spiral burst and hard cut below, which are kept unused in
  // case she wants them back.
  function handleDoorClick(klass) {
    setFadedDoorSlug(klass.slug)
    videoThrough({ mp4: enterClipMp4, webm: enterClipWebm }, () => navigate(`/classroom/${klass.slug}`))
  }

  // eslint-disable-next-line no-unused-vars
  function legacyDoorZoom(klass) {
    const doorEl = doorRefs.current[klass.id]
    const stageEl = stageRef.current
    if (!doorEl || !stageEl) {
      navigate(`/classroom/${klass.slug}`)
      return
    }
    const doorRect = doorEl.getBoundingClientRect()
    const stageRect = stageEl.getBoundingClientRect()
    const cx = doorRect.left + doorRect.width / 2
    const cy = doorRect.top + doorRect.height * 0.4
    const originX = Math.min(85, Math.max(15, ((cx - stageRect.left) / stageRect.width) * 100))
    const originY = Math.min(85, Math.max(15, ((cy - stageRect.top) / stageRect.height) * 100))
    setTransformOrigin(`${originX}% ${originY}%`)
    setFadedDoorSlug(klass.slug)
    const burstId = Date.now()
    setActiveBurst({ id: burstId })
    requestAnimationFrame(() => setZooming(true))
    triggerBlackFade(2600)
    setTimeout(() => setActiveBurst((b) => (b?.id === burstId ? null : b)), 2000)
    setTimeout(() => navigate(`/classroom/${klass.slug}`), 1650)
  }

  return (
    <div className="relative h-[calc(100vh-96px)] min-h-[560px] w-full overflow-hidden bg-black p-3 md:p-6">
      <style>{`
        @keyframes soveu-door-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
        @keyframes soveu-door-twinkle { 0%, 100% { opacity: 0.25; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.3); } }
        @keyframes soveu-burst-in {
          0%   { opacity: 0; transform: translate(-50%, -50%) rotate(-30deg) scale(0.3); }
          10%  { opacity: 1; }
          78%  { opacity: 1; }
          100% { opacity: 0; transform: translate(-50%, -50%) rotate(220deg) scale(2.1); }
        }
      `}</style>

      <div
        ref={stageRef}
        className="relative h-full w-full overflow-hidden rounded-sm bg-black transition-transform duration-[950ms] ease-[cubic-bezier(.7,0,.3,1)]"
        style={{ transform: zooming ? 'scale(3.8)' : 'scale(1)', transformOrigin }}
      >
        {/* Swapped from the still nebula-bg.webp to Hero's own looping clip
            2026-11-27 ("Change the background image on the classroom page
            to the attached 6 sec clip, loop it") -- same darken/desaturate
            treatment as the still had, so the twinkle overlay and the
            onyx-tint layers below it still read correctly against it. */}
        <video src={enterClipMp4} preload="auto" muted playsInline aria-hidden="true" tabIndex={-1} className="hidden" />
        <video
          src={classroomBgVideo}
          autoPlay
          loop
          muted
          playsInline
          disablePictureInPicture
          disableRemotePlayback
          controlsList="nofullscreen nodownload noremoteplayback noplaybackrate"
          aria-hidden="true"
          tabIndex={-1}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-top"
          style={{ filter: 'brightness(0.9) saturate(0.95)' }}
        />
        <div className="pointer-events-none absolute inset-0">
          {twinkles.map((t, i) => (
            <div
              key={i}
              className="absolute h-[3px] w-[3px] rounded-full"
              style={{
                left: `${t.left}%`,
                top: `${t.top}%`,
                background: '#fdf4e0',
                boxShadow: '0 0 4px 1px rgba(253,244,224,0.8)',
                animation: `soveu-door-twinkle ${t.duration}s ease-in-out ${t.delay}s infinite`,
              }}
            />
          ))}
        </div>
        <div
          className="absolute inset-0"
          style={{
            background: 'radial-gradient(ellipse at 50% 42%, rgba(10,10,12,0.15) 0%, rgba(4,4,6,0.6) 52%, rgba(0,0,0,0.98) 100%)',
            mixBlendMode: 'multiply',
          }}
        />
        <div className="pointer-events-none absolute inset-0" style={{ background: 'rgba(232,200,116,0.04)', mixBlendMode: 'screen' }} />

        <div className="relative z-10 pt-[6vh] text-center md:pt-[10vh]">
          <h1 className="mx-auto max-w-4xl px-4 text-[clamp(1.6rem,4vw,3rem)] font-medium leading-tight text-[var(--color-paper)]" style={{ textShadow: '0 0 30px rgba(232,200,116,0.25)' }}>
            Knowledge is the
            <br />
            Doorway into Destiny
          </h1>
          <p className="mt-3 text-xs uppercase tracking-[0.2em] text-[var(--color-titanium)]/70 md:text-sm">Choose a path</p>
        </div>

        {error && (
          <div className="relative z-10 mt-10 text-center">
            <p className="text-sm text-red-400">Couldn't load classes: {error}</p>
            <button
              type="button"
              onClick={() => setAttempt((n) => n + 1)}
              className="mt-4 rounded-full border border-[var(--color-gold)]/60 px-5 py-2 text-sm font-semibold text-[var(--color-gold)] hover:border-[var(--color-gold)]"
            >
              Try again
            </button>
          </div>
        )}

        {!classes && !error && <p className="relative z-10 mt-10 text-center text-sm text-[var(--color-titanium)]">Loading classes...</p>}

        {classes && (
          // The doors line a hallway (Hero, 2026-12-08): one horizontal row that
          // never wraps. When there are more doors than fit (always on phones),
          // scholars swipe or scroll sideways and each door snaps to center,
          // like walking past classroom doors. Edges fade to show the hall goes on.
          <div
            className="relative z-10 h-[55vh] snap-x snap-mandatory overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{ maskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, #000 6%, #000 94%, transparent)' }}
          >
            <div className="mx-auto flex h-full w-max min-w-full items-end justify-center gap-[9vw] px-[22vw] pb-[4vh] md:gap-[5vw] md:px-[6vw]">
              {classes.map((klass, i) => {
                const doorStyle = DOOR_STYLE[klass.slug] || {}
                return (
                  <button
                    key={klass.id}
                    type="button"
                    ref={(el) => {
                      doorRefs.current[klass.id] = el
                    }}
                    onClick={() => handleDoorClick(klass)}
                    className="group relative flex w-[var(--door-w)] shrink-0 snap-center flex-col items-center transition-[transform,opacity] duration-700 ease-out [--door-w:min(40vw,200px)] md:[--door-w:clamp(110px,13vw,200px)]"
                    style={{
                      width: doorStyle.widthScale ? `calc(var(--door-w) * ${doorStyle.widthScale})` : undefined,
                      animation: fadedDoorSlug ? undefined : `soveu-door-float 9s ease-in-out ${-3 * i}s infinite`,
                      transform: fadedDoorSlug === klass.slug ? 'scale(1.08)' : undefined,
                      opacity: fadedDoorSlug === klass.slug ? 0.3 : undefined,
                    }}
                  >
                    <span
                      className="pointer-events-none absolute left-1/2 top-[46%] h-[85%] w-[150%] -translate-x-1/2 -translate-y-1/2"
                      style={{
                        background: 'radial-gradient(ellipse at center, rgba(90,86,70,0.35) 0%, rgba(40,38,34,0.18) 45%, transparent 72%)',
                      }}
                    />
                    <div className="relative w-full">
                      <img
                        src={klass.door_art || DOOR_ART_FALLBACK[i % DOOR_ART_FALLBACK.length]}
                        alt=""
                        className="relative w-full transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                        style={{ filter: 'drop-shadow(0 0 18px rgba(232,200,116,0.28))' }}
                      />
                      {/* Class name as a nameplate on the door itself (2026-11-27,
                      Hero's request), not below it. Repositioned 2026-11-28:
                      top-[25%] originally sat right on top of door-1's small
                      gold plaque icon and crowded door-2's handle line --
                      checked both door assets directly (PIL crops) and
                      top-[9%] is the clean open panel on both, well above
                      the plaque (~24-28% on door-1) and the handle
                      (~29-33% on both). clamp() shrinks the text and the
                      block layout lets it wrap to a second or third line
                      for longer titles instead of overflowing the door's
                      width or spilling into the plaque/handle zone below. */}
                      <div
                        className={
                          doorStyle.nameplate === 'threshold'
                            ? 'pointer-events-none absolute bottom-[5%] left-1/2 w-[64%] -translate-x-1/2 rounded-sm border border-[var(--color-gold)]/50 bg-[#0b0d26]/80 px-1.5 py-1 text-center'
                            : 'pointer-events-none absolute left-1/2 top-[9%] w-[70%] -translate-x-1/2 text-center'
                        }
                        style={doorStyle.nameplateTop ? { top: doorStyle.nameplateTop, width: doorStyle.nameplateWidth } : undefined}
                      >
                        <span
                          className="block font-serif leading-tight text-[var(--color-paper)]/90"
                          style={{ fontSize: 'clamp(7.5px, calc(var(--door-w) * 0.072), 13px)', textShadow: '0 0 6px rgba(232,200,116,0.35)' }}
                        >
                          {/* Subject first, as a small gold label, then the name
                              (Hero, 2026-12-08). Both stay inside the door's frame. */}
                          {(() => {
                            const { subject, name } = splitClassTitle(klass.title)
                            return (
                              <>
                                {subject && (
                                  <span className="mb-0.5 block uppercase tracking-[0.14em] text-[var(--color-gold)]" style={{ fontSize: '0.72em' }}>
                                    {subject}
                                    <span className="sr-only">: </span>
                                  </span>
                                )}
                                <span className="block">{name}</span>
                              </>
                            )
                          })()}
                        </span>
                        {klass.tier_required !== 'origins' && (
                          <span className="mt-1 block uppercase tracking-wide text-[var(--color-gold)]/70" style={{ fontSize: 'clamp(6px, calc(var(--door-w) * 0.05), 9px)' }}>
                            {klass.tier_required === 'rooted_collective' ? 'Rooted Collective' : 'Vanguard'}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        <p className="absolute bottom-[1.4vh] w-full text-center text-[11px] tracking-[0.08em] text-[var(--color-titanium)]/40">Click a door to enter that classroom.</p>
      </div>

      {activeBurst && (
        <div className="pointer-events-none fixed left-1/2 top-1/2 z-[160] h-[1000px] w-[1000px]" style={{ animation: 'soveu-burst-in 2.1s cubic-bezier(.16,1,.3,1) forwards' }}>
          <img
            src={spiralBurst}
            alt=""
            className="absolute inset-0 h-full w-full object-contain"
            style={{
              filter: 'sepia(1) saturate(350%) hue-rotate(175deg) brightness(1.05) contrast(1.4) drop-shadow(0 0 50px rgba(100,170,220,0.55))',
            }}
          />
        </div>
      )}
    </div>
  )
}
