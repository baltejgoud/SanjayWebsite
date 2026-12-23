import * as T from 'three'
import type { Textures } from './materials'

/** Bushes and trees are painted cut-outs standing at different angles. */
const card = new T.PlaneGeometry(1, 1).translate(0, 0.5, 0)

/** The leaves of one house. `plane` hides them until the house is built. */
export function foliage(textures: Textures, plane: T.Plane) {
  const make = (map: T.Texture) => new T.MeshStandardMaterial({ map, side: T.DoubleSide, alphaTest: 0.42, roughness: 1, clippingPlanes: [plane], clipShadows: true })
  return { bush: make(textures.bush), tree: make(textures.tree) }
}
type Foliage = ReturnType<typeof foliage>

function stand(parent: T.Group, material: T.Material, x: number, y: number, z: number, height: number, width: number, turn: number) {
  const mesh = new T.Mesh(card, material)
  mesh.position.set(x, y, z)
  mesh.rotation.y = turn
  mesh.scale.set(width, height, 1)
  mesh.castShadow = true
  parent.add(mesh)
}

/** A run of bushes, centred on x. */
export function hedge(parent: T.Group, leaves: Foliage, x: number, y: number, z: number, length: number, height: number) {
  const count = Math.round(length / 0.36)
  for (let i = 0; i < count; i++) {
    // Uneven, but the same every time.
    const [a, b, c] = [1, 2, 3].map((n) => Math.abs(Math.sin((i + 1) * 12.9898 * n + x) * 43758.5453) % 1)
    stand(parent, leaves.bush, x + ((i + 0.5) / count - 0.5) * length, y - 0.05, z + (a - 0.5) * 0.3, height * (0.65 + b * 0.6), 1.3, c * 1.4 - 0.7)
  }
}

export function tree(parent: T.Group, leaves: Foliage, x: number, y: number, z: number, height: number) {
  for (const turn of [0, 1.2, 2.3]) stand(parent, leaves.tree, x, y, z, height, height * 0.86, turn)
}
