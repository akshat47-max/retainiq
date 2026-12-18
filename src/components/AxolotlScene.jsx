import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { createAxolotl, swimUniforms } from '../three/axolotl'
import { clamp, easeInOutCubic, isSmallScreen, pointer, prefersReducedMotion, scrollState } from '../lib/motion'

/*
 * Pose choreography. x, y in half-viewport units (-1..1, x right, y up); s = creature
 * length as a share of viewport height; yaw about Y (0 faces right), pitch about Z
 * (negative = nose down), roll about X (positive tips the back toward the viewer, so
 * the gills read). `at` returns the scroll position where the pose applies.
 */
const POSES = [
  { id: 'hero', at: () => 0, x: 0.34, y: 0.12, s: 0.7, yaw: -0.4, pitch: -0.2, roll: 0.62,
    m: { x: 0.16, y: 0.42, s: 0.42 } },
  { id: 'intelligence', at: (r) => r.intelligence.top + 0.2 * r.h, x: -0.7, y: 0.5, s: 0.34, yaw: 0.45, pitch: -0.12, roll: 0.5,
    m: { x: 0.36, y: -0.76, s: 0.28 } },
  { id: 'dash', at: (r) => r.platform.top + r.platform.height / 2 - 0.5 * r.h, x: 0.88, y: -0.56, s: 0.4, yaw: -0.3, pitch: 0.28, roll: 0.42,
    m: { x: -0.35, y: -0.78, s: 0.28 } },
  { id: 'solutions', at: (r) => r.solutions.top + 0.3 * r.h, x: -0.72, y: -0.8, s: 0.34, yaw: 0.2, pitch: 0.05, roll: 0.5,
    m: { x: 0.36, y: -0.78, s: 0.28 } },
  { id: 'technology', at: (r) => r.technology.top, x: 0.22, y: -0.76, s: 0.34, yaw: 3.0, pitch: 0.08, roll: 0.5,
    m: { x: -0.3, y: -0.78, s: 0.28 } },
  { id: 'assistant', at: (r) => r.assistant.top - 0.1 * r.h, x: 0.0, y: 0.46, s: 0.3, yaw: 0.2, pitch: -0.1, roll: 0.5,
    m: { x: 0.34, y: -0.8, s: 0.26 } },
  { id: 'end', at: (r) => Math.min(r.end.top, r.max), x: -0.66, y: 0.56, s: 0.46, yaw: 0.3, pitch: -0.16, roll: 0.55,
    m: { x: 0.3, y: -0.76, s: 0.3 } },
]
const KEYS = ['x', 'y', 's', 'yaw', 'pitch', 'roll', 'o']
const DEFAULT_O = 1
const MOBILE_O = 0.42

function measure() {
  const h = window.innerHeight
  const r = { h, max: document.documentElement.scrollHeight - h }
  for (const id of ['intelligence', 'platform', 'solutions', 'technology', 'assistant', 'end']) {
    const el = document.getElementById(id)
    const b = el ? el.getBoundingClientRect() : { top: 0, height: 0 }
    r[id] = { top: b.top + window.scrollY, height: b.height }
  }
  return r
}

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

export default function AxolotlScene() {
  const canvasRef = useRef(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (!webglAvailable()) {
      setFailed(true)
      return
    }
    const canvas = canvasRef.current
    let renderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      setFailed(true)
      return
    }
    const reduced = prefersReducedMotion()
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.0
    renderer.setClearColor(0x000000, 0)

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    pmrem.dispose()

    scene.add(new THREE.HemisphereLight(0xb9a8ff, 0x1c1460, 0.45))
    const key = new THREE.DirectionalLight(0xf2dcff, 1.5)
    key.position.set(3, 5, 6)
    const rim = new THREE.DirectionalLight(0x7edbff, 2.4)
    rim.position.set(-5, -1, -4)
    const blush = new THREE.PointLight(0xe7a7ff, 1.2, 0, 2)
    blush.position.set(1.5, 2.5, 3)
    scene.add(key, rim, blush)

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100)
    camera.position.set(0, 0, 10)

    const rig = new THREE.Group()
    const body = new THREE.Group()
    const creature = createAxolotl()
    body.add(creature)
    rig.add(body)
    scene.add(rig)

    let fw = 1
    let fh = 1
    let rects = measure()
    let small = isSmallScreen()

    const resize = () => {
      const w = window.innerWidth
      const h = window.innerHeight
      small = isSmallScreen()
      // pixel ratio is capped lower on phones to keep the GPU cool
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2))
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      fh = 2 * Math.tan(THREE.MathUtils.degToRad(15)) * 10
      fw = fh * camera.aspect
      rects = measure()
    }
    resize()

    const target = {}
    const cur = {}
    const poseValue = (p, k) => {
      if (k === 'o') return small && p.id !== 'hero' ? MOBILE_O : p.o ?? DEFAULT_O
      return small && p.m && k in p.m ? p.m[k] : p[k]
    }
    const computeTarget = () => {
      const y = window.scrollY
      const list = POSES.map((p) => ({ p, at: p.at(rects) }))
      let a = list[0]
      let b = list[0]
      let t = 0
      if (y <= list[0].at) {
        a = b = list[0]
      } else if (y >= list[list.length - 1].at) {
        a = b = list[list.length - 1]
      } else {
        for (let i = 0; i < list.length - 1; i++) {
          if (y >= list[i].at && y < list[i + 1].at) {
            a = list[i]
            b = list[i + 1]
            t = easeInOutCubic(clamp((y - a.at) / Math.max(1, b.at - a.at)))
            break
          }
        }
      }
      for (const k of KEYS) target[k] = poseValue(a.p, k) + (poseValue(b.p, k) - poseValue(a.p, k)) * t
    }
    computeTarget()
    Object.assign(cur, target)
    if (!reduced) cur.o = 0 // fades in on first frames

    let raf = 0
    let last = performance.now()
    let elapsed = 0
    let visible = true
    const camRot = { x: 0, y: 0 }

    const apply = (bob, wob) => {
      rig.position.set((cur.x * fw) / 2, ((cur.y + bob) * fh) / 2, 0)
      rig.rotation.set(cur.roll + wob.r, cur.yaw + wob.y, cur.pitch, 'XYZ')
      body.scale.setScalar(cur.s * fh)
      canvas.style.opacity = cur.o.toFixed(3)
    }

    const frame = (now) => {
      raf = requestAnimationFrame(frame)
      if (!visible) return
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      elapsed += dt
      computeTarget()
      const k = 1 - Math.exp(-3.2 * dt)
      for (const key of KEYS) cur[key] += (target[key] - cur[key]) * (key === 'o' ? Math.min(1, k * 0.6) : k)

      // swim faster while the page is scrolling quickly
      const speedUp = Math.min(Math.abs(scrollState.vel) / 1800, 1.4)
      swimUniforms.uTime.value += dt * (1 + speedUp)
      swimUniforms.uGillTime.value += dt
      swimUniforms.uAmp.value = 0.055 + 0.03 * speedUp

      // head follows the pointer a touch; camera leans up to 1°
      const look = pointer.inside ? pointer.tx * 0.12 : 0
      const tk = 1 - Math.exp(-dt / 0.1)
      camRot.y += (-pointer.tx * 0.01745 - camRot.y) * tk
      camRot.x += (pointer.ty * 0.01745 - camRot.x) * tk
      camera.rotation.set(camRot.x, camRot.y, 0)

      apply(Math.sin(0.9 * elapsed) * 0.018, { r: Math.sin(0.7 * elapsed) * 0.04, y: Math.sin(0.5 * elapsed) * 0.06 + look })
      renderer.render(scene, camera)
    }

    // Reduced motion: static pose, no swim, render only when scroll/resize changes it.
    const renderStatic = () => {
      computeTarget()
      Object.assign(cur, target)
      apply(0, { r: 0, y: 0 })
      renderer.render(scene, camera)
    }

    const onResize = () => {
      resize()
      if (reduced) renderStatic()
    }
    const onScroll = () => reduced && renderStatic()
    const onVis = () => {
      visible = !document.hidden
      last = performance.now()
    }
    const ro = new ResizeObserver(() => {
      rects = measure()
      if (reduced) renderStatic()
    })
    ro.observe(document.body)

    window.addEventListener('resize', onResize)
    window.addEventListener('scroll', onScroll, { passive: true })
    document.addEventListener('visibilitychange', onVis)

    if (reduced) renderStatic()
    else raf = requestAnimationFrame(frame)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVis)
      scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      env.dispose()
      renderer.dispose()
    }
  }, [])

  if (failed) {
    // Still fallback when WebGL is unavailable: a quiet silhouette, never a stock image.
    return (
      <div className="axo-fallback" aria-hidden="true">
        <svg viewBox="0 0 400 180">
          <defs>
            <linearGradient id="axf" x1="0" x2="1">
              <stop offset="0" stopColor="#7edbff" stopOpacity=".35" />
              <stop offset="1" stopColor="#8b83ff" stopOpacity=".55" />
            </linearGradient>
          </defs>
          <path d="M20 96c40-20 90-24 150-18 50 6 90-8 130-4 40 4 70 20 80 30-14 14-46 22-80 20-40-2-80 10-130 6-60-4-110-6-150-34z" fill="url(#axf)" />
          <g stroke="#e7a7ff" strokeOpacity=".6" strokeWidth="3" fill="none" strokeLinecap="round">
            <path d="M300 78c-6-18-16-30-30-38" /><path d="M306 84c0-20-4-36-14-50" /><path d="M296 110c-8 14-20 22-34 26" />
          </g>
        </svg>
      </div>
    )
  }

  return <canvas ref={canvasRef} className="axo-canvas" aria-hidden="true" />
}
