/**
 * The orrery's clock (2026-12-12, Hero: a young scholar's "first instinct
 * was to spin it"). One shared clock drives the orrery and its reflection,
 * and the controls panel reads it. Time is counted in Earth days from today.
 *
 * Planets move at their true speeds: each one's mean longitude grows at
 * 360 degrees per its own year, starting from its position at the J2000
 * epoch (Jan 1, 2000, noon UTC). Orbits are drawn as circles, so positions
 * are close, not exact. Sizes and distances are not to scale.
 */
const J2000 = Date.UTC(2000, 0, 1, 12)
const DAY = 86400000

export const PLANETS = [
  { key: 'mercury', name: 'Mercury', period: 87.969, L0: 252.25084, year: '88 Earth days', fact: 'The closest planet to the Sun, and the fastest.' },
  { key: 'venus', name: 'Venus', period: 224.701, L0: 181.97973, year: '225 Earth days', fact: 'The brightest planet in our night sky, often called the morning star or the evening star.' },
  { key: 'earth', name: 'Earth', period: 365.256, L0: 100.46435, year: '365 days', fact: 'Our home. The Moon goes around Earth about once a month.' },
  {
    key: 'mars',
    name: 'Mars',
    period: 686.98,
    L0: 355.45332,
    year: '687 Earth days, almost two of ours',
    fact: 'Mars looks brightest when Earth passes between it and the Sun, about every 26 months.',
  },
]
const SYNODIC_MONTH = 29.530589
const NEW_MOON_J2000 = 5.26 // days after J2000 of the first new moon of 2000 (Jan 6, 18:14 UTC)

export const IDLE_SPEED = 4 // Earth days per second when nobody is spinning

const state = { offset: 0, velocity: 0, playing: true, dragging: false, still: false, spun: false }
const listeners = new Set()
const pickListeners = new Set()
let raf = 0
let last = 0

function tick(now) {
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
  last = now
  if (!state.dragging && !state.still) {
    // a flick keeps it coasting, then it eases back to its gentle drift
    const target = state.playing ? IDLE_SPEED : 0
    state.velocity = target + (state.velocity - target) * Math.exp(-dt * 1.4)
    state.offset += state.velocity * dt
  }
  listeners.forEach((f) => f(state))
  raf = listeners.size ? requestAnimationFrame(tick) : 0
}

export function subscribe(fn) {
  listeners.add(fn)
  if (!raf && typeof requestAnimationFrame !== 'undefined') {
    last = 0
    raf = requestAnimationFrame(tick)
  }
  fn(state)
  return () => listeners.delete(fn)
}

export const clock = state

export function setStill(still) {
  state.still = still
  if (still) state.velocity = 0
}
export function startDrag() {
  state.dragging = true
  state.velocity = 0
  state.spun = true
}
export function dragBy(days) {
  state.offset += days
}
export function endDrag(velocity) {
  state.dragging = false
  state.velocity = state.still ? 0 : Math.max(-400, Math.min(400, velocity))
}
export function stepBy(days) {
  state.offset += days
  state.velocity = state.playing && !state.still ? IDLE_SPEED : 0
  state.spun = true
}
export function setPlaying(playing) {
  state.playing = playing
  // Stop or start at once (Hero 2026-12-12: pause kept drifting about 2 days
  // while the old speed eased away).
  if (!state.dragging) state.velocity = playing && !state.still ? IDLE_SPEED : 0
}
export function resetToToday() {
  state.offset = 0
  state.velocity = state.playing && !state.still ? IDLE_SPEED : 0
}

export function onPick(fn) {
  pickListeners.add(fn)
  return () => pickListeners.delete(fn)
}
export function pick(key) {
  pickListeners.forEach((f) => f(key))
}

/** Days since J2000 for the clock's current moment. */
export function clockDays(s = state) {
  return (Date.now() - J2000) / DAY + s.offset
}
export function clockDate(s = state) {
  return new Date(Date.now() + s.offset * DAY)
}

/** Each planet's mean longitude in radians, for a moment in days since J2000. */
export function longitudes(days) {
  return PLANETS.map((p) => (((p.L0 + (360 * days) / p.period) % 360) * Math.PI) / 180)
}

/** The Moon's angle around Earth (as seen from above), from its phase. */
export function moonAngle(days, earthLongitude) {
  const elongation = ((days - NEW_MOON_J2000) / SYNODIC_MONTH) * Math.PI * 2
  return earthLongitude + Math.PI + elongation
}
