import { useEffect, useState } from 'react'
import { prefersReducedMotion } from './motion'

/** True once the element has been seen (threshold share visible). Stays true. */
export function useInView(ref, threshold = 0.2) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (prefersReducedMotion() || !('IntersectionObserver' in window)) {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold, seen])
  return seen
}

export function useReducedMotion() {
  const [r, setR] = useState(() => prefersReducedMotion())
  useEffect(() => {
    const q = window.matchMedia('(prefers-reduced-motion: reduce)')
    const on = () => setR(q.matches)
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])
  return r
}
