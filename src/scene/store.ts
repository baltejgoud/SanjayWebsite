import { create } from 'zustand'

export const stages = [
  { name: 'Plot', text: 'Two footprints are marked out near Bolarum Railway Gate.', build: 0.12 },
  { name: 'Frame', text: 'A stone plinth carries the columns and the slabs that reach out over the street.', build: 0.54 },
  { name: 'Facade', text: 'Teak screens go up in front of the glazed balconies.', build: 0.83 },
  { name: 'Finished', text: 'The pergola, planting and lights complete the house.', build: 1 },
]
export const lights = ['Morning', 'Golden hour', 'Night']

type State = {
  /** 0 shows both houses; 1 and 2 bring one to the centre. */
  focus: 0 | 1 | 2
  /** 0 is morning, 1 golden hour, 2 night. */
  light: number
  lifted: boolean
  stage: number
  pin?: number
  status: 'loading' | 'ready' | 'failed'
}
const start: State = { focus: 0, light: 1, lifted: false, stage: 3, pin: undefined, status: 'loading' }

export const useScene = create<State>(() => start)
export const setScene = useScene.setState

/** The camera, changed many times a second while dragging, so it stays out of React. */
export const view = { angle: 0, tilt: 0, zoom: 1, draw: () => {}, markers: [] as (HTMLElement | null)[] }

export function resetScene(focus: State['focus']) {
  Object.assign(view, { angle: 0, tilt: 0, zoom: 1 })
  setScene({ ...start, status: useScene.getState().status, focus })
  view.draw()
}
