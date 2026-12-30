import world from '../data/world.json'
import samples from '../data/tiles.json'
import { economies, heat, RAMP, type Orbit } from './waste'

const DEG = Math.PI / 180
const scale = 414
const covered = new Set(samples.map((p) => p[2]))
// Countries too small for a land cell still appear as small locator studs.
const geo = [
  ...samples,
  ...economies.flatMap((c, i) =>
    covered.has(i) ? [] : [[c.lon * 100, c.lat * 100, i]],
  ),
].map(([lng, lat, id], i) => {
  const a = (lng / 100) * DEG,
    b = (lat / 100) * DEG
  const ca = Math.cos(a),
    sa = Math.sin(a),
    cb = Math.cos(b),
    sb = Math.sin(b)
  return {
    id,
    x: sa * cb,
    y: sb,
    z: ca * cb,
    sa,
    ca,
    sb,
    cb,
    small: i >= samples.length,
  }
})
type Cell = (typeof geo)[number] & {
  cx: number
  cy: number
  depth: number
  ux: number
  uy: number
  vx: number
  vy: number
  level: number
}
const RISE = [0.012, 0.018, 0.028, 0.041, 0.056, 0.074, 0.096, 0.121]
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v))

// Precomputed material tones: violet-tinted shade through warm highlight.
const TONES = RAMP.map((rgb) =>
  Array.from({ length: 48 }, (_, i) => {
    const s = i / 36,
      shade = Math.min(1, s),
      light = Math.max(0, s - 1) * 1.25
    const c = rgb.map((v, k) => {
      const body = v * (0.32 + 0.68 * shade) + [18, 13, 34][k] * (1 - shade)
      return Math.round(body + ([255, 252, 246][k] - body) * light)
    })
    return `rgb(${c.join(',')})`
  }),
)
const tone = (level: number, shade: number) =>
  TONES[level][clamp(Math.round(shade * 36), 0, 47)]

function block(
  c: CanvasRenderingContext2D,
  x: number,
  y: number,
  u: number,
  v: number,
  t: number,
  w: number,
  ox: number,
  oy: number,
  level: number,
  nx: number,
  ny: number,
  nz: number,
): void {
  // Recover the tangent axes' depth, then light in 3D from upper-left, toward the viewer.
  const iz = 1 / Math.max(nz, 0.12)
  const ez = -(u * nx + v * ny) * iz,
    sz = -(t * nx + w * ny) * iz
  const le =
    (-0.48 * u - 0.6 * v + 0.64 * ez) /
    (Math.sqrt(u * u + v * v + ez * ez) || 1)
  const ls =
    (-0.48 * t - 0.6 * w + 0.64 * sz) /
    (Math.sqrt(t * t + w * w + sz * sz) || 1)
  const face = 0.94 + 0.1 * (-0.48 * nx - 0.6 * ny + 0.64 * nz)
  const area = u * w - v * t

  if (ox * ox + oy * oy > 0.3) {
    // Signs select the two walls exposed by the extrusion.
    const a = t * oy - w * ox > 0 ? 1 : -1,
      b = u * oy - v * ox > 0 ? -1 : 1
    const ax = a * u,
      ay = a * v,
      bx = b * t,
      by = b * w
    const lift = level === 0 ? 0.15 : level < 3 ? 0.08 : 0
    const wa = 0.67 + lift + 0.24 * a * le,
      wb = 0.67 + lift + 0.24 * b * ls

    // Dark contact band: both walls in one path, tucked beneath the top.
    c.fillStyle = tone(level, Math.min(wa, wb) - 0.13)
    c.beginPath()
    c.moveTo(x + ax * 0.9 - bx, y + ay * 0.9 - by)
    c.lineTo(x + ax - bx - ox, y + ay - by - oy)
    c.lineTo(x + ax + bx - ox, y + ay + by - oy)
    c.lineTo(x - ax + bx - ox, y - ay + by - oy)
    c.lineTo(x - ax + bx * 0.9, y - ay + by * 0.9)
    c.lineTo(x + ax * 0.9 + bx * 0.9, y + ay * 0.9 + by * 0.9)
    c.closePath()
    c.fill()

    // Lighter upper walls leave the contact band visible at the foot.
    const kx = ox * 0.68,
      ky = oy * 0.68
    c.fillStyle = tone(level, wa)
    c.beginPath()
    c.moveTo(x + ax * 0.9 - bx, y + ay * 0.9 - by)
    c.lineTo(x + ax - bx - kx, y + ay - by - ky)
    c.lineTo(x + ax + bx - kx, y + ay + by - ky)
    c.lineTo(x + ax * 0.9 + bx, y + ay * 0.9 + by)
    c.fill()
    c.fillStyle = tone(level, wb)
    c.beginPath()
    c.moveTo(x - ax + bx * 0.9, y - ay + by * 0.9)
    c.lineTo(x - ax + bx - kx, y - ay + by - ky)
    c.lineTo(x + ax + bx - kx, y + ay + by - ky)
    c.lineTo(x + ax + bx * 0.9, y + ay + by * 0.9)
    c.fill()
  }
  if (area < 0.2) return

  // Orient the axes so (e + s) is always the corner closest to the light.
  const p = le >= 0 ? 1 : -1,
    q = ls >= 0 ? 1 : -1
  const ex = p * u,
    ey = p * v,
    sx = q * t,
    sy = q * w
  const mx = ex + sx,
    my = ey + sy,
    dx = ex - sx,
    dy = ey - sy,
    i = 0.77

  // Full top in shadow-bevel tone; subsequent layers cover it without cracks.
  c.fillStyle = tone(level, face - (level === 0 ? 0.15 : 0.22))
  c.beginPath()
  c.moveTo(x + mx, y + my)
  c.lineTo(x + dx, y + dy)
  c.lineTo(x - mx, y - my)
  c.lineTo(x - dx, y - dy)
  c.fill()

  // Continuous L-shaped highlight along the two light-facing bevels.
  c.fillStyle = tone(level, face + 0.17 + 0.08 * Math.max(p * le, q * ls))
  c.beginPath()
  c.moveTo(x + mx, y + my)
  c.lineTo(x + dx, y + dy)
  c.lineTo(x + dx * i, y + dy * i)
  c.lineTo(x + mx * i, y + my * i)
  c.lineTo(x - dx * i, y - dy * i)
  c.lineTo(x - dx, y - dy)
  c.fill()

  // Broad matte face.
  c.fillStyle = tone(level, face)
  c.beginPath()
  c.moveTo(x + mx * i, y + my * i)
  c.lineTo(x + dx * i, y + dy * i)
  c.lineTo(x - mx * i, y - my * i)
  c.lineTo(x - dx * i, y - dy * i)
  c.fill()

  // Soft off-center glint gives the face a slightly pillowed crown.
  if (area < 12) return
  const gx = x + mx * 0.25,
    gy = y + my * 0.25
  c.fillStyle = tone(level, face + 0.055 + level * 0.006)
  c.beginPath()
  c.moveTo(gx + mx * 0.34, gy + my * 0.34)
  c.lineTo(gx + dx * 0.32, gy + dy * 0.32)
  c.lineTo(gx - mx * 0.3, gy - my * 0.3)
  c.lineTo(gx - dx * 0.32, gy - dy * 0.32)
  c.fill()
}
export function paint(
  canvas: HTMLCanvasElement,
  orbit: Orbit,
  selected: number,
  capita: boolean,
) {
  const c = canvas.getContext('2d')!
  const sq = canvas.width,
    k = sq / 1000
  c.setTransform(k, 0, 0, k, k * 500, k * 500)
  c.clearRect(-500, -500, 1000, 1000)
  const az = orbit.az * DEG,
    el = orbit.el * DEG,
    cs = Math.cos(az),
    sn = Math.sin(az),
    ce = Math.cos(el),
    se = Math.sin(el)
  const levels = economies.map((_, i) => heat(i, capita))
  const cells: Cell[] = []
  for (const p of geo) {
    const x = p.x * cs + p.z * sn
    const z = p.z * cs - p.x * sn
    const y = -p.y * ce + z * se,
      depth = z * ce + p.y * se
    if (depth < 0.005) continue
    const a = p.ca * cs - p.sa * sn,
      b = p.sa * cs + p.ca * sn
    cells.push({
      ...p,
      cx: x,
      cy: y,
      depth,
      ux: a,
      uy: -b * se,
      vx: p.sb * b,
      vy: p.cb * ce + p.sb * a * se,
      level: levels[p.id] || 0,
    })
  }
  cells.sort((a, b) => a.depth - b.depth)
  const rad = scale
  const ocean = c.createRadialGradient(-144, -195, 8, 30, 30, rad + 120)
  ocean.addColorStop(0, '#ffffff')
  ocean.addColorStop(0.64, '#ecf2fa')
  ocean.addColorStop(0.94, '#c7d6e8')
  ocean.addColorStop(1, '#e1ebf5')
  c.fillStyle = ocean
  c.beginPath()
  c.arc(0, 0, rad, 0, Math.PI * 2)
  c.fill()
  c.lineWidth = 1.35
  c.strokeStyle = '#bbc8db83'
  // Graticule is also projected, never painted as a flat screen grid.
  function arc(f: (u: number) => number[], from: number, to: number) {
    let drawing = false
    c.beginPath()
    for (let i = from; i <= to; i += 3) {
      const [a, b] = f(i),
        phi = a * DEG + az,
        theta = b * DEG
      const m = Math.cos(phi) * Math.cos(theta),
        h = Math.sin(theta)
      if (m * ce + h * se > 0) {
        const x = Math.sin(phi) * Math.cos(theta) * rad,
          y = (m * se - h * ce) * rad
        if (drawing) c.lineTo(x, y)
        else c.moveTo(x, y)
        drawing = true
      } else drawing = false
    }
    c.stroke()
  }
  for (let i = -75; i <= 75; i += 15) arc((u) => [u, i], -180, 180)
  for (let i = -180; i < 180; i += 15) arc((u) => [i, u], -90, 90)
  const size = world.step * DEG * rad * 0.471
  const hits: { x: number; y: number; id: number }[] = []
  for (const p of cells) {
    const h = RISE[p.level] * rad
    const ox = h * p.cx,
      oy = h * p.cy,
      x = p.cx * rad + ox,
      y = p.cy * rad + oy
    const half = (size * (p.small ? 0.55 : 1) * (rad + h)) / rad
    const u = p.ux * half,
      v = p.uy * half,
      t = p.vx * half,
      w = p.vy * half
    block(c, x, y, u, v, t, w, ox, oy, p.level, p.cx, p.cy, p.depth)
    hits.push({ x, y, id: p.id })
  }
  const country = economies[selected],
    a = country.lon * DEG + az,
    b = country.lat * DEG
  const depth = Math.cos(a) * Math.cos(b) * ce + Math.sin(b) * se
  if (depth > 0.12) {
    const r = rad * (1 + RISE[levels[selected]])
    const x = Math.sin(a) * Math.cos(b) * r,
      y = (Math.cos(a) * Math.cos(b) * se - Math.sin(b) * ce) * r
    c.fillStyle = '#11161f'
    c.strokeStyle = '#fff'
    c.lineWidth = 6
    c.beginPath()
    c.arc(x, y, 15, 0, 2 * Math.PI)
    c.fill()
    c.stroke()
  }
  return (x: number, y: number) => {
    let best = -1,
      min = 26 ** 2
    for (const hit of hits) {
      const d =
        (hit.x - (x - 0.5) * 1000) ** 2 + (hit.y - (y - 0.5) * 1000) ** 2
      if (d < min) {
        min = d
        best = hit.id
      }
    }
    return best
  }
}
