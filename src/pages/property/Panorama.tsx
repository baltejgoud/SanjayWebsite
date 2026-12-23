import { Minus, Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { imageUrl } from '../../components/Picture'
import type { ImageName } from '../../content/images'

const corners = 'attribute vec2 at; void main() { gl_Position = vec4(at, 0., 1.); }'
/** Each pixel looks up where its line of sight meets the wrapped photograph. */
const look = `precision highp float;
uniform sampler2D photo; uniform vec2 size, turn; uniform float zoom;
void main() {
  vec2 p = (gl_FragCoord.xy * 2. - size) / size.y * zoom;
  vec3 ray = normalize(vec3(p, -1.));
  float c = cos(turn.y), s = sin(turn.y);
  ray = vec3(ray.x, ray.y * c - ray.z * s, ray.y * s + ray.z * c);
  float around = atan(ray.x, -ray.z) + turn.x;
  gl_FragColor = texture2D(photo, vec2(fract(around / 6.2831853 + .5), acos(clamp(ray.y, -1., 1.)) / 3.1415927));
}`

/** A 360° photograph drawn with a few lines of WebGL, so the tour needs no 3D library. */
export function Panorama({ image, label }: { image: ImageName; label: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const view = useRef({ turn: 0, tilt: -0.04, zoom: 0.62, draw: () => {} }).current
  const drag = useRef<[number, number]>(undefined)
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading')

  useEffect(() => {
    const element = canvas.current!
    const gl = element.getContext('webgl')
    if (!gl) return setState('failed')
    const program = gl.createProgram()!
    for (const [type, source] of [[gl.VERTEX_SHADER, corners], [gl.FRAGMENT_SHADER, look]] as const) {
      const shader = gl.createShader(type)!
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      gl.attachShader(program, shader)
    }
    gl.linkProgram(program)
    gl.useProgram(program)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.bindAttribLocation(program, 0, 'at')
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'at'), 2, gl.FLOAT, false, 0, 0)
    const uniform = (name: string) => gl.getUniformLocation(program, name)
    const [size, turn, zoom] = ['size', 'turn', 'zoom'].map(uniform)

    let frame = 0
    view.draw = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        gl.viewport(0, 0, element.width, element.height)
        gl.uniform2f(size, element.width, element.height)
        gl.uniform2f(turn, view.turn, view.tilt)
        gl.uniform1f(zoom, view.zoom)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
      })
    }
    const resize = new ResizeObserver(([{ contentRect }]) => {
      const scale = Math.min(2, devicePixelRatio)
      element.width = contentRect.width * scale
      element.height = contentRect.height * scale
      view.draw()
    })

    const photo = new Image()
    photo.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, photo)
      for (const [key, value] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]])
        gl.texParameteri(gl.TEXTURE_2D, key, value)
      resize.observe(element)
      setState('ready')
    }
    photo.onerror = () => {
      if (photo.src.endsWith('.avif')) photo.src = imageUrl(image, 'webp')
      else setState('failed')
    }
    setState('loading')
    view.turn = 0
    photo.src = imageUrl(image, 'avif')
    return () => {
      photo.onload = photo.onerror = null
      cancelAnimationFrame(frame)
      resize.disconnect()
    }
  }, [image, view])

  function turn(by: number, tilt = 0) {
    view.turn += by
    view.tilt = Math.min(1.2, Math.max(-1.2, view.tilt + tilt))
    view.draw()
  }
  function zoom(by: number) {
    view.zoom = Math.min(0.95, Math.max(0.3, view.zoom + by))
    view.draw()
  }

  return (
    <div className="panorama" data-state={state}>
      <canvas
        ref={canvas}
        key={image}
        tabIndex={0}
        role="application"
        aria-label={`360 degree view of the ${label.toLowerCase()}. Drag or use the arrow keys to look around.`}
        onPointerDown={(event) => {
          drag.current = [event.clientX, event.clientY]
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          const pace = (view.zoom * 2) / event.currentTarget.clientHeight
          turn((drag.current[0] - event.clientX) * pace, event.pointerType === 'mouse' ? (event.clientY - drag.current[1]) * pace : 0)
          drag.current = [event.clientX, event.clientY]
        }}
        onLostPointerCapture={() => (drag.current = undefined)}
        onKeyDown={(event) => {
          const steps: Record<string, [number, number]> = { ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, 0.12], ArrowDown: [0, -0.12] }
          const step = steps[event.key]
          if (!step) return
          event.preventDefault()
          turn(...step)
        }}
      />
      {state === 'loading' && <p className="panorama-note">Loading the {label.toLowerCase()}</p>}
      {state === 'failed' && <p className="panorama-note">This browser cannot show the 360° view. The photographs above show the same room.</p>}
      {state === 'ready' && (
        <div className="panorama-tools">
          <span>Drag to look around</span>
          <button className="round" aria-label="Zoom in" onClick={() => zoom(-0.12)}>
            <Plus />
          </button>
          <button className="round" aria-label="Zoom out" onClick={() => zoom(0.12)}>
            <Minus />
          </button>
        </div>
      )}
    </div>
  )
}
