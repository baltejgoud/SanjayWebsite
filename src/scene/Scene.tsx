import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Bloom, EffectComposer, FXAA } from '@react-three/postprocessing'
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as T from 'three'
import { build } from './architecture'
import { setScene, stages, useScene, view } from './store'

const { lerp, smoothstep, clamp } = T.MathUtils
const smooth = (from: number, to: number, n: number) => smoothstep(n, from, to)

const skyVertex = `varying vec3 dir;
void main() { dir = position; gl_Position = (projectionMatrix * vec4(mat3(viewMatrix) * position, 1.)).xyww; }`
const skyFragment = `uniform vec3 color;
void main() { gl_FragColor = vec4(color, 1.); 
#include <colorspace_fragment>
}`

const dayAir = new T.Color('#e4e8ea')
const nightAir = new T.Color('#1a2440')
const skyTint = new T.Color('#7eacc8')
const sun = ['#fff7e8', '#ffe1b4', '#ffbc96'].map((hex) => new T.Color(hex))
const blend = (n: number, colors: T.Color[], out: T.Color) =>
  out.copy(colors[n < 1 ? 0 : 1]).lerp(colors[n < 1 ? 1 : 2], n < 1 ? n : n - 1)

/** Where each house stands on the plot, and where its five features are. */
const centres = [0, -6.23, 6.23]
const pins = [
  [0.2, 2.65, 4.4],
  [-4.8, 3.4, 3.4],
  [-2, 5.68, 6],
  [0, 10.1, 2],
  [3, 1.85, 9.42],
]
/** Build order: when each part starts and finishes rising, and the floor it rises from. */
const order = [
  { part: 1, from: 0, to: 0.14, level: 0 },
  { part: 2, from: 0.13, to: 0.42, level: 0 },
  { part: 3, from: 0.39, to: 0.54, level: 3.7 },
  { part: 4, from: 0.51, to: 0.68, level: 4.23 },
  { part: 5, from: 0.63, to: 0.83, level: 4.23 },
  { part: 6, from: 0.79, to: 0.96, level: 7.79 },
  { part: 7, from: 0.94, to: 1, level: 0 },
]

const spot = new T.Vector3()

function Model() {
  const { scene, camera, size, gl, invalidate } = useThree()
  const model = useMemo(build, [])
  const key = useRef<T.DirectionalLight>(null!)
  const fill = useRef<T.HemisphereLight>(null!)
  const air = useMemo(() => ({ color: { value: dayAir.clone() } }), [])
  const now = useRef({ light: 1, lift: 0, focus: 0, angle: 0, tilt: 0, zoom: 1, build: 1, shadow: '', started: false }).current
  // Software rendering, as in some virtual machines, gets a lighter version.
  const basic = useMemo(() => {
    const context = gl.getContext()
    const info = context.getExtension('WEBGL_debug_renderer_info')
    return !!info && /swiftshader|llvmpipe/i.test(context.getParameter(info.UNMASKED_RENDERER_WEBGL))
  }, [gl])
  const calm = useMemo(() => matchMedia('(prefers-reduced-motion: reduce)').matches, [])

  useLayoutEffect(() => {
    scene.fog = new T.FogExp2('#e4e8ea', 0.0036)
    gl.shadowMap.autoUpdate = false
    model.exterior.visible = false
    model.contact.material.opacity = 1
    now.focus = centres[useScene.getState().focus]
    view.draw = invalidate
    const stop = useScene.subscribe(() => invalidate())
    return () => {
      view.draw = () => {}
      stop()
      model.root.traverse((item) => item instanceof T.Mesh && item.geometry.dispose())
    }
  }, [scene, gl, model, now, invalidate])

  useFrame((_, seconds) => {
    const state = useScene.getState()
    if (!now.started) {
      now.started = true
      requestAnimationFrame(() => setScene({ status: 'ready' }))
    }
    // Everything eases towards its goal, and drawing stops once it arrives.
    const goal = {
      light: state.light,
      lift: state.lifted && state.stage === 3 ? 1 : 0,
      focus: centres[state.focus],
      angle: view.angle,
      tilt: view.tilt,
      zoom: view.zoom,
      build: stages[state.stage].build,
    }
    const pace = calm || basic ? 1 : 1 - Math.exp(-Math.min(0.06, seconds) * 5.6)
    let left = 0
    for (const name of Object.keys(goal) as (keyof typeof goal)[]) {
      now[name] = lerp(now[name], goal[name], name === 'build' && pace < 1 ? pace * 0.45 : pace)
      left += Math.abs(goal[name] - now[name])
    }
    if (left > 0.002) invalidate()
    const { light, lift, focus, zoom, build } = now

    model.parts[0].visible = build < 0.13
    for (const { part, from, to, level } of order) {
      const group = model.parts[part]
      const grown = smooth(from, to, build)
      group.visible = grown > 0.001 && (part !== 7 || lift < 0.1)
      group.scale.y = Math.max(0.001, grown)
      group.position.y = level * (1 - grown) + (part === 6 ? 7.8 : level ? 3.9 : 0) * lift
      group.position.x = part === 3 ? 5 * (1 - grown) : 0
    }

    const dark = smooth(1, 2, light)
    air.color.value.copy(dayAir).lerp(nightAir, dark)
    scene.fog!.color.copy(air.color.value)
    key.current.position.set(lerp(-17, 21, smooth(0, 1, light)), lerp(32, 7, light / 2), 15 - light * 3)
    blend(light, sun, key.current.color)
    key.current.intensity = lerp(2.15, 3.32, Math.min(1, light)) * (1 - dark * 0.91)
    fill.current.intensity = lerp(1.04, 0.57, dark)
    fill.current.color.set('#faf7f2').lerp(skyTint, dark)
    for (const lamp of model.fills) lamp.intensity = dark * smooth(0.92, 1, build) * (1 - lift) * 16
    model.p.glass.emissive.set('#ffa753').multiplyScalar((0.05 + 0.1 * light + dark * 3.15) * smooth(0.87, 1, build))
    model.p.light.emissiveIntensity = 0.9 + dark * 5

    const shadow = [light, build, lift].map((n) => Math.round(n * 130)).join('-')
    if (shadow !== now.shadow) {
      gl.shadowMap.needsUpdate = true
      now.shadow = shadow
    }

    const cam = camera as T.PerspectiveCamera
    const aspect = size.width / size.height
    const near = Math.abs(focus)
    const height = Math.max((34 - near * 2.05) / aspect, 28 - near * 1.35) + lift * (aspect < 1.04 ? 7 : 13)
    const distance = ((height * 0.5) / Math.tan((32 * Math.PI) / 360)) * zoom
    const angle = -1.15 + build * 0.94 + now.angle
    const elevation = clamp(0.89 - 0.49 * build + now.tilt + lift * 0.32, -0.05, 1.36)
    const target = 1.6 + build * 2.2 + lift * 4
    cam.position.set(
      focus + distance * Math.sin(angle) * Math.cos(elevation),
      target + distance * Math.sin(elevation),
      distance * Math.cos(angle) * Math.cos(elevation),
    )
    cam.lookAt(focus, target, 0)
    cam.fov = 32
    cam.updateProjectionMatrix()
    cam.updateMatrixWorld()

    // The markers are ordinary buttons laid over the canvas, moved to match the model.
    const house = state.focus === 2 ? centres[2] : centres[1]
    view.markers.forEach((marker, index) => {
      const [x, y, z] = pins[index]
      const side = index === 2 && state.focus === 2 ? -1 : 1
      spot.set(house + x * side, y + (index === 3 ? 7.8 : index === 2 ? 3.9 : 0) * lift, z).project(cam)
      if (marker) marker.style.transform = `translate(${((spot.x + 1) / 2) * size.width}px, ${((1 - spot.y) / 2) * size.height}px)`
    })
  })

  return (
    <>
      <mesh frustumCulled={false}>
        <sphereGeometry args={[1, 16, 12]} />
        <shaderMaterial vertexShader={skyVertex} fragmentShader={skyFragment} uniforms={air} side={T.BackSide} depthWrite={false} />
      </mesh>
      <hemisphereLight ref={fill} args={['#fff', '#b69d84', 1.55]} />
      <directionalLight
        ref={key}
        castShadow
        shadow-mapSize-width={basic ? 1024 : 2048}
        shadow-mapSize-height={basic ? 1024 : 2048}
        shadow-camera-left={-21}
        shadow-camera-right={21}
        shadow-camera-top={21}
        shadow-camera-bottom={-21}
        shadow-camera-far={72}
        shadow-bias={-0.00022}
        shadow-normalBias={0.022}
        shadow-radius={3}
      />
      <primitive object={model.root} />
      {!basic && (
        <EffectComposer multisampling={0}>
          <FXAA />
          <Bloom mipmapBlur luminanceThreshold={1.08} intensity={0.32} />
        </EffectComposer>
      )}
    </>
  )
}

export default function Scene() {
  useEffect(() => () => setScene({ status: 'loading' }), [])
  return (
    <Canvas
      frameloop="demand"
      shadows={{ type: T.PCFSoftShadowMap }}
      gl={{ antialias: true, alpha: false, toneMapping: T.NoToneMapping }}
      dpr={[1, 2]}
      camera={{ near: 0.2, far: 250 }}
      onCreated={({ gl }) => gl.domElement.addEventListener('webglcontextlost', () => setScene({ status: 'failed' }))}
    >
      <Model />
    </Canvas>
  )
}
