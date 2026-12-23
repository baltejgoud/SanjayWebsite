import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Layers, Minus, Plus, RotateCcw, Sun, Moon, MoveHorizontal, ArrowDownRight } from 'lucide-react'
import { features, go, moods, residences, resetView, set, tour, useSite } from '../store'

const steps = [
  ['Plot survey', 'A pair of footprints takes shape near Bolarum Railway Gate.'],
  ['Structural frame', 'A stone plinth anchors the columns and cantilevered slabs.'],
  ['Facade & louvers', 'Teak screens filter sunlight across the glazed balconies.'],
  ['Living light', 'Light traces the roofline and leads the way home.'],
]
export function Explorer() {
  const { act, step, mood, exploded, focus, failed } = useSite()
  const drag = useRef<[number, number] | null>(null)
  const [dragging, hold] = useState(false)
  const zoom = (n: number) => {
    tour.zoom = Math.min(1.65, Math.max(0.58, tour.zoom + n))
    tour.draw()
  }
  return (
    <>
      {act === 1 && (
        <div className="construction scene-ui">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.28 }}
            >
              <p className="eyebrow">
                <i />
                The construction &nbsp; / &nbsp; 0{step + 1}
              </p>
              <h2>{steps[step][0]}</h2>
              <p>{steps[step][1]}</p>
            </motion.div>
          </AnimatePresence>
          <div className="sequence">
            {steps.map(([name], i) => (
              <button
                className={i === step ? 'chosen' : ''}
                key={name}
                onClick={() =>
                  tour.scroll?.scrollTo(
                    document.getElementById('residences')!.offsetTop * [0.27, 0.51, 0.66, 0.84][i],
                  )
                }
              >
                <span className="micro">0{i + 1}</span>
                {name}
              </button>
            ))}
          </div>
          <button className="skip" onClick={() => go('residences')}>
            Skip to explorer <ArrowDownRight size={16} />
          </button>
        </div>
      )}
      {act === 2 && (
        <div className="sandbox scene-ui">
          {!failed && (
            <>
              <div
                className="orbit"
                tabIndex={0}
                aria-label="Orbit residences with arrow keys"
                data-cursor="DRAG 3D"
                onPointerDown={(e) => {
                  tour.draw()
                  drag.current = [e.clientX, e.clientY]
                  hold(true)
                  e.currentTarget.setPointerCapture(e.pointerId)
                }}
                onPointerMove={(e) => {
                  if (!drag.current) return
                  tour.angle -= (e.clientX - drag.current[0]) * 0.008
                  tour.tilt = Math.max(
                    -0.33,
                    Math.min(0.95, tour.tilt + (e.clientY - drag.current[1]) * 0.006),
                  )
                  tour.draw()
                  drag.current = [e.clientX, e.clientY]
                }}
                onLostPointerCapture={() => {
                  drag.current = null
                  hold(false)
                }}
                onKeyDown={(e) => {
                  if (!e.key.startsWith('Arrow')) return
                  e.preventDefault()
                  tour.draw()
                  tour.angle += e.key === 'ArrowLeft' ? -0.24 : e.key === 'ArrowRight' ? 0.24 : 0
                  tour.tilt = Math.min(
                    0.95,
                    Math.max(
                      -0.33,
                      tour.tilt + (e.key === 'ArrowUp' ? 0.15 : e.key === 'ArrowDown' ? -0.15 : 0),
                    ),
                  )
                }}
              />
              <div className="view-tabs hud">
                {residences.map((name, i) => (
                  <button key={name} aria-pressed={i === focus} onClick={() => resetView(i)}>
                    {i === focus && <motion.i layoutId="selected" />}
                    <span>{name}</span>
                  </button>
                ))}
              </div>
              <div className="view-tools hud">
                <button title="Zoom in" aria-label="Zoom in" onClick={() => zoom(-0.14)}>
                  <Plus />
                </button>
                <button title="Zoom out" aria-label="Zoom out" onClick={() => zoom(0.14)}>
                  <Minus />
                </button>
                <button
                  title="Reset view"
                  aria-label="Reset view"
                  onClick={() => {
                    resetView()
                    set({ exploded: false, mood: 1 })
                  }}
                >
                  <RotateCcw />
                </button>
              </div>
              <div className="controls hud">
                <button aria-pressed={exploded} onClick={() => set({ exploded: !exploded })}>
                  <Layers size={18} />
                  {exploded ? 'Reassemble' : 'Explode floors'}
                </button>
                <div className="range flex items-center gap-3">
                  <Sun size={17} />
                  <input
                    aria-label="Sun and mood"
                    aria-valuetext={moods[Math.round(mood)]}
                    type="range"
                    min="0"
                    max="2"
                    step=".01"
                    value={mood}
                    onChange={(e) => set({ mood: +e.target.value })}
                  />
                  <Moon size={16} />
                  <span>{moods[Math.round(mood)]}</span>
                </div>
              </div>
              <div className="hint micro">
                <MoveHorizontal size={16} />
                {dragging ? 'Orbiting' : 'Drag to orbit'} · Select + for details
              </div>
            </>
          )}
          {failed && (
            <div className="no-gl hud">
              3D requires WebGL 2. Explore the residence details below.
              {features.map(([name], i) => (
                <button key={name} onClick={() => set({ drawer: i })}>
                  {name} +
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  )
}
