import * as T from 'three'

/** A viewpoint the way an architectural photographer sets one up: level or tilted, with a sliding lens. */
export type View = {
  eye: T.Vector3
  target: T.Vector3
  /** Half the width and height of the view, one metre in front of the lens. */
  x: number
  y: number
  /** How far the lens slides up, which keeps walls upright. */
  rise: number
  /** 0 fits all of x and y on the screen. 1 fills the screen and crops what is left over. */
  cover: number
  /** Which part to keep when a narrow screen crops the sides: -1 left, 1 right. */
  focus: number
  /** Move the picture across or up the screen, in screens. */
  shift: [number, number]
}

const flat = new T.Matrix4()

export function aim(camera: T.PerspectiveCamera, view: View, aspect: number) {
  const inside = Math.max(view.y, view.x / aspect)
  const filled = Math.min(view.y, view.x / aspect)
  const tall = T.MathUtils.lerp(inside, filled, view.cover)
  const wide = tall * aspect
  const across = Math.max(0, view.x - wide) * view.focus * view.cover - 2 * wide * view.shift[0]
  const up = view.rise - 2 * tall * view.shift[1]
  const near = 0.1
  camera.position.copy(view.eye)
  camera.quaternion.setFromRotationMatrix(flat.lookAt(view.eye, view.target, T.Object3D.DEFAULT_UP))
  camera.updateMatrixWorld()
  camera.projectionMatrix.makePerspective((across - wide) * near, (across + wide) * near, (up + tall) * near, (up - tall) * near, near, 400)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

export const mix = T.MathUtils.lerp
export const clamp = (n: number) => Math.min(1, Math.max(0, n))
/** 0 before `from`, 1 after `to`, easing in between. */
export const ease = (from: number, to: number, n: number) => T.MathUtils.smoothstep(n, from, to)
