import * as T from 'three'
import { picture } from './materials'

/**
 * A finished picture you can move through. Each point is pushed back to its real distance from the lens,
 * measured in Blender (render.py --depth), so near things slide past far ones.
 */
export type Lens = { x: number; y: number; rise: number; nearest: number }

export class Picture {
  readonly scene = new T.Scene()
  ready = false
  private started = false
  private far?: { data: Float32Array; columns: number; rows: number }
  private material = new T.ShaderMaterial({
    transparent: true,
    uniforms: { from: { value: null }, to: { value: null }, blend: { value: 0 }, opacity: { value: 1 } },
    vertexShader: 'varying vec2 at; void main() { at = vec2(uv.x, 1. - uv.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: `uniform sampler2D from, to; uniform float blend, opacity; varying vec2 at;
      void main() { gl_FragColor = vec4(mix(texture2D(from, at).rgb, texture2D(to, at).rgb, blend), opacity); }`,
  })
  private names: string[]
  private maps: T.Texture[] = []

  /** Several names are the same view at different hours. */
  constructor(name: string | string[], readonly lens: Lens, private depth: string, private place?: { eye: T.Vector3; target: T.Vector3 }) {
    this.names = [name].flat()
  }

  /** Fetch once. `width` picks the file size, and `skip` thins out the points for phones. */
  async load(renderer: T.WebGLRenderer, width: number, skip: number, done: () => void) {
    if (this.started) return
    this.started = true
    const [depth, ...pictures] = await Promise.all([picture(this.depth), ...this.names.map((name) => picture(`${name}-${width}`))])
    this.maps = pictures.map((bitmap) => {
      const map = new T.Texture(bitmap)
      map.flipY = false
      map.anisotropy = 4
      map.needsUpdate = true
      return map
    })
    for (const map of this.maps) {
      await new Promise(requestAnimationFrame)
      renderer.initTexture(map)
    }
    const { width: columns, height: rows } = depth
    const context = Object.assign(document.createElement('canvas'), { width: columns, height: rows }).getContext('2d')!
    context.drawImage(depth, 0, 0)
    const grey = context.getImageData(0, 0, columns, rows).data
    const data = new Float32Array(columns * rows)
    for (let i = 0; i < data.length; i++) data[i] = this.lens.nearest / Math.max(grey[i * 4] / 255, 0.02)
    this.far = { data, columns, rows }

    const sheet = new T.PlaneGeometry(2, 2, Math.ceil(columns / skip) - 1, Math.ceil(rows / skip) - 1)
    const { position, uv } = sheet.attributes
    const point = new T.Vector3()
    for (let i = 0; i < position.count; i++) {
      this.find(uv.getX(i), 1 - uv.getY(i), point)
      position.setXYZ(i, point.x, point.y, point.z)
    }
    const mesh = new T.Mesh(sheet, this.material)
    mesh.frustumCulled = false
    if (this.place) {
      mesh.position.copy(this.place.eye)
      mesh.quaternion.setFromRotationMatrix(new T.Matrix4().lookAt(this.place.eye, this.place.target, T.Object3D.DEFAULT_UP))
    }
    this.scene.add(mesh)
    this.at(0)
    this.ready = true
    done()
  }

  /** Where something in the picture really is. x and y run from 0 to 1, from the top left. */
  find(x: number, y: number, out: T.Vector3) {
    if (!this.far) return out.set(0, 0, 1)
    const { data, columns, rows } = this.far
    const distance = data[Math.min(rows - 1, Math.floor(y * rows)) * columns + Math.min(columns - 1, Math.floor(x * columns))]
    return out.set((x * 2 - 1) * this.lens.x * distance, ((1 - y * 2) * this.lens.y + this.lens.rise) * distance, -distance)
  }

  /** Which hour to show, counting through the names, and how solid the picture is. */
  at(hour: number, opacity = 1) {
    const first = Math.min(this.maps.length - 1, Math.floor(hour))
    const { uniforms } = this.material
    uniforms.from.value = this.maps[first]
    uniforms.to.value = this.maps[Math.min(this.maps.length - 1, first + 1)]
    uniforms.blend.value = hour - first
    uniforms.opacity.value = opacity
  }
}
