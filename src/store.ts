import gsap from 'gsap'
import { create } from 'zustand'
import type Lenis from 'lenis'
export const brand = { name: 'Sanjay', suffix: 'Estates' }
export const residences = ['Full plot', 'Residence 01', 'Residence 02']
export const moods = ['Morning Light', 'Golden Hour', 'Dusk Night']
export const features = [
  [
    'Double-height living',
    'A two-storey void brings daylight deep into the living room. Sliding glazing opens the room to the garden.',
    '6.2 m clear height',
  ],
  [
    'Private courtyard',
    'An open court between the stair and the dining room draws air through both storeys.',
    '3.0 × 3.6 m',
  ],
  [
    'Master balcony',
    'A deep overhang and a screen of vertical teak fins shelter the main suite from afternoon glare.',
    '1.8 m deep',
  ],
  [
    'Sky deck',
    'A slatted rooftop pergola casts moving bands of shade across the open-air lounge.',
    '24 m² lounge',
  ],
  [
    'Covered dual parking',
    'A recessed arrival court provides two sheltered parking spaces and a separate pedestrian approach.',
    '5.8 × 5.5 m',
  ],
]
type State = {
  focus: number
  mood: number
  exploded: boolean
  drawer: null | 'visit' | 'menu' | number
  sound: boolean
  ready: boolean
  failed: boolean
  act: number
  step: number
}
export const useSite = create<State>(() => ({
  focus: 0,
  mood: 1,
  exploded: false,
  drawer: null,
  sound: false,
  ready: false,
  failed: false,
  act: 0,
  step: 0,
}))
export const set = useSite.setState
export const tour = {
  draw: () => {},
  center: 0,
  progress: 0,
  scroll: null as Lenis | null,
  angle: 0,
  tilt: 0,
  zoom: 1,
}
export function resetView(focus = 0) {
  tour.angle = tour.tilt = 0
  tour.zoom = 1
  tour.draw()
  set({ focus })
  gsap.to(tour, {
    center: [0, -6.23, 6.23][focus],
    duration: reduced ? 0 : 1,
    ease: 'power3.inOut',
    overwrite: 'auto',
    onUpdate: () => tour.draw(),
  })
}
export function go(id: string) {
  set({ drawer: null })
  requestAnimationFrame(() => {
    const target = document.getElementById(id)
    if (!target) return
    if (tour.scroll) tour.scroll.scrollTo(target, { force: true, duration: 1.35 })
    else target.scrollIntoView()
  })
}
export const visit = () => set({ drawer: 'visit' })
export const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
