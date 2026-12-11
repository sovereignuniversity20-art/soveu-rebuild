/**
 * The SoveU gate (2026-12-10). Built from Hero's layers made with the locked
 * prompt and camera template (docs/arrival-layer-template.md), colour-matched
 * to one night light and cut out (scripts/arrival-grade.py).
 *
 * The inscriptions are real: Taharqa's cartouche on the cornice and over the
 * door, and scenes from his shrine at Kawa in Kush (modern-day Sudan) on the
 * door jambs, Taharqa offering on the left and the goddess Mut on the right
 * (photos by Anthony Huan, CC BY-SA 2.0; set in by scripts/arrival-reliefs.py).
 *
 * Stacking, back to front: the lamplit courtyard, the gate (its doorway cut
 * open), then two cedar door leaves that swing on their hinges. The parent
 * animates the doors and the doorway light through `refs`, writing styles
 * directly so scrolling never re-renders React.
 */

// The doorway, as a share of the gate image (2600 x 1364).
const DOOR = { left: 46.65, top: 68.18, width: 7.08, height: 29.5 }

export default function Gate({ refs = {}, className = '', style }) {
  const half = DOOR.width / 2
  return (
    <div ref={refs.root} className={className || 'relative'} style={{ aspectRatio: '2600 / 1364', ...style }} aria-hidden="true">
      {/* the lamplit courtyard beyond the doors */}
      <img
        src="/media/arrival/courtyard-glow.webp"
        alt=""
        className="absolute object-cover"
        style={{ left: `${DOOR.left}%`, top: `${DOOR.top}%`, width: `${DOOR.width}%`, height: `${DOOR.height}%` }}
      />
      {/* light pouring out as the doors open */}
      <div
        ref={refs.light}
        className="absolute"
        style={{
          left: `${DOOR.left - 6}%`,
          top: `${DOOR.top - 6}%`,
          width: `${DOOR.width + 12}%`,
          height: `${DOOR.height + 10}%`,
          opacity: 0,
          background: 'radial-gradient(ellipse at 50% 60%, rgba(255,240,205,0.95), rgba(232,200,121,0.55) 35%, transparent 70%)',
        }}
      />
      <picture>
        {/* phones get a lighter copy: less to decode on the first scroll */}
        <source media="(max-width: 700px)" srcSet="/media/arrival/gate-1800.webp" />
        <img src="/media/arrival/gate.webp" alt="" className="absolute inset-0 h-full w-full" draggable="false" decoding="async" />
      </picture>
      {/* cedar doors, hinged on the outer edges */}
      <img
        ref={refs.doorL}
        src="/media/arrival/door-leaf.webp"
        alt=""
        className="absolute object-fill"
        style={{ left: `${DOOR.left}%`, top: `${DOOR.top}%`, width: `${half}%`, height: `${DOOR.height}%`, transformOrigin: '0 50%' }}
      />
      <img
        ref={refs.doorR}
        src="/media/arrival/door-leaf.webp"
        alt=""
        className="absolute object-fill"
        style={{ left: `${DOOR.left + half}%`, top: `${DOOR.top}%`, width: `${half}%`, height: `${DOOR.height}%`, transformOrigin: '100% 50%', transform: 'scaleX(-1)' }}
      />
    </div>
  )
}

/** Where the camera aims when it pushes through: the centre of the doorway. */
export const DOOR_ORIGIN = `${DOOR.left + DOOR.width / 2}% ${DOOR.top + DOOR.height * 0.55}%`
