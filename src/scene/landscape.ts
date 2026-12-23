import * as T from 'three'
import { canvas, rng, texture } from './materials'

// Branching canopies on intersecting planes give the distant tree belt depth at low cost.
function crown(seed: number, shrub = false) {
  const c = canvas(shrub ? 512 : 1024),
    r = rng(seed)
  const greens = ['#21281a', '#303820', '#414524', '#59602e', '#707336', '#888444', '#aaa456']
  if (shrub) c.scale(0.5, 0.5)
  function branch(x: number, y: number, a: number, len: number, width: number, level: number) {
    const x1 = x + Math.sin(a) * len,
      y1 = y - Math.cos(a) * len
    c.lineWidth = width
    c.strokeStyle = width > 6 ? '#493c2b' : '#413f25'
    c.beginPath()
    c.moveTo(x, y)
    c.quadraticCurveTo((x + x1) / 2 + r() * len * 0.14, (y + y1) / 2, x1, y1)
    c.stroke()
    if (level > 0) {
      for (let i = -1; i <= 1; i++)
        branch(
          x1,
          y1,
          a + i * (0.38 + r() * 0.55) + (r() - 0.5) * 0.63,
          len * (0.54 + r() * 0.24),
          width * 0.58,
          level - 1,
        )
    } else {
      const shade = r() * 2.8
      for (let i = 0; i < 64; i++) {
        const ang = r() * 6.28,
          d = r() ** 0.65 * (shrub ? 59 : 41),
          dy = Math.cos(ang) * d
        c.fillStyle = greens[Math.min(6, Math.floor(shade + r() * 2.1 + (dy < 0 ? 1.45 : 0)))]
        c.beginPath()
        c.ellipse(x1 + Math.sin(ang) * d * 1.14, y1 + dy, 2 + r() * 4, 1 + r() * 1.6, r() * 3, 0, 6.29)
        c.fill()
      }
    }
  }
  if (shrub) {
    for (let i = 0; i < 7; i++) branch(512 + r() * 230 - 115, 995, (r() - 0.5) * 1.9, 210, 8, 4)
  } else {
    branch(510, 1024, -0.05, 279, 38, 6)
    for (const sign of [-1, 1]) branch(510, 826, sign * 0.76, 178, 19, 5)
  }
  return texture(c)
}
export function landscape(root: T.Group, ground: T.Group, facade: T.Group, roof: T.Group) {
  const r = rng(16)
  const maps = [crown(6), crown(17), crown(88, true)]
  const plane = new T.PlaneGeometry(1, 1)
  const mats = maps.map(
    (map) => new T.MeshStandardMaterial({ map, side: T.DoubleSide, alphaTest: 0.42, roughness: 1 }),
  )
  function plant(
    parent: T.Group,
    x: number,
    y: number,
    z: number,
    h: number,
    width: number,
    t: number,
    angle = 0,
  ) {
    const m = new T.Mesh(plane, mats[t])
    m.position.set(x, y + h / 2, z)
    m.rotation.y = angle
    m.scale.set(width, h, 1)
    m.castShadow = true
    m.receiveShadow = t !== 2
    parent.add(m)
  }
  for (let i = 0; i < 21; i++) {
    const a = i * 2.39996,
      radius = 31 + r() * 12,
      h = 8 + r() * 7
    if (Math.cos(a) > 0) continue
    plant(root, Math.sin(a) * radius, 0, Math.cos(a) * radius, h, h * (0.87 + r() * 0.43), i % 2, a)
  }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const h = 4 + r() * 3
      plant(root, s * (17 + r() * 2), 0, -8 + i * 5, h, h * 0.89, i % 2, 0.4)
      plant(root, s * (17 + r() * 2), 0, -8 + i * 5, h, h * 0.84, (i + 1) % 2, 1.88)
    }
    const x = s * 6.23,
      z = s < 0 ? 0.38 : -0.48
    for (let j = 0; j < 12; j++) {
      const a = j / 11
      plant(ground, x - 6.04 + a * 2.42, 0.01, 9.55 + r() * 0.24, 0.51 + r() * 0.91, 1.32, 2, r() - 0.7)
      plant(facade, x + s * (2.37 + a * 3.09), 4.61, z + 5.94, 0.54 + r() * 0.94, 1.27, 2, r() - 0.78)
      plant(roof, x + s * (-1.46 + a * 6.1), 8.82, z + 4.38, 0.44 + r() * 0.76, 1.83, 2, r() - 0.78)
    }
    plant(roof, x + s * 3.94, 8.43, z + 1.45, 3.28, 3.31, 0)
    plant(ground, x - 5.09, 0.15, 7.8, 5.24, 4.56, 1)
    plant(ground, x - 5.09, 0.15, 7.8, 5.28, 4.15, 0, -0.46)
    for (let i = 0; i < 10; i++)
      plant(root, s * (14 + i * 0.83), 0, 8.5 + r(), 1.4 + r() * 1.42, 4.26, 2, r() - 0.84)
  }
}
