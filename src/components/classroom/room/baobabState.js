/**
 * The baobab centerpiece's shared state (2026-12-12, Hero: make the baobab
 * interactive like the orrery). The scene and the controls panel are
 * siblings in the room, so, like the orrery's clock, they share a small
 * store instead of props.
 *
 *   season  0 to 1, one trip around the baobab's year
 *   lifted  whether the soil layers are lifted apart
 *   picked  the part whose card is open
 */
export const SEASONS = [
  { name: 'Dry season', from: 0, text: 'The branches are bare. The trunk is using its stored water.' },
  { name: 'First rains', from: 0.1, text: 'New leaves open as the rains begin.' },
  { name: 'Rainy season', from: 0.3, text: 'Full leaves. The trunk soaks up water and stores it.' },
  { name: 'Leaves fall', from: 0.7, text: 'The rains are ending. The leaves turn gold and drop.' },
  { name: 'Dry season', from: 0.9, text: 'The branches are bare. The trunk is using its stored water.' },
]

export function seasonAt(s) {
  let cur = SEASONS[0]
  for (const x of SEASONS) if (s >= x.from) cur = x
  return cur
}

const ramp = (s, a, b) => Math.min(1, Math.max(0, (s - a) / (b - a)))

/** How leafy the tree is (0 bare, 1 full) and how gold the leaves have turned. */
export function leafAt(s) {
  return ramp(s, 0.1, 0.3) * (1 - ramp(s, 0.7, 0.9))
}
export function goldAt(s) {
  return ramp(s, 0.62, 0.85)
}

const CYCLE_SECONDS = 48
const state = { season: 0.45, playing: false, lifted: false, picked: null }
const listeners = new Set()
let raf = 0
let last = 0

function emit() {
  listeners.forEach((f) => f(state))
}
function tick(now) {
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0
  last = now
  if (state.playing) {
    state.season = (state.season + dt / CYCLE_SECONDS) % 1
    emit()
  }
  raf = state.playing && listeners.size ? requestAnimationFrame(tick) : 0
}
function kick() {
  if (!raf && state.playing && listeners.size && typeof requestAnimationFrame !== 'undefined') {
    last = 0
    raf = requestAnimationFrame(tick)
  }
}

export const baobab = state

export function subscribe(fn) {
  listeners.add(fn)
  kick()
  fn(state)
  return () => listeners.delete(fn)
}
export function setSeason(s) {
  state.season = Math.min(0.999, Math.max(0, s))
  state.playing = false
  emit()
}
export function setSeasonPlaying(p) {
  state.playing = p
  emit()
  kick()
}
export function setLifted(v) {
  state.lifted = v
  emit()
}
export function pickPart(id) {
  state.picked = id
  emit()
}
