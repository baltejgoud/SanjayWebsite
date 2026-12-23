import * as T from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { surfaces, type Surfaces, type Textures } from './materials'
import { foliage, hedge, tree } from './plants'

/**
 * One of the two houses, in metres: x to the right, y up, z towards the street.
 * tools/renders/bolarum.py draws the same boxes, so the live model lines up with the finished pictures.
 *
 * Every part exists twice: as a line drawing on white card, and as the real material.
 * `rise` moves the height at which one gives way to the other.
 */
type Layer = 'frame' | 'skin'
type Name = keyof Surfaces

const FRAME: Name[] = ['stone', 'concrete', 'basalt', 'plaster']

export function house(textures: Textures, side: -1 | 1) {
  const group = new T.Group()
  const solid = { frame: new T.Plane(new T.Vector3(0, -1, 0), 0), skin: new T.Plane(new T.Vector3(0, -1, 0), 0), plants: new T.Plane(new T.Vector3(0, -1, 0), 0) }
  const drawn = { frame: new T.Plane(new T.Vector3(0, 1, 0), 0), skin: new T.Plane(new T.Vector3(0, 1, 0), 0) }
  const materials = surfaces(textures, solid.frame, solid.skin)
  const bins = new Map<Name, T.BufferGeometry[]>()

  function box(name: Name, x: number, y: number, z: number, w: number, h: number, d: number, angle = 0) {
    const geometry = new T.BoxGeometry(w, h, d)
    const { uv, normal, position } = geometry.attributes
    // Textures are laid in metres, with the grain along the longest side.
    for (let i = 0; i < uv.count && name !== 'glass'; i++) {
      const flat = normal.getY(i) !== 0
      const along = normal.getX(i) ? position.getZ(i) + z : position.getX(i) + x
      const across = flat ? position.getZ(i) + z : position.getY(i) + y
      const upright = h > w && h > d
      uv.setXY(i, upright ? across : along, upright ? along : across)
    }
    geometry.rotateY(angle)
    geometry.translate(x, y, z)
    if (!bins.has(name)) bins.set(name, [])
    bins.get(name)!.push(geometry)
  }
  function windows(x: number, y: number, z: number, width: number, h: number, turned = false) {
    const count = Math.round(width / 1.35)
    const turn = turned ? Math.PI / 2 : 0
    for (let i = 0; i <= count; i++) {
      const at = ((i - count / 2) * width) / count
      box('metal', x + (turned ? 0 : at), y, z + (turned ? at : 0), 0.089, h, 0.11)
      if (i === count) break
      const middle = at + width / count / 2
      box('glass', x + (turned ? 0 : middle), y, z + (turned ? middle : 0), width / count, h, 0.065, turn)
    }
    for (const rail of [-h / 2, h * 0.32, h / 2]) box('metal', x, y + rail, z, turned ? 0.09 : width, 0.07, turned ? width : 0.09)
  }

  const x = side * 6.23
  const z = side < 0 ? 0.38 : -0.48
  const inner = -side

  // Ground floor: stone fins, a two-car bay and a recessed teak entrance.
  box('basalt', x, 0.24, z - 0.3, 10.85, 0.22, 11.4)
  box('stone', x, 0.37, z - 0.24, 11.05, 0.17, 11.6)
  box('stone', x, 2.12, z - 5.8, 10.6, 3.42, 0.3)
  for (const a of [-5.15, 5.15, -0.85]) {
    box('stone', x + a, 2.1, z - 2.75, 0.32, 3.4, 6.1)
    box('stone', x + a, 2.12, z + 4.43, 0.42, 3.44, 1.36)
  }
  box('plaster', x, 2.12, z - 2.8, 10.25, 3.38, 0.16)
  box('wood', x - 2.8, 2.1, z + 4.32, 2.15, 3.4, 0.2)
  box('metal', x - 2.02, 1.98, z + 4.47, 0.05, 1.55, 0.08)
  windows(x + 2.13, 2.1, z - 0.44, 5.8, 3.3)
  windows(x - 5.13, 2.1, z + 2.1, 3.75, 3.3, true)
  for (let i = 0; i < 4; i++) box('stone', x - 3, 0.09 + i * 0.09, z + 6.33 - i * 0.34, 3.7, 0.13, 0.42)
  box('wood', x, 3.76, z, 11.18, 0.15, 11.83)
  box('stone', x, 4.02, z, 11.42, 0.47, 12.05)

  // First floor: a deep overhang with recessed sliding doors.
  box('stone', x, 6.05, z - 5.72, 10.9, 3.8, 0.34)
  for (const a of [-5.26, 5.26, -0.4]) box('stone', x + a, 6.04, z - 2.64, 0.35, 3.74, 6.24)
  box('plaster', x, 6.05, z - 1.77, 10.5, 3.7, 0.15)
  box('wood', x + 1.36, 6.05, z + 1.25, 0.18, 3.62, 5.9)
  windows(x - 0.08, 6.04, z + 4.03, 10.4, 3.62)
  for (const a of [-5.19, 5.19]) windows(x + a, 6.04, z + 2.14, 3.75, 3.64, true)
  box('stone', x + inner * 5.28, 6.08, z + 3.1, 0.8, 3.91, 5.82)
  box('stone', x - inner * 5.42, 6.04, z + 5.63, 0.52, 3.92, 0.76)
  box('stone', x - inner * 5.42, 6.04, z - 0.1, 0.52, 3.92, 0.78)
  box('wood', x, 7.87, z, 11.18, 0.15, 11.9)
  box('stone', x, 8.17, z, 11.42, 0.52, 12.05)

  // Teak sun screens and glass balustrades.
  for (let i = 0; i < 16; i++) box('wood', x + inner * (4.81 - i * 0.224), 6.03, z + 5.7, 0.1, 3.65, 0.45, -0.22 * inner)
  for (let i = 0; i < 11; i++) box('wood', x - inner * 5.34, 6.03, z + 0.38 + i * 0.218, 0.41, 3.64, 0.085)
  box('rail', x - inner * 2, 4.82, z + 5.8, 6.38, 1.13, 0.042)
  for (const y of [4.3, 5.38]) box('metal', x - inner * 2, y, z + 5.8, 6.4, 0.043, 0.065)
  box('rail', x - inner * 5.34, 4.81, z + 3.36, 0.045, 1.09, 4.4)
  box('metal', x - inner * 5.34, 5.38, z + 3.36, 0.06, 0.045, 4.4)
  box('stone', x - inner * 3.88, 4.43, z + 5.96, 3.42, 0.55, 0.87)

  // Roof: the stair pavilion, the pergola and its planter.
  const px = x - inner * 1.57
  box('concrete', x, 8.55, z - 5.74, 11.2, 0.48, 0.26)
  box('stone', x + inner * 2.4, 9.38, z - 2.57, 4.1, 2.12, 4.22)
  box('wood', x + inner * 2.4, 9.41, z - 0.43, 3.64, 1.91, 0.12)
  box('basalt', x + inner * 2.4, 10.49, z - 2.57, 4.45, 0.14, 4.55)
  for (const a of [-1, 1]) box('wood', x + a * 2.23, 8.71, z + 0.8, 0.93, 0.53, 2.9)
  for (const b of [-2, 2]) {
    for (const a of [-3, 3]) box('metal', px + a, 9.49, z + 0.74 + b, 0.125, 2.26, 0.125)
    box('metal', px, 10.63, z + 0.74 + b, 6.66, 0.22, 0.18)
  }
  for (let i = 0; i < 21; i++) box('wood', px - 3.24 + 0.324 * i, 10.77, z + 0.74, 0.11, 0.16, 4.65)
  box('stone', px, 8.66, z + 4.4, 6.9, 0.52, 0.77)

  // Boundary wall, gates and forecourt.
  box('concrete', side * 6.75, 1, -9.6, 13.5, 2, 0.25)
  box('concrete', side * 13.25, 0.88, 0, 0.23, 1.8, 19.2)
  if (side < 0) box('concrete', 0, 0.88, 0, 0.23, 1.8, 19.2)
  box('stone', x - 5.29, 1.02, 9.18, 3.5, 2.12, 0.56)
  box('stone', x - 0.9, 1.03, 9.15, 1.46, 2.17, 0.64)
  for (let i = 0; i < 58; i++) box('darkWood', x + 0.02 + i * 0.109, 0.91, 9.17, 0.076, 1.69, 0.11)
  for (let i = 0; i < 17; i++) box('wood', x - 3.52 + i * 0.109, 0.92, 9.19, 0.083, 1.69, 0.1)
  for (const [at, width] of [[x + 3.12, 6.45], [x - 2.59, 1.94]]) for (const h of [0.16, 1.63]) box('metal', at, h, 9.09, width, 0.115, 0.09)
  box('stone', x + 3.1, 0.07, 7, 6.5, 0.14, 4)

  // Lights under the eaves and along the street.
  for (const a of [-5, -3, 0, 3, 5]) for (const y of [3.67, 7.78]) box('light', x + a, y, z + 5.25, 0.13, 0.035, 0.13)
  box('light', x - 0.22, 7.79, z + 4.32, 9.46, 0.032, 0.043)
  for (const a of [-5.55, -3.94, -1.48]) {
    box('metal', x + a, 0.43, 9.78, 0.1, 0.82, 0.1)
    box('light', x + a, 0.84, 9.78, 0.106, 0.13, 0.106)
  }

  const lines: T.LineSegments[] = []
  for (const layer of ['frame', 'skin'] as Layer[]) {
    const names = [...bins.keys()].filter((name) => FRAME.includes(name) === (layer === 'frame'))
    const all: T.BufferGeometry[] = []
    for (const name of names) {
      const geometry = mergeGeometries(bins.get(name)!)
      const mesh = new T.Mesh(geometry, materials[name])
      mesh.castShadow = name !== 'rail'
      mesh.receiveShadow = true
      group.add(mesh)
      if (name !== 'light' && name !== 'rail') all.push(geometry)
    }
    const shape = mergeGeometries(all)
    const cut = [drawn[layer]]
    // White card, a shade darker on the sides that face away from the street.
    const { normal } = shape.attributes
    const shades = Float32Array.from({ length: normal.count * 3 }, (_, i) => 1 - 0.2 * Math.abs(normal.getX(Math.floor(i / 3))))
    shape.setAttribute('color', new T.BufferAttribute(shades, 3))
    group.add(new T.Mesh(shape, new T.MeshBasicMaterial({ vertexColors: true, toneMapped: false, clippingPlanes: cut, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 })))
    const line = new T.LineSegments(new T.EdgesGeometry(shape, 20), new T.LineBasicMaterial({ color: '#15181b', transparent: true, opacity: layer === 'frame' ? 0.75 : 0.42, clippingPlanes: cut }))
    lines.push(line)
    group.add(line)
  }
  bins.forEach((list) => list.forEach((geometry) => geometry.dispose()))

  // Planting along the street, on the balcony and around the roof deck.
  const plants = new T.Group()
  const leaves = foliage(textures, solid.plants)
  hedge(plants, leaves, x - 4.83, 0.05, 9.62, 2.6, 0.95)
  hedge(plants, leaves, x - inner * 3.9, 4.66, z + 5.95, 3.1, 0.85)
  hedge(plants, leaves, px, 8.85, z + 4.4, 6.5, 0.75)
  tree(plants, leaves, x - 5.0, 0.2, 7.7, 4.6)
  group.add(plants)

  return {
    group,
    /** Draw the outlines on, from nothing (0) to complete (1). */
    sketch(amount: number) {
      for (const line of lines) line.geometry.setDrawRange(0, Math.round((line.geometry.attributes.position.count / 2) * amount) * 2)
    },
    /** How high, in metres, each part has been built. */
    rise(frame: number, skin: number, green: number) {
      solid.frame.constant = frame
      drawn.frame.constant = -frame
      solid.skin.constant = skin
      drawn.skin.constant = -skin
      solid.plants.constant = green
      plants.visible = green > 0
    },
  }
}

/** The ground both houses stand on: a model base, the pavement, and string lines around the two plots. */
export function plot() {
  const group = new T.Group()
  const lines = new T.Group()
  const add = (material: T.Material, x: number, y: number, z: number, w: number, h: number, d: number, parent = group) => {
    const mesh = new T.Mesh(new T.BoxGeometry(w, h, d), material)
    mesh.position.set(x, y, z)
    mesh.receiveShadow = true
    parent.add(mesh)
  }
  const earth = new T.MeshStandardMaterial({ color: '#d5d2c8', roughness: 1 })
  const edge = new T.MeshStandardMaterial({ color: '#b9b5aa', roughness: 1 })
  const string = new T.MeshBasicMaterial({ color: '#f0b400' })
  const peg = new T.MeshStandardMaterial({ color: '#a5683c' })
  add(earth, 0, -0.3, 0.9, 28, 0.6, 22)
  for (let i = -8; i <= 8; i++) add(edge, i * 1.6, 0.02, 10.9, 1.585, 0.1, 1.46)
  for (const x of [-13, -0.25, 0.25, 13]) {
    add(string, x, 0.5, 0, 0.05, 0.05, 19, lines)
    for (const z of [-9.5, 9.5]) add(peg, x, 0.35, z, 0.12, 0.7, 0.12, lines)
  }
  for (const side of [-1, 1]) for (const z of [-9.5, 9.5]) add(string, side * 6.62, 0.5, z, 12.75, 0.05, 0.05, lines)
  const shade = new T.Mesh(new T.PlaneGeometry(160, 160), new T.ShadowMaterial({ opacity: 0.22 }))
  shade.rotation.x = -Math.PI / 2
  shade.position.y = -0.61
  shade.receiveShadow = true
  group.add(shade, lines)
  return {
    group,
    /** The string lines come up once the walls are there. 0 is in place, 1 is gone. */
    strings(gone: number) {
      lines.position.y = -0.9 * gone
      lines.visible = gone < 1
    },
  }
}
