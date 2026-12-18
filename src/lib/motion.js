// Shared motion utilities: design unit, pointer state, scroll velocity, easing.
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const smoothstep = (a, b, v) => {
  const t = clamp((v - a) / (b - a))
  return t * t * (3 - 2 * t)
}
export const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)
export const lerp = (a, b, t) => a + (b - a) * t

export const reducedMotionQuery =
  typeof window !== 'undefined' ? window.matchMedia('(prefers-reduced-motion: reduce)') : null
export const prefersReducedMotion = () => !!reducedMotionQuery?.matches
export const isSmallScreen = () => document.documentElement.clientWidth <= 820

/** Pointer shared by the background and the 3D scene. u,v in 0..1; tx,ty in -1..1. */
export const pointer = { u: 0.5, v: 0.5, tx: 0, ty: 0, inside: false }

/** Scroll velocity in px/s, smoothed. */
export const scrollState = { y: 0, vel: 0 }

let started = false
export function startMotionServices() {
  if (started) return
  started = true

  const setUnit = () => {
    const w = document.documentElement.clientWidth
    document.documentElement.style.setProperty('--u', `${w > 820 ? w / 1440 : w / 390}px`)
  }
  setUnit()
  window.addEventListener('resize', setUnit)

  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.u = e.clientX / window.innerWidth
      pointer.v = 1 - e.clientY / window.innerHeight
      pointer.tx = pointer.u * 2 - 1
      pointer.ty = pointer.v * 2 - 1
      pointer.inside = true
    },
    { passive: true },
  )
  document.documentElement.addEventListener('pointerleave', () => {
    pointer.inside = false
    pointer.tx = pointer.ty = 0
  })

  let lastY = window.scrollY
  let lastT = performance.now()
  const tick = (now) => {
    const dt = Math.max(1, now - lastT) / 1000
    const y = window.scrollY
    const instant = (y - lastY) / dt
    scrollState.vel += (instant - scrollState.vel) * 0.1
    scrollState.y = y
    lastY = y
    lastT = now
    requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

/** Hero entrance timeline (Web Animations API), mirrors the reference timings. */
export function runEntrance() {
  const root = document.documentElement
  const done = () => root.classList.remove('anim')
  if (prefersReducedMotion() || !Element.prototype.animate) return done()
  const ease = 'cubic-bezier(.2,.75,.2,1)'
  const steps = [
    ['[data-in="nav"]', 'translateY(-14px)', 0, 900],
    ['[data-in="l1"]', 'translateY(105%)', 250, 1100],
    ['[data-in="l2"]', 'translateY(105%)', 370, 1100],
    ['[data-in="sub"]', 'translateY(12px)', 620, 900],
    ['[data-in="btns"]', 'translateY(14px)', 740, 900],
    ['[data-in="card"]', 'translateY(40px) scale(.96)', 880, 1100],
  ]
  for (const [sel, from, delay, duration] of steps) {
    document.querySelectorAll(sel).forEach((el) =>
      el.animate(
        [
          { opacity: 0, transform: from },
          { opacity: 1, transform: 'none' },
        ],
        { delay, duration, easing: ease, fill: 'backwards' },
      ),
    )
  }
  requestAnimationFrame(done)
  setTimeout(done, 3000)
}

/** Reveal-on-scroll for every .reveal element (adds .in once). */
export function observeReveals(root = document) {
  const els = root.querySelectorAll('.reveal:not(.in)')
  if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('in'))
    return () => {}
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.isIntersecting) {
          e.target.classList.add('in')
          io.unobserve(e.target)
        }
      }
    },
    { threshold: 0.15 },
  )
  els.forEach((el) => io.observe(el))
  return () => io.disconnect()
}
