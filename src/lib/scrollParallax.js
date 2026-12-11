import { useEffect } from 'react'

/**
 * Scroll parallax for a page (2026-12-11, first used on SoveU Campus).
 *
 * Mark any element with `data-parallax="<group>"` and say where it should be
 * once the page has scrolled one screen height:
 *   data-py   vertical move, in vh (negative is up)
 *   data-px   sideways move, in vw
 *   data-ps   scale at the end (from 1)
 *   data-rot  rotation at the end, in degrees
 *   data-po   opacity at the end (from data-o0, default 1)
 *
 * Same method as the Arrival gate (round 3, smooth on iPhone): every
 * layer's whole path is handed to the browser as one paused animation, and
 * scrolling only moves the playhead. Normal scrolling is never taken over.
 * Nothing moves for reduced motion.
 */
export function useScrollParallax(group, enabled = true) {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return
    const els = [...document.querySelectorAll(`[data-parallax="${group}"]`)]
    if (!els.length || typeof Element.prototype.animate !== 'function') return
    const anims = els.map((el) => {
      const d = el.dataset
      const n = (v, dflt) => (v === undefined ? dflt : Number(v))
      const end = `translate3d(${n(d.px, 0)}vw, ${n(d.py, 0)}vh, 0) scale(${n(d.ps, 1)}) rotate(${n(d.rot, 0)}deg)`
      const from = { transform: 'translate3d(0, 0, 0) scale(1) rotate(0deg)' }
      const to = { transform: end }
      if (d.po !== undefined) {
        from.opacity = n(d.o0, 1)
        to.opacity = n(d.po, 1)
      }
      el.style.willChange = 'transform'
      const a = el.animate([from, to], { duration: 1000, fill: 'both', easing: 'linear' })
      a.pause()
      return a
    })
    let raf = 0
    let last = -1
    const read = () => {
      raf = 0
      const p = Math.min(1, Math.max(0, window.scrollY / (window.innerHeight || 1)))
      if (Math.abs(p - last) < 0.0005) return
      last = p
      for (const a of anims) a.currentTime = p * 1000
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(read)
    }
    read()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      anims.forEach((a) => a.cancel())
      els.forEach((el) => (el.style.willChange = ''))
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
      cancelAnimationFrame(raf)
    }
  }, [group, enabled])
}
