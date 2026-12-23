import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { canvas, palette, rng, texture } from './materials'
import { landscape } from './landscape'

// Batch each material per moving storey. World-scale UVs keep grain and joints consistent.
export function batch(group: T.Group) {
  const bins = new Map<T.Material, T.BufferGeometry[]>()
  function box(
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    angle = 0,
  ) {
    const geo = new T.BoxGeometry(w, h, d)
    const uv = geo.attributes.uv,
      n = geo.attributes.normal,
      v = geo.attributes.position
    for (let i = 0; i < uv.count; i++) {
      if (mat.name === 'pane') continue
      const k = n.getY(i) !== 0
      const a = n.getX(i) ? v.getZ(i) + z : v.getX(i) + x,
        b = k ? v.getZ(i) + z : v.getY(i) + y
      uv.setXY(i, h > w && h > d ? b : a, h > w && h > d ? a : b)
    }
    geo.rotateY(angle)
    geo.translate(x, y, z)
    if (!bins.has(mat)) bins.set(mat, [])
    bins.get(mat)!.push(geo)
  }
  function finish() {
    bins.forEach((list, mat) => {
      const m = new T.Mesh(mergeGeometries(list), mat)
      m.castShadow = !mat.transparent
      m.receiveShadow = true
      group.add(m)
      list.forEach((g) => g.dispose())
    })
  }
  return { box, finish }
}
function numberPlate(parent: T.Group, index: number, x: number) {
  const c = canvas(256)
  c.font = '100px Georgia'
  c.fillStyle = '#30291e'
  c.textAlign = 'center'
  c.fillText('0' + index, 128, 120)
  c.font = '16px monospace'
  c.fillText(index === 1 ? 'E A S T' : 'W E S T', 128, 164)
  const m = new T.Mesh(
    new T.PlaneGeometry(1.1, 1.1),
    new T.MeshBasicMaterial({ map: texture(c), transparent: true }),
  )
  m.position.set(x, 1.34, 9.48)
  parent.add(m)
}

export function build() {
  const root = new T.Group(),
    p = palette(),
    r = rng(37)
  const fills: T.PointLight[] = []
  p.glass.name = 'pane'
  const [plot, base, ground, slab, upper, facade, roof, glow] = Array.from(
    { length: 8 },
    () => new T.Group(),
  )
  const parts = [plot, base, ground, slab, upper, facade, roof, glow]
  root.add(...parts)
  const batches = parts.map(batch)
  const [survey, plinth, lower, deck, floor, skin, top, lamp] = batches.map((b) => b.box)
  const exterior = new T.Group()
  root.add(exterior)
  const site = batch(exterior)
  const siteModel = batch(root)
  siteModel.box(p.concrete, 0, -0.6, 0.62, 27.04, 1.09, 21.26)
  siteModel.box(p.basalt, 0, -1.25, 0.62, 26.65, 0.22, 20.94)
  siteModel.finish()
  const shadow = canvas(256)
  const fade = shadow.createRadialGradient(128, 128, 20, 128, 128, 127)
  fade.addColorStop(0, 'rgba(35,22,10,.58)')
  fade.addColorStop(1, 'rgba(35,22,10,0)')
  shadow.fillStyle = fade
  shadow.fillRect(0, 0, 256, 256)
  const contact = new T.Mesh(
    new T.PlaneGeometry(45, 36),
    new T.MeshBasicMaterial({ map: texture(shadow), transparent: true, depthWrite: false }),
  )
  contact.rotation.x = -Math.PI / 2
  contact.position.set(0, -1.61, 1)
  root.add(contact)
  site.box(p.grass, 0, -0.28, 0, 220, 0.35, 220)
  site.box(p.concrete, 0, -0.156, 0, 27, 0.23, 20)
  site.box(p.road, 0, -0.085, 35, 180, 0.09, 48)
  for (let i = -18; i <= 18; i++) {
    const paving = Math.abs(i) < 8 ? plinth : site.box
    paving(p.stone, i * 1.6, 0.006, 10.35, 1.59, 0.13, 1.46)
    paving(p.concrete, i * 1.6, -0.025, 11.21, 1.58, 0.19, 0.23)
  }
  site.finish()
  for (let i = -13; i <= 13; i++) survey(p.survey, i, 0, 0, 0.026, 0.032, 19)
  for (let i = -9; i <= 9; i++) survey(p.survey, 0, 0, i, 26, 0.032, 0.026)
  for (const x of [-13, 0, 13])
    for (const z of [-9.5, 9.5]) survey(p.survey, x, 0.66, z, 0.105, 1.42, 0.105)
  plinth(p.stone, 0, 0.085, -1, 25, 0.26, 15)
  lower(p.concrete, 0, 1, -9.6, 27, 2, 0.25)
  for (const x of [-13.25, 0, 13.25]) lower(p.concrete, x, 0.88, 0, 0.23, 1.8, 19.2)

  for (const side of [-1, 1]) {
    const x = side * 6.23,
      z = side < 0 ? 0.38 : -0.48
    const windowWall = (
      box: typeof skin,
      X: number,
      y: number,
      Z: number,
      width: number,
      h: number,
      alongZ = false,
    ) => {
      const count = Math.round(width / 1.35)
      for (let i = 0; i < count; i++) {
        const a = ((i + 0.5 - count / 2) * width) / count
        box(
          p.glass,
          X + (alongZ ? 0 : a),
          y,
          Z + (alongZ ? a : 0),
          width / count,
          h,
          0.065,
          alongZ ? Math.PI / 2 : 0,
        )
      }
      for (let i = 0; i <= count; i++) {
        const a = ((i - count / 2) * width) / count
        box(p.frame, X + (alongZ ? 0 : a), y, Z + (alongZ ? a : 0), 0.089, h, 0.11)
      }
      for (const dy of [-h / 2, h * 0.32, h / 2])
        box(p.frame, X, y + dy, Z, alongZ ? 0.09 : width, 0.07, alongZ ? width : 0.09)
    }
    // Plinth and ground floor, with a shaded two-car bay.
    plinth(p.basalt, x, 0.24, z - 0.3, 10.85, 0.22, 11.4)
    plinth(p.stone, x, 0.37, z - 0.24, 11.05, 0.17, 11.6)
    lower(p.stone, x, 2.12, z - 5.8, 10.6, 3.42, 0.3)
    for (const a of [-5.15, 5.15, -0.85]) {
      lower(p.stone, x + a, 2.1, z - 2.75, 0.32, 3.4, 6.1)
      lower(p.stone, x + a, 2.12, z + 4.43, 0.42, 3.44, 1.36)
    }
    lower(p.ivory, x, 2.12, z - 2.8, 10.25, 3.38, 0.16)
    lower(p.wood, x - 2.8, 2.1, z + 4.32, 2.15, 3.4, 0.2)
    lower(p.frame, x - 2.22, 1.98, z + 4.47, 0.05, 1.55, 0.08)
    windowWall(lower, x + 2.13, 2.1, z - 0.44, 5.8, 3.3)
    windowWall(lower, x - 5.13, 2.1, z + 2.1, 3.75, 3.3, true)
    for (let i = 0; i < 4; i++)
      plinth(p.stone, x - 3, 0.09 + i * 0.09, z + 6.33 - i * 0.34, 3.7, 0.13, 0.42)
    deck(p.wood, x, 3.76, z, 11.18, 0.15, 11.83)
    deck(p.stone, x, 4.02, z, 11.42, 0.47, 12.05)
    // Deep cantilever, recessed sliding doors and a return around the corner.
    floor(p.stone, x, 6.05, z - 5.72, 10.9, 3.8, 0.34)
    for (const a of [-5.26, 5.26, -0.4]) floor(p.stone, x + a, 6.04, z - 2.64, 0.35, 3.74, 6.24)
    floor(p.ivory, x, 6.05, z - 1.77, 10.5, 3.7, 0.15)
    floor(p.wood, x + 1.36, 6.05, z + 1.25, 0.18, 3.62, 5.9)
    windowWall(skin, x - 0.08, 6.04, z + 4.03, 10.4, 3.62)
    for (const a of [-5.19, 5.19]) windowWall(skin, x + a, 6.04, z + 2.14, 3.75, 3.64, true)
    const sign = side < 0 ? 1 : -1
    floor(p.stone, x + sign * 5.28, 6.08, z + 3.1, 0.8, 3.91, 5.82)
    floor(p.stone, x - sign * 5.42, 6.04, z + 5.63, 0.52, 3.92, 0.76)
    floor(p.stone, x - sign * 5.42, 6.04, z - 0.1, 0.52, 3.92, 0.78)
    top(p.wood, x, 7.87, z, 11.18, 0.15, 11.9)
    top(p.stone, x, 8.17, z, 11.42, 0.52, 12.05)
    // Room partitions, joinery and bedding visible when the roof lifts.
    floor(p.stone, x + 2.36, 5.98, z - 3.8, 0.16, 3.5, 3.6)
    for (const dx of [-2.9, 1, 3.8]) {
      floor(p.darkWood, x + dx, 4.5, z - 4.18, 1.94, 0.41, 2.29)
      floor(p.ivory, x + dx, 4.78, z - 4.18, 1.91, 0.18, 2.24)
      floor(p.wood, x + dx, 4.91, z - 5.34, 2.12, 1.28, 0.19)
      for (const s of [-1, 1]) floor(p.stone, x + dx + s * 0.44, 4.95, z - 4.94, 0.79, 0.17, 0.49)
    }
    for (const y of [0.45, 4.26]) {
      const furniture = y < 1 ? lower : floor
      furniture(p.darkWood, x - 3.8, y + 0.32, z + 0.26, 1.08, 0.64, 2.92)
      furniture(p.stone, x - 3.7, y + 0.54, z + 0.26, 0.94, 0.24, 2.86)
      furniture(p.wood, x - 1.96, y + 0.25, z + 0.26, 1.3, 0.5, 1.33)
    }
    for (const a of [-1, 1]) top(p.wood, x + a * 2.23, 8.71, z + 0.8, 0.93, 0.53, 2.9)
    top(p.stone, x, 8.69, z + 0.8, 2, 0.46, 1.3)
    // Teak sun screens with deep bronze reveals.
    for (let i = 0; i < 16; i++) {
      const xx = x + sign * (4.81 - i * 0.224)
      skin(p.wood, xx, 6.03, z + 5.7, 0.116, 3.65, 0.49, -0.22 * sign)
    }
    for (let i = 0; i < 11; i++)
      skin(p.wood, x - sign * 5.34, 6.03, z + 0.38 + i * 0.218, 0.43, 3.64, 0.095)
    skin(p.rail, x - sign * 2, 4.82, z + 5.8, 6.38, 1.13, 0.042)
    for (const y of [4.3, 5.38]) skin(p.frame, x - sign * 2, y, z + 5.8, 6.4, 0.043, 0.065)
    for (let i = 0; i < 5; i++)
      skin(p.metal, x - sign * (5.14 - i * 1.57), 4.84, z + 5.8, 0.036, 1.08, 0.04)
    skin(p.rail, x - sign * 5.34, 4.81, z + 3.36, 0.045, 1.09, 4.4)
    skin(p.frame, x - sign * 5.34, 5.38, z + 3.36, 0.06, 0.045, 4.4)
    skin(p.stone, x - sign * 3.88, 4.43, z + 5.96, 3.42, 0.55, 0.87)
    // Roof pavilion and open pergola
    top(p.concrete, x, 8.55, z - 5.74, 11.2, 0.48, 0.26)
    top(p.stone, x + sign * 2.4, 9.38, z - 2.57, 4.1, 2.12, 4.22)
    top(p.wood, x + sign * 2.4, 9.41, z - 0.43, 3.64, 1.91, 0.12)
    top(p.basalt, x + sign * 2.4, 10.49, z - 2.57, 4.45, 0.14, 4.55)
    const px = x - sign * 1.57
    for (const a of [-3, 3])
      for (const b of [-2, 2]) top(p.frame, px + a, 9.49, z + 0.74 + b, 0.125, 2.26, 0.125)
    for (const b of [-2, 2]) top(p.frame, px, 10.63, z + 0.74 + b, 6.66, 0.22, 0.18)
    for (let i = 0; i < 21; i++) top(p.wood, px - 3.24 + 0.324 * i, 10.77, z + 0.74, 0.119, 0.16, 4.65)
    top(p.stone, px, 8.66, z + 4.4, 6.9, 0.52, 0.77)
    // Boundary gate, raised beds and paving
    lower(p.stone, x - 5.29, 1.02, 9.18, 3.5, 2.12, 0.56)
    lower(p.stone, x - 0.9, 1.03, 9.15, 1.46, 2.17, 0.64)
    numberPlate(ground, side < 0 ? 1 : 2, x - 0.9)
    for (let i = 0; i < 58; i++) {
      const xx = x + 0.02 + i * 0.109
      lower(i % 7 === 0 ? p.metal : p.darkWood, xx, 0.91, 9.17, 0.083, 1.69, 0.12)
    }
    for (const xx of [x + 3.12, x - 2.59]) {
      const width = xx > x ? 6.45 : 1.94
      for (const h of [0.16, 1.63]) lower(p.frame, xx, h, 9.09, width, 0.115, 0.09)
    }
    for (let j = 0; j < 17; j++) lower(p.wood, x - 3.52 + j * 0.109, 0.92, 9.19, 0.087, 1.69, 0.11)
    for (let j = 0; j < 7; j++)
      for (let k = 0; k < 5; k++)
        plinth(
          r() > 0.26 ? p.concrete : p.stone,
          x + 0.4 + j * 0.91,
          0.062,
          6 + k * 0.79,
          0.9,
          0.16,
          0.78,
        )
    const fill = new T.PointLight(0xffb363, 0, 8, 1.65)
    fill.position.set(x + 0.32, 3.13, z + 4.81)
    root.add(fill)
    fills.push(fill)
    for (const a of [-5, -3, 0, 3, 5]) {
      lamp(p.light, x + a, 3.67, z + 5.25, 0.135, 0.035, 0.135)
      lamp(p.light, x + a, 7.78, z + 5.3, 0.11, 0.035, 0.11)
    }
    lamp(p.light, x - 0.22, 7.79, z + 4.32, 9.46, 0.032, 0.043)
    for (const a of [-5.55, -3.94, -1.48]) {
      lower(p.frame, x + a, 0.43, 9.78, 0.1, 0.82, 0.1)
      lamp(p.light, x + a, 0.84, 9.78, 0.106, 0.13, 0.106)
    }
  }
  batches.forEach((b) => b.finish())
  landscape(exterior, ground, facade, roof)
  return { root, parts, p, exterior, contact, fills }
}
