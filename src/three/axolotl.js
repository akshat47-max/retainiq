/*
 * Procedural crystal-glass axolotl.
 *
 * No reliable licensed axolotl GLB was available, so the creature is modelled in code.
 * Every part is built directly in creature space: length 1 along X, snout at +0.5,
 * tail tip at -0.5, Y up. Because every geometry shares that space, one vertex-shader
 * swim wave (see makeGlassMaterial) bends the body, fins, legs and gills together.
 *
 * To swap in a GLB later: load it with GLTFLoader, normalise it to the same space
 * (length 1, nose +X) and give its material makeGlassMaterial(); the choreography
 * in AxolotlScene stays unchanged.
 */
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

// ---------- profile -------------------------------------------------------------
// Half-width (w) and half-height (h) of the body cross-section along t (0 snout → 1 tail).
const KEYS = [
  // t,    w,      h,     yc (centre height)
  [0.0, 0.0, 0.0, -0.004],
  [0.07, 0.083, 0.046, 0.0],
  [0.13, 0.1, 0.058, 0.003],
  [0.19, 0.098, 0.06, 0.004],
  [0.25, 0.074, 0.052, 0.002],
  [0.32, 0.077, 0.06, 0.003],
  [0.45, 0.081, 0.064, 0.004],
  [0.56, 0.07, 0.06, 0.004],
  [0.64, 0.05, 0.052, 0.004],
  [0.76, 0.03, 0.04, 0.004],
  [0.9, 0.014, 0.022, 0.004],
  [1.0, 0.002, 0.004, 0.004],
]

function sampleKeys(t, col) {
  if (t <= KEYS[1][0]) {
    // rounded snout: quarter-ellipse into the first key
    const k = KEYS[1]
    const s = t / k[0]
    return col === 3 ? k[3] : k[col] * Math.sqrt(Math.max(0, 1 - (1 - s) * (1 - s)))
  }
  for (let i = 1; i < KEYS.length - 1; i++) {
    const a = KEYS[i]
    const b = KEYS[i + 1]
    if (t <= b[0]) {
      const s = (t - a[0]) / (b[0] - a[0])
      const e = (1 - Math.cos(Math.PI * s)) / 2 // cosine ease keeps the outline smooth
      return a[col] + (b[col] - a[col]) * e
    }
  }
  return KEYS[KEYS.length - 1][col]
}
export const bodyW = (t) => sampleKeys(t, 1)
export const bodyH = (t) => sampleKeys(t, 2)
const bodyY = (t) => sampleKeys(t, 3)
const xAt = (t) => 0.5 - t

// ---------- body ------------------------------------------------------------------
function buildBody(rings = 110, radial = 36) {
  const pos = []
  const idx = []
  for (let i = 0; i < rings; i++) {
    const t = Math.pow(i / (rings - 1), 1.08)
    const w = bodyW(t)
    const h = bodyH(t)
    const yc = bodyY(t)
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2
      const s = Math.sin(a)
      // flatter belly, slightly domed back
      const y = yc + h * s * (s < 0 ? 0.78 : 1)
      const z = w * Math.cos(a)
      pos.push(xAt(t), y, z)
    }
  }
  for (let i = 0; i < rings - 1; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j
      const b = a + radial + 1
      idx.push(a, b, a + 1, b, b + 1, a + 1)
    }
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// ---------- fins (dorsal + ventral, one thin double-sided ribbon) -------------------
function finProfile(t, from, peakT, peak, to = 1) {
  if (t < from || t > to) return 0
  if (t < peakT) {
    const s = (t - from) / (peakT - from)
    return peak * Math.pow(Math.sin((s * Math.PI) / 2), 1.6)
  }
  const s = (t - peakT) / (to - peakT)
  return peak * Math.cos((s * Math.PI) / 2) ** 0.8
}

function buildFins(seg = 90) {
  const pos = []
  const idx = []
  const rows = 4
  const addFin = (from, peakT, peak, dir) => {
    const base = pos.length / 3
    for (let i = 0; i <= seg; i++) {
      const t = from + (i / seg) * (1 - from)
      const hf = finProfile(t, from, peakT, peak)
      const edge = bodyY(t) + dir * bodyH(t) * (dir > 0 ? 1 : 0.78)
      for (let r = 0; r <= rows; r++) {
        const f = r / rows
        // start inside the body so the seam is hidden; gentle ruffle near the edge
        const y = edge - dir * bodyH(t) * 0.45 * (1 - f) + dir * (hf + 0.002) * f
        const ruffle = Math.sin(t * 70) * 0.0016 * f * f
        pos.push(xAt(t), y, ruffle)
      }
    }
    for (let i = 0; i < seg; i++) {
      for (let r = 0; r < rows; r++) {
        const a = base + i * (rows + 1) + r
        const b = a + rows + 1
        idx.push(a, b, a + 1, b, b + 1, a + 1)
      }
    }
  }
  addFin(0.27, 0.74, 0.046, 1) // dorsal: low ridge behind the gills, tall over the tail
  addFin(0.6, 0.8, 0.034, -1) // ventral
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// ---------- tapered tube helper ------------------------------------------------------
function taperedTube(curve, segs, radial, r0, r1) {
  const g = new THREE.TubeGeometry(curve, segs, 1, radial, false)
  const p = g.attributes.position
  const c = new THREE.Vector3()
  const v = new THREE.Vector3()
  const sway = new Float32Array(p.count)
  for (let i = 0; i <= segs; i++) {
    const s = i / segs
    curve.getPointAt(s, c)
    const r = r0 + (r1 - r0) * s
    for (let j = 0; j <= radial; j++) {
      const k = i * (radial + 1) + j
      v.fromBufferAttribute(p, k).sub(c).multiplyScalar(r).add(c)
      p.setXYZ(k, v.x, v.y, v.z)
      sway[k] = s
    }
  }
  g.setAttribute('aSway', new THREE.BufferAttribute(sway, 1))
  g.computeVertexNormals()
  return g
}

// ---------- gills: three feathery rami per side --------------------------------------
function buildGills() {
  const parts = []
  const UP = new THREE.Vector3(0, 1, 0)
  const cone = new THREE.ConeGeometry(0.0026, 1, 5, 1, false)
  cone.translate(0, 0.5, 0)
  const tmp = new THREE.Vector3()
  const T = new THREE.Vector3()
  const P1 = new THREE.Vector3()
  const P2 = new THREE.Vector3()
  const m = new THREE.Matrix4()
  const q = new THREE.Quaternion()

  const specs = [
    { y: 0.046, elev: 1.0, len: 0.19 },
    { y: 0.03, elev: 0.5, len: 0.21 },
    { y: 0.012, elev: 0.05, len: 0.175 },
  ]
  let phase = 0
  for (const side of [1, -1]) {
    for (const sp of specs) {
      phase += 1.3
      const root = new THREE.Vector3(0.315, sp.y, side * 0.078)
      const dir = new THREE.Vector3(-0.5, Math.sin(sp.elev) * 0.95, side * 0.8).normalize()
      const pts = []
      for (let k = 0; k <= 6; k++) {
        const s = k / 6
        pts.push(
          root
            .clone()
            .addScaledVector(dir, sp.len * s)
            .add(new THREE.Vector3(-0.045 * s * s, 0.018 * s * s, side * -0.01 * s * s)),
        )
      }
      const curve = new THREE.CatmullRomCurve3(pts)
      const stalk = taperedTube(curve, 28, 7, 0.0075, 0.0028)
      const phaseArr = new Float32Array(stalk.attributes.position.count).fill(phase)
      stalk.setAttribute('aPhase', new THREE.BufferAttribute(phaseArr, 1))
      parts.push(stalk)

      // filaments: the feathery fringe, fanning on both sides of each stalk
      const N = 20
      for (let n = 0; n < N; n++) {
        const s = 0.1 + (n / (N - 1)) * 0.88
        const p = curve.getPointAt(s)
        curve.getTangentAt(s, T)
        P1.crossVectors(T, new THREE.Vector3(0, 0, side)).normalize()
        if (P1.lengthSq() < 0.01) P1.set(0, 1, 0)
        P2.crossVectors(T, P1).normalize()
        const L = 0.042 * (1 - 0.45 * s) + 0.012
        const dirs = [
          tmp.clone().copy(P1).multiplyScalar(1).addScaledVector(T, 0.55).normalize(),
          P1.clone().multiplyScalar(-1).addScaledVector(T, 0.55).normalize(),
          P2.clone().multiplyScalar(side).addScaledVector(T, 0.65).normalize(),
        ]
        for (const d of dirs) {
          const f = cone.clone()
          q.setFromUnitVectors(UP, d)
          m.compose(p, q, new THREE.Vector3(1, L * (0.85 + 0.3 * ((n * 7) % 5) / 5), 1))
          f.applyMatrix4(m)
          const cnt = f.attributes.position.count
          // sway grows toward the tip of each filament
          const sw = new Float32Array(cnt)
          const pa = f.attributes.position
          for (let k = 0; k < cnt; k++) {
            tmp.fromBufferAttribute(pa, k)
            sw[k] = Math.min(1, s + tmp.distanceTo(p) / 0.03)
          }
          f.setAttribute('aSway', new THREE.BufferAttribute(sw, 1))
          f.setAttribute('aPhase', new THREE.BufferAttribute(new Float32Array(cnt).fill(phase), 1))
          parts.push(f)
        }
      }
    }
  }
  const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)))
  g.computeVertexNormals()
  return g
}

// ---------- legs ------------------------------------------------------------------------
function buildLegs() {
  const parts = []
  const legs = [
    { t: 0.29, toes: 4 },
    { t: 0.6, toes: 5 },
  ]
  for (const side of [1, -1]) {
    for (const lg of legs) {
      const w = bodyW(lg.t)
      const x = xAt(lg.t)
      const root = new THREE.Vector3(x, bodyY(lg.t) - bodyH(lg.t) * 0.45, side * w * 0.8)
      const knee = root.clone().add(new THREE.Vector3(-0.012, -0.02, side * 0.04))
      const foot = root.clone().add(new THREE.Vector3(-0.04, -0.03, side * 0.062))
      const curve = new THREE.CatmullRomCurve3([root, knee, foot])
      parts.push(taperedTube(curve, 14, 10, 0.0125, 0.0075))
      for (let k = 0; k < lg.toes; k++) {
        const a = (k / (lg.toes - 1) - 0.5) * 1.3
        const dir = new THREE.Vector3(-Math.cos(a) * 0.6, -0.15, side * (0.55 + Math.sin(a) * 0.8)).normalize()
        const toe = new THREE.CapsuleGeometry(0.0034, 0.013, 4, 6)
        toe.translate(0, 0.0095, 0)
        const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir)
        toe.applyMatrix4(new THREE.Matrix4().compose(foot, q, new THREE.Vector3(1, 1, 1)))
        toe.setAttribute('aSway', new THREE.BufferAttribute(new Float32Array(toe.attributes.position.count), 1))
        parts.push(toe)
      }
    }
  }
  const g = mergeGeometries(parts.map((p) => (p.index ? p.toNonIndexed() : p)))
  g.deleteAttribute('aSway')
  g.deleteAttribute('uv')
  g.computeVertexNormals()
  return g
}

function buildEyes() {
  const parts = []
  for (const side of [1, -1]) {
    const e = new THREE.SphereGeometry(0.0085, 16, 12)
    e.scale(1, 0.9, 0.75)
    e.translate(0.432, 0.024, side * 0.076)
    parts.push(e)
  }
  return mergeGeometries(parts)
}

// ---------- materials ---------------------------------------------------------------------
/** Shared uniforms for the swim wave, advanced by the scene every frame. */
export const swimUniforms = {
  uTime: { value: 0 },
  uAmp: { value: 0.06 },
  uFreq: { value: 5.2 },
  uSpeed: { value: 4.6 },
  uGillTime: { value: 0 },
}

const SWIM_GLSL = /* glsl */ `
  vec3 transformed = vec3(position);
  float tailK = clamp((0.32 - position.x) / 0.82, 0.0, 1.0);
  transformed.z += sin(position.x * uFreq - uTime * uSpeed) * uAmp * (0.15 + 1.6 * tailK * tailK);
  transformed.y += cos(position.x * uFreq * 0.5 - uTime * uSpeed * 0.5) * uAmp * 0.12 * tailK;
`

/**
 * Crystal glass: physically based, iridescent, clear-coated and slightly transparent,
 * with a restrained icy-blue fresnel edge (no glowing outline).
 */
export function makeGlassMaterial({
  color = 0x9d94f0,
  emissive = 0x3b2aa8,
  emissiveIntensity = 0.16,
  opacity = 0.62,
  rim = [0.5, 0.86, 1.0],
  rimStrength = 0.55,
  sheenColor = 0x9fe6ff,
  gills = false,
} = {}) {
  const mat = new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    iridescence: 1,
    iridescenceIOR: 1.45,
    iridescenceThicknessRange: [240, 720],
    emissive,
    emissiveIntensity,
    sheen: 0.35,
    sheenColor,
    sheenRoughness: 0.35,
    transparent: true,
    opacity,
    envMapIntensity: 1.35,
    side: THREE.DoubleSide,
  })
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, swimUniforms)
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        `#include <common>
        uniform float uTime; uniform float uAmp; uniform float uFreq; uniform float uSpeed; uniform float uGillTime;
        ${gills ? 'attribute float aSway; attribute float aPhase;' : ''}`,
      )
      .replace(
        '#include <begin_vertex>',
        `${SWIM_GLSL}
        ${
          gills
            ? `transformed += vec3(-abs(sin(uGillTime * 1.1 + aPhase)) * 0.004,
                 sin(uGillTime * 1.6 + aPhase) * 0.011,
                 cos(uGillTime * 1.3 + aPhase * 0.7) * 0.009) * aSway;`
            : ''
        }`,
      )
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <opaque_fragment>',
      `float fr = pow(1.0 - clamp(abs(dot(normalize(vViewPosition), normal)), 0.0, 1.0), 3.0);
       outgoingLight += vec3(${rim.map((v) => v.toFixed(3)).join(',')}) * fr * ${rimStrength.toFixed(3)};
       diffuseColor.a = clamp(diffuseColor.a + fr * 0.3, 0.0, 1.0);
       #include <opaque_fragment>`,
    )
  }
  return mat
}

/** Builds the full creature as a Group in creature space (length 1, nose +X). */
export function createAxolotl() {
  const group = new THREE.Group()
  group.name = 'axolotl'

  const bodyMat = makeGlassMaterial()
  const finMat = makeGlassMaterial({ opacity: 0.3, emissiveIntensity: 0.12, rimStrength: 0.7, color: 0xb4c8ff })
  const gillMat = makeGlassMaterial({
    color: 0xf0a8f6,
    emissive: 0xc0509f,
    emissiveIntensity: 0.3,
    opacity: 0.85,
    rim: [1.0, 0.75, 0.95],
    rimStrength: 0.45,
    sheenColor: 0xffc6f0,
    gills: true,
  })
  const eyeMat = new THREE.MeshPhysicalMaterial({
    color: 0x150f3a,
    roughness: 0.05,
    metalness: 0.4,
    clearcoat: 1,
    envMapIntensity: 1.2,
  })
  eyeMat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, swimUniforms)
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nuniform float uTime; uniform float uAmp; uniform float uFreq; uniform float uSpeed;')
      .replace('#include <begin_vertex>', SWIM_GLSL)
  }

  const body = new THREE.Mesh(buildBody(), bodyMat)
  body.renderOrder = 2
  const fins = new THREE.Mesh(buildFins(), finMat)
  fins.renderOrder = 1
  const legs = new THREE.Mesh(buildLegs(), bodyMat)
  legs.renderOrder = 2
  const gills = new THREE.Mesh(buildGills(), gillMat)
  gills.renderOrder = 3
  const eyes = new THREE.Mesh(buildEyes(), eyeMat)
  eyes.renderOrder = 4

  group.add(fins, body, legs, gills, eyes)
  // geometry is deformed in the vertex shader, so widen bounds to avoid culling
  group.traverse((o) => {
    if (o.isMesh) o.frustumCulled = false
  })
  return group
}
