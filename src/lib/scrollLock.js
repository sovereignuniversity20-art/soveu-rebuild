/**
 * One shared page scroll lock (2026-12-12). Before this, each dialog and the
 * classroom saved "the old overflow" and put it back on close. When two
 * closed together (a book's detail card and the classroom, on the way into a
 * module) the last one restored "hidden", and the module page could not
 * scroll. Now every lock is counted: the page scrolls again when the last
 * holder lets go, whatever order they close in.
 */
const holders = new Set()

function apply() {
  const on = holders.size > 0
  const root = document.documentElement
  const body = document.body
  root.style.overflow = on ? 'hidden' : ''
  body.style.overflow = on ? 'hidden' : ''
  const noBounce = [...holders].some((h) => h.noBounce)
  root.style.overscrollBehavior = noBounce ? 'none' : ''
  body.style.overscrollBehavior = noBounce ? 'none' : ''
}

/** Lock page scrolling; returns the function that releases this lock. */
export function lockScroll({ noBounce = false } = {}) {
  const h = { noBounce }
  holders.add(h)
  apply()
  return () => {
    holders.delete(h)
    apply()
  }
}

/** Safety net for route changes: puts the page styles back in step with the locks actually held. */
export function syncScrollLocks() {
  apply()
}
