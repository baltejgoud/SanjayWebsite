import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Bloom, EffectComposer, FXAA } from '@react-three/postprocessing'
import * as T from 'three'
import { build } from './architecture'
import { features, reduced, set, tour, useSite } from '../store'

const smooth = (min: number, max: number, n: number) => T.MathUtils.smoothstep(n, min, max)
const mix = T.MathUtils.lerp
const skyVert = `varying vec3 dir;
void main(){dir=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*position,1.)).xyww;}`
const skyFrag = `varying vec3 dir;
uniform vec3 zenith; uniform vec3 horizon;
void main(){
vec3 d=normalize(dir);
float h=smoothstep(-.07,.57,d.y);
vec3 color=mix(horizon,zenith,pow(h,.58));
color+=vec3(1.,.74,.45)*.09*pow(max(0.,dot(d,normalize(vec3(-.4,.08,-1.)))),8.);
gl_FragColor=vec4(color,1.);
#include <colorspace_fragment>
}`
const studio = new T.Color('#ebe6dc'),
  nightStudio = new T.Color('#292e35')
const sky = ['#7eacc8', '#91acbc', '#14213e'].map((c) => new T.Color(c))
const horizon = ['#fff9ed', '#fff1d6', '#a67669'].map((c) => new T.Color(c))
const sun = ['#fff7e8', '#ffe1b4', '#ffbc96'].map((c) => new T.Color(c))
function tint(value: number, colors: T.Color[], out: T.Color) {
  return out
    .copy(colors[value < 1 ? 0 : 1])
    .lerp(colors[value < 1 ? 1 : 2], value < 1 ? value : value - 1)
}
const points = [
  [0.2, 2.65, 4.4],
  [-4.8, 3.4, 3.4],
  [-2, 5.68, 6],
  [0, 10.1, 2],
  [3, 1.85, 9.42],
]

function Model() {
  const invalidate = useThree((s) => s.invalidate)
  const soft = useThree((s) => {
    const gl = s.gl.getContext()
    const debug = gl.getExtension('WEBGL_debug_renderer_info')
    return debug ? /swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : false
  })
  const model = useMemo(build, [])
  const light = useRef<T.DirectionalLight>(null!),
    ambient = useRef<T.HemisphereLight>(null!)
  const pins = useRef<T.Group>(null!)
  const { scene, camera, size, gl } = useThree()
  const uniforms = useMemo(
    () => ({ zenith: { value: sky[1].clone() }, horizon: { value: horizon[1].clone() } }),
    [],
  )
  const anim = useRef({
    mood: 1,
    explode: 0,
    focus: 0,
    angle: 0,
    zoom: 1,
    tilt: 0,
    mx: 0,
    my: 0,
    ready: false,
    shadow: '',
  }).current
  const act = useSite((s) => s.act),
    focus = useSite((s) => s.focus)
  const pointer = useRef([0, 0])
  useLayoutEffect(() => {
    scene.fog = new T.FogExp2('#fff1d6', 0.0036)
    gl.shadowMap.autoUpdate = false
    const move = (e: PointerEvent) => {
      if (!reduced && e.pointerType === 'mouse') {
        pointer.current = [e.clientX / innerWidth - 0.5, e.clientY / innerHeight - 0.5]
        if (tour.progress < 0.2 && !soft) invalidate()
      }
    }
    window.addEventListener('pointermove', move)
    tour.draw = invalidate
    const stop = useSite.subscribe(() => invalidate())
    return () => {
      window.removeEventListener('pointermove', move)
      stop()
    }
  }, [scene, gl])
  useFrame((_, dt) => {
    const state = useSite.getState()
    if (!anim.ready) {
      anim.ready = true
      requestAnimationFrame(() => set({ ready: true }))
    }
    const u = tour.progress,
      enter = smooth(0.015, 0.245, u),
      explore = smooth(0.77, 0.997, u)
    const buildTime = 1 - smooth(0.045, 0.195, u) + smooth(0.24, 0.84, u)
    const amount = reduced || soft ? 1 : 1 - Math.exp(-Math.min(0.06, dt) * 5.6)
    anim.mood = mix(anim.mood, state.mood, amount)
    anim.explode = mix(anim.explode, state.exploded ? explore : 0, amount)
    anim.focus = tour.center * explore
    anim.angle = mix(anim.angle, tour.angle * explore, amount)
    anim.tilt = mix(anim.tilt, tour.tilt * explore, amount)
    anim.zoom = mix(anim.zoom, mix(1, tour.zoom, explore), amount)
    anim.mx = mix(anim.mx, pointer.current[0], amount * 0.5)
    anim.my = mix(anim.my, pointer.current[1], amount * 0.5)
    const { mood, explode, focus, zoom } = anim
    if (
      Math.abs(state.mood - mood) +
        Math.abs((state.exploded ? explore : 0) - explode) +
        Math.abs(focus - tour.center * explore) +
        Math.abs(anim.angle - tour.angle * explore) +
        Math.abs(anim.tilt - tour.tilt * explore) +
        Math.abs(zoom - mix(1, tour.zoom, explore)) +
        (!soft && u < 0.2
          ? Math.abs(anim.mx - pointer.current[0]) + Math.abs(anim.my - pointer.current[1])
          : 0) >
      0.002
    )
      invalidate()
    const [plot, base, ground, slab, upper, facade, roof, glow] = model.parts
    plot.visible = buildTime < 0.13
    for (const [group, start, end] of [
      [base, 0, 0.14],
      [ground, 0.13, 0.42],
      [slab, 0.39, 0.54],
      [upper, 0.51, 0.68],
      [facade, 0.63, 0.83],
      [roof, 0.79, 0.96],
      [glow, 0.94, 1],
    ] as const) {
      const scale = smooth(start, end, buildTime)
      group.visible = scale > 0.001
      group.scale.y = Math.max(0.001, scale)
      const level =
        group === roof ? 7.79 : group === upper || group === facade ? 4.23 : group === slab ? 3.7 : 0
      group.position.y = level * (1 - scale) + (group === roof ? 7.8 : level ? 3.9 : 0) * explode
      group.position.x = group === slab ? 5 * (1 - scale) : 0
    }
    glow.visible = glow.visible && explode < 0.1
    pins.current?.children.forEach((p, i) => {
      const a = points[i]
      p.position.set(
        a[0] * (i === 2 && focus > 0 ? -1 : 1),
        a[1] + (i === 3 ? 7.8 : i === 2 ? 3.9 : 0) * explode,
        a[2],
      )
    })
    const dark = smooth(1, 2, mood)
    const lift = smooth(0.04, 0.21, u)
    model.exterior.visible = lift < 1
    model.exterior.position.y = -lift * 23
    model.contact.material.opacity = lift
    tint(mood, sky, uniforms.zenith.value)
    tint(mood, horizon, uniforms.horizon.value)
    uniforms.horizon.value.lerp(studio, lift).lerp(nightStudio, dark * lift)
    uniforms.zenith.value.lerp(uniforms.horizon.value, lift)
    scene.fog!.color.copy(uniforms.horizon.value)
    const key = light.current
    key.position.set(mix(-17, 21, smooth(0, 1, mood)), mix(32, 7, mood / 2), 15 - mood * 3)
    tint(mood, sun, key.color)
    key.intensity = mix(2.15, 3.32, Math.min(1, mood)) * (1 - dark * 0.91)
    ambient.current.intensity = mix(1.04, 0.57, dark)
    ambient.current.color.set('#faf7f2').lerp(sky[0], dark)
    const { glass, light: bulbs } = model.p
    for (const fill of model.fills)
      fill.intensity = dark * smooth(0.92, 1, buildTime) * (1 - explode) * 16
    glass.emissive
      .set('#ffa753')
      .multiplyScalar((0.05 + 0.1 * mood + dark * 3.15) * smooth(0.87, 1, buildTime))
    bulbs.emissiveIntensity = 0.9 + dark * 5
    const signature = [mood, buildTime, explode, lift].map((n) => Math.round(n * 130)).join('-')
    if (signature !== anim.shadow) {
      gl.shadowMap.needsUpdate = true
      anim.shadow = signature
    }

    const cam = camera as T.PerspectiveCamera,
      aspect = size.width / size.height,
      compact = aspect < 1.04
    const heroWidth = compact ? Math.min(30, Math.max(21, aspect * 40)) : Math.max(40, aspect * 24.5)
    const width = mix(heroWidth, compact ? Math.max(39, aspect * 34) : Math.max(54, aspect * 38), enter)
    const sceneHeight = mix(
      width / aspect,
      Math.max((34 - Math.abs(focus) * 2.05) / aspect, 31 - Math.abs(focus) * 0.77) +
        explode * (compact ? 7 : 13),
      explore,
    )
    const fov = mix(compact ? 47 : 34, 32, enter)
    const distance = ((sceneHeight * 0.5) / Math.tan((fov * Math.PI) / 360)) * zoom
    const angle =
      mix(compact ? -0.29 : -0.56, -0.58 + buildTime * 0.94, enter) +
      anim.angle -
      explore * 0.57 +
      anim.mx * 0.048 * (1 - enter)
    const elevation = T.MathUtils.clamp(
      mix(-0.018, 0.89 - 0.49 * buildTime, enter) +
        anim.tilt +
        explode * 0.32 +
        anim.my * 0.026 * (1 - enter),
      -0.05,
      1.36,
    )
    const target = mix(5.26, 1.6 + buildTime * 2.2, enter) + explode * 4
    cam.position.set(
      focus + distance * Math.sin(angle) * Math.cos(elevation),
      target + distance * Math.sin(elevation),
      distance * Math.cos(angle) * Math.cos(elevation),
    )
    cam.lookAt(focus, target, 0)
    cam.fov = fov
    cam.updateProjectionMatrix()
    cam.projectionMatrix.elements[8] =
      mix(compact ? -0.01 : -0.556, compact ? 0 : -0.32, enter) * (1 - explore)
    cam.projectionMatrix.elements[9] =
      mix(compact ? 0.34 : 0.055, compact ? 0.14 : -0.1, enter) * (1 - explore) +
      explore * (compact ? 0.03 : 0.015)
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  })
  return (
    <>
      <mesh frustumCulled={false}>
        <sphereGeometry args={[1, 36, 24]} />
        <shaderMaterial
          vertexShader={skyVert}
          fragmentShader={skyFrag}
          uniforms={uniforms}
          side={T.BackSide}
          depthWrite={false}
        />
      </mesh>
      <hemisphereLight ref={ambient} args={['#fff', '#b69d84', 1.55]} />
      <directionalLight
        ref={light}
        castShadow
        shadow-mapSize-width={soft ? 1024 : 2048}
        shadow-mapSize-height={soft ? 1024 : 2048}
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
      {act === 2 && (
        <group ref={pins} position-x={focus === 2 ? 6.23 : -6.23}>
          {features.map(([name], i) => (
            <group key={name}>
              <Html center zIndexRange={[6, 4]}>
                <button
                  className="pin"
                  aria-label={name}
                  data-label={name}
                  onClick={() => set({ drawer: i })}
                >
                  +
                </button>
              </Html>
            </group>
          ))}
        </group>
      )}
      {!soft && (
        <EffectComposer multisampling={0}>
          <FXAA />
          <Bloom mipmapBlur luminanceThreshold={1.08} intensity={0.32} />
        </EffectComposer>
      )}
    </>
  )
}
export default function Scene() {
  const ref = useRef<HTMLDivElement>(null)
  const failed = useSite((s) => s.failed)
  useEffect(() => {
    const io = new IntersectionObserver(([entry]) => {
      ref.current?.dispatchEvent(new CustomEvent('visibility', { detail: entry.isIntersecting }))
    })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return (
    <div className="canvas" ref={ref}>
      {!failed && (
        <Canvas
          frameloop="demand"
          shadows={{ type: T.PCFSoftShadowMap }}
          gl={{ antialias: true, alpha: false, toneMapping: T.NoToneMapping }}
          dpr={[1, 2]}
          camera={{ near: 0.2, far: 250 }}
          onCreated={({ gl, setFrameloop }) => {
            ref.current?.addEventListener('visibility', (e) =>
              setFrameloop((e as CustomEvent<boolean>).detail ? 'demand' : 'never'),
            )
            gl.domElement.addEventListener('webglcontextlost', () => set({ failed: true, ready: true }))
          }}
        >
          <Model />
        </Canvas>
      )}
    </div>
  )
}
