import { useEffect, useRef } from 'react'
import { isSmallScreen, pointer, prefersReducedMotion, smoothstep } from '../lib/motion'

/*
 * Fixed full-viewport environment, three layers crossfaded by scroll
 * (formulas follow the reference's scene stack):
 *   deep   — underwater data world for the hero: light shafts, distant data lattices, drifting motes
 *   violet — clean deep-violet gradient with a faint water texture for the middle sections
 *   night  — darker water with bioluminescent specks and thin rays behind the CTA and footer
 * The CSS gradients on each layer are the still fallback; the canvases only add light and motion.
 */

const rand = (() => {
  let s = 7
  return () => {
    s = (s * 9301 + 49297) % 233280
    return s / 233280
  }
})()

function makeMotes(n, palette) {
  return Array.from({ length: n }, () => ({
    x: rand(),
    y: rand(),
    r: 0.5 + rand() * 1.3,
    sp: 0.004 + rand() * 0.012,
    ph: rand() * Math.PI * 2,
    c: palette[Math.floor(rand() * palette.length)],
    a: 0.18 + rand() * 0.4,
  }))
}

const LATTICE = Array.from({ length: 11 }, (_, i) => ({
  x: 0.04 + i * 0.094 + (rand() - 0.5) * 0.04,
  h: 0.18 + rand() * 0.36,
  depth: 0.35 + rand() * 0.65,
  rows: 8 + Math.floor(rand() * 10),
  cols: 1 + Math.floor(rand() * 3),
  ph: rand() * 10,
}))

function drawDeep(ctx, w, h, t, motes) {
  ctx.clearRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'lighter'

  // volumetric light shafts from the surface
  const shafts = [
    [0.22, 170, 0.055],
    [0.38, 90, 0.04],
    [0.55, 240, 0.05],
    [0.71, 120, 0.045],
    [0.86, 200, 0.035],
  ]
  shafts.forEach(([fx, bw, a], i) => {
    const sway = Math.sin(t * 0.12 + i * 1.7) * 0.05
    ctx.save()
    ctx.translate(w * fx, -20)
    ctx.rotate(0.22 + sway)
    const g = ctx.createLinearGradient(0, 0, 0, h * 1.05)
    g.addColorStop(0, `rgba(150,200,255,${a * (0.8 + 0.2 * Math.sin(t * 0.3 + i))})`)
    g.addColorStop(0.55, `rgba(139,131,255,${a * 0.35})`)
    g.addColorStop(1, 'rgba(139,131,255,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(-bw * 0.25, 0)
    ctx.lineTo(bw * 0.25, 0)
    ctx.lineTo(bw * 0.6, h * 1.05)
    ctx.lineTo(-bw * 0.6, h * 1.05)
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  })

  // distant data lattices rising from the floor: dotted columns with a slow pulse
  const px = pointer.inside ? pointer.tx : 0
  for (const L of LATTICE) {
    const x0 = (L.x + px * 0.006 * L.depth) * w
    const top = h * (1 - L.h)
    const step = (h - top) / L.rows
    const alpha = 0.05 + 0.09 * (1 - L.depth)
    const pulse = ((t * 0.08 + L.ph) % 1.4) / 1.4
    for (let c = 0; c < L.cols; c++) {
      const cx = x0 + c * 14 * (1.2 - L.depth)
      ctx.fillStyle = `rgba(150,170,255,${alpha * 0.6})`
      ctx.fillRect(cx, top, 1, h - top)
      for (let r = 0; r <= L.rows; r++) {
        const y = top + r * step
        const near = 1 - Math.min(1, Math.abs(1 - r / L.rows - pulse) * 6)
        ctx.fillStyle = `rgba(126,219,255,${alpha + near * 0.25})`
        const s = 1.6 + near * 1.4
        ctx.fillRect(cx - s / 2 + 0.5, y - s / 2, s, s)
      }
    }
    if (L.cols > 1) {
      ctx.fillStyle = `rgba(150,170,255,${alpha * 0.5})`
      for (let r = 0; r <= L.rows; r += 3) ctx.fillRect(x0, top + r * step, (L.cols - 1) * 14 * (1.2 - L.depth), 1)
    }
  }

  // drifting motes
  for (const m of motes) {
    const y = (((m.y - t * m.sp) % 1) + 1) % 1
    const x = m.x + Math.sin(t * 0.4 + m.ph) * 0.006
    const tw = 0.6 + 0.4 * Math.sin(t * 1.3 + m.ph)
    ctx.fillStyle = `rgba(${m.c},${m.a * tw})`
    ctx.beginPath()
    ctx.arc(x * w, y * h, m.r, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
}

function drawNight(ctx, w, h, t, motes) {
  ctx.clearRect(0, 0, w, h)
  ctx.globalCompositeOperation = 'lighter'
  ;[
    [0.3, 120, 0.035],
    [0.62, 200, 0.03],
    [0.82, 90, 0.025],
  ].forEach(([fx, bw, a], i) => {
    ctx.save()
    ctx.translate(w * fx, -20)
    ctx.rotate(-0.18 + Math.sin(t * 0.1 + i) * 0.04)
    const g = ctx.createLinearGradient(0, 0, 0, h * 0.8)
    g.addColorStop(0, `rgba(126,219,255,${a})`)
    g.addColorStop(1, 'rgba(126,219,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(-bw / 2, 0, bw, h * 0.8)
    ctx.restore()
  })
  for (const m of motes) {
    const y = (((m.y - t * m.sp * 0.5) % 1) + 1) % 1
    const x = m.x + Math.sin(t * 0.3 + m.ph) * 0.01
    const tw = Math.max(0, Math.sin(t * 0.9 + m.ph * 3))
    ctx.fillStyle = `rgba(${m.c},${0.12 + m.a * tw})`
    ctx.beginPath()
    ctx.arc(x * w, y * h, m.r * 0.9, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
}

export default function BackgroundScene() {
  const deepRef = useRef(null)
  const violetRef = useRef(null)
  const nightRef = useRef(null)
  const deepCv = useRef(null)
  const nightCv = useRef(null)

  useEffect(() => {
    const reduced = prefersReducedMotion()
    const small = isSmallScreen()
    const deepMotes = makeMotes(small ? 28 : 60, ['190,210,255', '139,131,255', '126,219,255'])
    const nightMotes = makeMotes(small ? 36 : 80, ['126,219,255', '231,167,255', '114,229,178', '160,150,255'])
    const dctx = deepCv.current.getContext('2d')
    const nctx = nightCv.current.getContext('2d')
    let w = 0
    let h = 0
    let endTop = 0

    const size = () => {
      w = window.innerWidth
      h = window.innerHeight
      for (const c of [deepCv.current, nightCv.current]) {
        c.width = w
        c.height = h
      }
      const end = document.getElementById('end')
      endTop = end ? end.getBoundingClientRect().top + window.scrollY : document.documentElement.scrollHeight
    }
    size()

    let toViolet = 0
    let toNight = 0
    const fade = () => {
      const y = window.scrollY
      toViolet = smoothstep(0.15 * h, 1.05 * h, y)
      toNight = smoothstep(endTop - 1.1 * h, endTop - 0.1 * h, y)
      deepRef.current.style.opacity = String(1 - toViolet)
      deepRef.current.style.transform = reduced ? 'none' : `scale(${1 + 0.08 * toViolet}) translateY(${-0.06 * y}px)`
      violetRef.current.style.opacity = String(toViolet * (1 - toNight))
      nightRef.current.style.opacity = String(toNight)
    }
    fade()

    let raf = 0
    const start = performance.now()
    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (document.hidden) return
      const t = (now - start) / 1000
      fade()
      if (toViolet < 0.999) drawDeep(dctx, w, h, t, deepMotes)
      if (toNight > 0.001) drawNight(nctx, w, h, t, nightMotes)
    }
    const drawStill = () => {
      fade()
      drawDeep(dctx, w, h, 12, deepMotes)
      drawNight(nctx, w, h, 12, nightMotes)
    }

    const onResize = () => {
      size()
      if (reduced) drawStill()
    }
    const ro = new ResizeObserver(() => {
      const end = document.getElementById('end')
      if (end) endTop = end.getBoundingClientRect().top + window.scrollY
    })
    ro.observe(document.body)
    window.addEventListener('resize', onResize)
    let onScroll = null
    if (reduced) {
      drawStill()
      onScroll = () => fade()
      window.addEventListener('scroll', onScroll, { passive: true })
    } else raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', onResize)
      if (onScroll) window.removeEventListener('scroll', onScroll)
    }
  }, [])

  return (
    <div className="scene" aria-hidden="true">
      <div ref={deepRef} className="scene-deep">
        <canvas ref={deepCv} />
      </div>
      <div ref={violetRef} className="scene-violet" />
      <div ref={nightRef} className="scene-night">
        <canvas ref={nightCv} />
      </div>
    </div>
  )
}
