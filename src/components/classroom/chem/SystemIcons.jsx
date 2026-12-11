/**
 * Line icons for Chemistry Module 6, "Systems Remix" (2026-12-10). One set,
 * drawn in gold strokes on a 48 by 48 grid, so the opening constellation,
 * the system cards, the toolbox and the closing reflection all match.
 * The base44 spec asks for: fire, crowd, signal waves, battery, gears, plus
 * lightning, spark and wall for the chemistry toolbox.
 */
const P = {
  // systems
  cooking: (
    <>
      <path d="M10 30 H38 V36 Q38 41 33 41 H15 Q10 41 10 36 Z" />
      <path d="M7 30 H41" />
      <path d="M24 26 C18 21 22 17 21 12 C25 15 28 18 27 22 C29 21 30 19 30 17 C33 21 31 25 27 26" />
    </>
  ),
  traffic: (
    <>
      <path d="M8 30 L12 21 Q13 19 16 19 H32 Q35 19 36 21 L40 30" />
      <rect x="6" y="30" width="36" height="8" rx="3" />
      <circle cx="14" cy="40" r="3" />
      <circle cx="34" cy="40" r="3" />
      <path d="M16 25 H32" />
    </>
  ),
  social: (
    <>
      <circle cx="24" cy="30" r="3" />
      <path d="M17 23 Q24 16 31 23" />
      <path d="M12 18 Q24 6 36 18" />
      <path d="M7 13 Q24 -4 41 13" />
      <path d="M24 33 V42" />
    </>
  ),
  music: (
    <>
      <path d="M10 30 V24 Q10 10 24 10 Q38 10 38 24 V30" />
      <rect x="7" y="28" width="8" height="12" rx="3" />
      <rect x="33" y="28" width="8" height="12" rx="3" />
    </>
  ),
  energy: (
    <>
      <rect x="10" y="14" width="26" height="22" rx="3" />
      <path d="M36 21 H40 V29 H36" />
      <path d="M24 17 L18 26 H24 L21 33 L29 23 H23 L26 17" />
    </>
  ),
  // chemistry toolbox
  idea_energy: <path d="M27 5 L13 27 H23 L19 43 L35 19 H25 L29 5 Z" />,
  idea_concentration: (
    <>
      {[
        [14, 14],
        [24, 11],
        [34, 15],
        [12, 25],
        [22, 23],
        [33, 26],
        [16, 35],
        [27, 34],
        [36, 37],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="4" />
      ))}
    </>
  ),
  idea_collision: (
    <>
      <circle cx="14" cy="24" r="8" />
      <circle cx="34" cy="24" r="8" />
      <path d="M24 10 V14 M24 34 V38 M17 13 L19 16 M31 13 L29 16 M17 35 L19 32 M31 35 L29 32" />
    </>
  ),
  idea_catalyst: (
    <>
      <path d="M24 6 V16 M24 32 V42 M6 24 H16 M32 24 H42 M11 11 L18 18 M30 30 L37 37 M37 11 L30 18 M18 30 L11 37" />
      <circle cx="24" cy="24" r="4" />
    </>
  ),
  idea_barrier: (
    <>
      <rect x="6" y="14" width="36" height="24" />
      <path d="M6 22 H42 M6 30 H42 M18 14 V22 M30 14 V22 M12 22 V30 M24 22 V30 M36 22 V30 M18 30 V38 M30 30 V38" />
    </>
  ),
  // then and now (Kemistry thread)
  bread_mould: (
    <>
      <path d="M8 10 H20 L14 32 Z" />
      <path d="M28 10 H40 L34 32 Z" />
      <path d="M6 10 H22 M26 10 H42" />
      <path d="M6 38 Q14 30 24 38 Q34 30 42 38" />
      <path d="M10 42 H38" />
      <path d="M14 36 C13 33 16 32 15 29 M34 36 C33 33 36 32 35 29" />
    </>
  ),
  oven: (
    <>
      <rect x="7" y="8" width="34" height="32" rx="3" />
      <rect x="12" y="18" width="24" height="16" rx="2" />
      <path d="M12 13 H16 M20 13 H24 M30 13 H36" />
      <path d="M15 30 H33" />
    </>
  ),
  oil_lamp: (
    <>
      <path d="M8 30 Q8 38 22 38 Q36 38 40 30 Z" />
      <path d="M40 30 L44 27" />
      <path d="M14 30 Q22 25 32 30" />
      <path d="M43 24 C41 20 44 18 43 14 C46 17 47 20 45 24" />
    </>
  ),
  bulb: (
    <>
      <path d="M17 30 Q11 25 11 18 Q11 7 24 7 Q37 7 37 18 Q37 25 31 30 V34 H17 Z" />
      <path d="M18 38 H30 M20 42 H28" />
      <path d="M20 22 L24 26 L28 22" />
    </>
  ),
  harp: (
    <>
      <path d="M12 40 Q8 20 22 8" />
      <path d="M12 40 H36" />
      <path d="M22 8 L36 40" />
      <path d="M17 40 L19 21 M22 40 L22 14 M27 40 L25 19 M31 40 L29 28" />
    </>
  ),
  reed_boat: (
    <>
      <path d="M4 30 Q10 38 24 38 Q38 38 44 30 Q40 33 24 33 Q8 33 4 30 Z" />
      <path d="M24 33 V10" />
      <path d="M24 12 L36 26 H24" />
      <path d="M4 42 Q10 40 16 42 T28 42 T40 42" />
    </>
  ),
  palette: (
    <>
      <rect x="10" y="6" width="12" height="36" rx="2" />
      <circle cx="16" cy="12" r="2.5" />
      <circle cx="16" cy="19" r="2.5" />
      <path d="M16 25 V38" />
      <path d="M30 8 L40 40" />
      <path d="M30 8 L28 4" />
    </>
  ),
  phone: (
    <>
      <rect x="14" y="5" width="20" height="38" rx="4" />
      <path d="M21 9 H27" />
      <path d="M19 18 H29 M19 24 H29 M19 30 H25" />
    </>
  ),
  // lab tools, then and now (Module 7)
  blowpipe: (
    <>
      <path d="M6 14 L30 30" />
      <path d="M28 34 C26 30 30 28 30 24 C34 28 36 31 34 35 C33 38 29 38 28 34 Z" />
      <path d="M22 40 H44" />
      <path d="M26 44 Q33 40 40 44" />
    </>
  ),
  bunsen: (
    <>
      <path d="M20 42 H28 L26 22 H22 Z" />
      <path d="M12 44 H36" />
      <path d="M24 18 C21 14 25 11 24 6 C28 10 29 14 26 18" />
      <path d="M28 34 H36" />
    </>
  ),
  balance: (
    <>
      <path d="M24 8 V40 M16 42 H32" />
      <path d="M8 14 H40" />
      <path d="M8 14 L4 26 H12 Z M40 14 L36 26 H44 Z" />
      <circle cx="24" cy="8" r="2" />
    </>
  ),
  digital_scale: (
    <>
      <rect x="8" y="30" width="32" height="12" rx="2" />
      <rect x="16" y="33" width="16" height="5" rx="1" />
      <path d="M12 26 H36 M24 26 V30" />
      <path d="M16 22 H32 L30 26 H18 Z" />
    </>
  ),
  mortar: (
    <>
      <path d="M8 24 H40 Q38 40 24 40 Q10 40 8 24 Z" />
      <path d="M18 44 H30" />
      <path d="M28 22 L40 6" />
      <circle cx="41" cy="5" r="2.5" />
    </>
  ),
  crucible: (
    <>
      <path d="M14 14 H34 L30 32 H18 Z" />
      <path d="M8 18 L14 16 M40 18 L34 16" />
      <path d="M16 40 C14 37 18 36 17 33 M24 42 C22 39 26 38 25 35 M32 40 C30 37 34 36 33 33" />
    </>
  ),
  furnace: (
    <>
      <rect x="8" y="8" width="32" height="34" rx="3" />
      <rect x="15" y="16" width="18" height="14" rx="2" />
      <path d="M20 26 C19 23 22 22 21 19 C24 21 25 23 24 26" />
      <path d="M14 36 H22 M28 36 H34" />
    </>
  ),
  // closing reflection
  learner: (
    <>
      <circle cx="24" cy="15" r="7" />
      <path d="M10 42 Q10 26 24 26 Q38 26 38 42" />
    </>
  ),
  spark: (
    <>
      <circle cx="24" cy="24" r="6" />
      <path d="M24 6 V12 M24 36 V42 M6 24 H12 M36 24 H42" />
    </>
  ),
  gear: (
    <>
      <circle cx="24" cy="24" r="6" />
      <path d="M24 6 V12 M24 36 V42 M6 24 H12 M36 24 H42 M11 11 L15 15 M33 33 L37 37 M37 11 L33 15 M15 33 L11 37" />
      <circle cx="24" cy="24" r="13" />
    </>
  ),
  // Module 10, Chemistry as Power (2026-12-11): the five systems, a lock for
  // barriers, and the then-and-now pairs for the Kemistry thread.
  food: (
    <>
      <path d="M24 42 V14" />
      <path d="M24 16 C19 14 18 9 19 6 C23 7 25 11 24 16 Z" />
      <path d="M24 16 C29 14 30 9 29 6 C25 7 23 11 24 16 Z" />
      <path d="M24 25 C18 23 16 18 17 15 C22 16 24 20 24 25 Z" />
      <path d="M24 25 C30 23 32 18 31 15 C26 16 24 20 24 25 Z" />
      <path d="M24 34 C18 32 16 27 17 24 C22 25 24 29 24 34 Z" />
      <path d="M24 34 C30 32 32 27 31 24 C26 25 24 29 24 34 Z" />
    </>
  ),
  water: (
    <>
      <path d="M24 6 C24 6 12 20 12 29 A12 12 0 0 0 36 29 C36 20 24 6 24 6 Z" />
      <path d="M18 30 A6 6 0 0 0 24 36" />
    </>
  ),
  medicine: (
    <g transform="rotate(-40 24 24)">
      <rect x="8" y="17" width="32" height="14" rx="7" />
      <path d="M24 17 V31" />
    </g>
  ),
  battery: (
    <>
      <rect x="8" y="14" width="30" height="20" rx="3" />
      <path d="M38 20 H41 V28 H38" />
      <path d="M25 17 L19 25 H25 L21 32" />
    </>
  ),
  chip: (
    <>
      <rect x="13" y="13" width="22" height="22" rx="2" />
      <rect x="19" y="19" width="10" height="10" />
      <path d="M18 7 V13 M24 7 V13 M30 7 V13 M18 35 V41 M24 35 V41 M30 35 V41 M7 18 H13 M7 24 H13 M7 30 H13 M35 18 H41 M35 24 H41 M35 30 H41" />
    </>
  ),
  lock: (
    <>
      <rect x="12" y="21" width="24" height="19" rx="3" />
      <path d="M17 21 V15 A7 7 0 0 1 31 15 V21" />
      <path d="M24 28 V33" />
    </>
  ),
  people: (
    <>
      <circle cx="16" cy="16" r="5" />
      <circle cx="32" cy="16" r="5" />
      <path d="M7 38 C7 29 11 25 16 25 C21 25 25 29 25 38" />
      <path d="M23 38 C23 29 27 25 32 25 C37 25 41 29 41 38" />
    </>
  ),
  natron: (
    <>
      <path d="M8 38 Q24 32 40 38" />
      <path d="M14 34 L17 26 L22 31 L25 22 L30 30 L34 25 L36 34" />
      <path d="M19 15 L21 12 L23 15 L21 18 Z M28 12 L30 9 L32 12 L30 15 Z" />
    </>
  ),
  fridge: (
    <>
      <rect x="13" y="5" width="22" height="38" rx="3" />
      <path d="M13 19 H35" />
      <path d="M17 10 V14 M17 24 V30" />
    </>
  ),
}

export default function SystemIcon({ name, className = 'h-10 w-10', strokeWidth = 2.4, title }) {
  const body = P[name]
  if (!body) return null
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : 'true'}
    >
      {body}
    </svg>
  )
}
