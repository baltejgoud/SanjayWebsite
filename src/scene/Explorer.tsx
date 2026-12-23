import { Layers, Minus, Moon, Plus, RotateCcw, Sun } from 'lucide-react'
import { Component, useEffect, useRef, type ReactNode } from 'react'
import type { Home } from '../content/homes'
import Scene from './Scene'
import { lights, resetScene, setScene, stages, useScene, view } from './store'

class Boundary extends Component<{ children: ReactNode }> {
  componentDidCatch(error: Error) {
    console.error(error)
    setScene({ status: 'failed' })
  }
  static getDerivedStateFromError() {
    return {}
  }
  render() {
    return this.props.children
  }
}
const canDraw = () => {
  const gl = document.createElement('canvas').getContext('webgl2')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return !!gl
}
const tilt = (by: number) => (view.tilt = Math.min(0.95, Math.max(-0.33, view.tilt + by)))

/** The original 3D model of the pair: orbit it, lift its floors, change the light and step through the build. */
export default function Explorer({ home }: { home: Home }) {
  const { focus, light, lifted, stage, pin, status } = useScene()
  const drag = useRef<[number, number]>(undefined)
  const own = home.tour.model!
  useEffect(() => {
    resetScene(own)
    if (!canDraw()) setScene({ status: 'failed' })
  }, [own])

  function zoom(by: number) {
    view.zoom = Math.min(1.65, Math.max(0.58, view.zoom + by))
    view.draw()
  }

  if (status === 'failed')
    return <p className="panorama-note">The 3D model needs WebGL 2, which this browser does not offer. The floor plan above has every room.</p>

  return (
    <div className="explorer" data-dark={light > 1.55 || undefined}>
      <Boundary>
        <Scene />
      </Boundary>
      <div
        className="explorer-orbit"
        tabIndex={0}
        role="application"
        aria-label="3D model of the two houses. Drag or use the arrow keys to turn it."
        onPointerDown={(event) => {
          drag.current = [event.clientX, event.clientY]
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!drag.current) return
          view.angle -= (event.clientX - drag.current[0]) * 0.008
          if (event.pointerType === 'mouse') tilt((event.clientY - drag.current[1]) * 0.006)
          drag.current = [event.clientX, event.clientY]
          view.draw()
        }}
        onLostPointerCapture={() => (drag.current = undefined)}
        onKeyDown={(event) => {
          if (!event.key.startsWith('Arrow')) return
          event.preventDefault()
          if (event.key === 'ArrowLeft') view.angle -= 0.24
          if (event.key === 'ArrowRight') view.angle += 0.24
          if (event.key === 'ArrowUp') tilt(0.15)
          if (event.key === 'ArrowDown') tilt(-0.15)
          view.draw()
        }}
      />
      {status === 'ready' && stage === 3 && (
        <div className="pins" role="group" aria-label="Parts of the house">
          {home.features.map((feature, index) => (
            <button
              key={feature.title}
              ref={(marker) => {
                view.markers[index] = marker
                if (marker) view.draw()
              }}
              aria-label={feature.title}
              aria-pressed={pin === index}
              onClick={() => setScene({ pin: pin === index ? undefined : index })}
            />
          ))}
        </div>
      )}
      {status === 'loading' && <p className="panorama-note">Loading the 3D model</p>}

      <div className="explorer-top">
        <div className="segments" role="group" aria-label="Which house">
          {([own, 0] as const).map((choice) => (
            <button key={choice} aria-pressed={focus === choice} onClick={() => setScene({ focus: choice, pin: undefined })}>
              {choice ? 'This house' : 'Both houses'}
            </button>
          ))}
        </div>
        <div className="segments" role="group" aria-label="Build stage">
          {stages.map((item, index) => (
            <button key={item.name} aria-pressed={stage === index} onClick={() => setScene({ stage: index, pin: undefined })}>
              {item.name}
            </button>
          ))}
        </div>
      </div>

      <p className="explorer-caption" aria-live="polite">
        {pin !== undefined ? (
          <>
            <strong>{home.features[pin].title}.</strong> {home.features[pin].text}
          </>
        ) : stage < 3 ? (
          stages[stage].text
        ) : (
          'Drag to turn the model. Select a yellow marker to read about that part of the house.'
        )}
      </p>

      <div className="explorer-tools">
        <button className="button button-small" aria-pressed={lifted} disabled={stage < 3} onClick={() => setScene({ lifted: !lifted })}>
          <Layers aria-hidden="true" />
          {lifted ? 'Put floors back' : 'Lift the floors'}
        </button>
        <label className="explorer-light">
          <Sun aria-hidden="true" />
          <span className="sr-only">Light</span>
          <input
            type="range"
            min="0"
            max="2"
            step=".01"
            value={light}
            aria-valuetext={lights[Math.round(light)]}
            onChange={(event) => setScene({ light: Number(event.target.value) })}
          />
          <Moon aria-hidden="true" />
        </label>
        <button className="round" aria-label="Zoom in" onClick={() => zoom(-0.14)}>
          <Plus />
        </button>
        <button className="round" aria-label="Zoom out" onClick={() => zoom(0.14)}>
          <Minus />
        </button>
        <button className="round" aria-label="Reset the view" onClick={() => resetScene(own)}>
          <RotateCcw />
        </button>
      </div>
    </div>
  )
}
