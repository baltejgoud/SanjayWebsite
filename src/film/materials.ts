import * as T from 'three'

const url = (name: string) => `${import.meta.env.BASE_URL}images/${name}.webp`

/** Decoded away from the page's own thread, so scrolling stays smooth while pictures arrive. */
export const picture = async (name: string) => createImageBitmap(await (await fetch(url(name))).blob())

export type Textures = Awaited<ReturnType<typeof loadTextures>>

export async function loadTextures() {
  const load = async (name: string, metres?: number) => {
    const map = await new T.TextureLoader().loadAsync(url('texture-' + name))
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 4
    if (metres) {
      map.wrapS = map.wrapT = T.RepeatWrapping
      map.repeat.setScalar(1 / metres)
    }
    return map
  }
  const [stone, concrete, wood, pane, bush, tree] = await Promise.all([load('stone', 3.8), load('concrete', 3), load('wood', 2.6), load('pane'), load('bush'), load('tree')])
  return { stone, concrete, wood, pane, bush, tree }
}

export type Surfaces = ReturnType<typeof surfaces>

/** One set per house, because each house is cut at its own height as it goes up. */
export function surfaces(textures: Textures, frame: T.Plane, skin: T.Plane) {
  const make = (plane: T.Plane, options: T.MeshStandardMaterialParameters) => {
    const material = new T.MeshStandardMaterial({ roughness: 0.85, clippingPlanes: [plane], clipShadows: true, side: T.DoubleSide, ...options })
    // Where the rising edge cuts a wall open, fill it with one flat colour so it looks solid.
    material.onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <opaque_fragment>',
        '#include <opaque_fragment>\nif (!gl_FrontFacing) gl_FragColor.rgb = vec3(0.34, 0.31, 0.27);',
      )
    }
    return material
  }
  const mapped = (plane: T.Plane, map: T.Texture, roughness = 0.85) => make(plane, { map, roughness, bumpMap: map, bumpScale: 0.6 })
  return {
    stone: mapped(frame, textures.stone),
    concrete: mapped(frame, textures.concrete),
    basalt: make(frame, { color: '#35322b' }),
    plaster: make(frame, { color: '#e8deca' }),
    wood: mapped(skin, textures.wood, 0.5),
    darkWood: make(skin, { color: '#4a3828', roughness: 0.6 }),
    metal: make(skin, { color: '#201e19', roughness: 0.5, metalness: 0.3 }),
    glass: make(skin, { map: textures.pane, roughness: 0.2, metalness: 0.2 }),
    rail: make(skin, { color: '#6f817a', roughness: 0.1, transparent: true, opacity: 0.35, depthWrite: false }),
    light: make(skin, { color: '#fff0c3', emissive: '#ffb35b', emissiveIntensity: 1.5 }),
  }
}
