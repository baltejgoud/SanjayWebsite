import * as T from 'three'
import { aim, clamp, ease, mix, type View } from './camera'
import { house, plot } from './house'
import { loadTextures } from './materials'
import { Picture } from './picture'

/**
 * The page is one long scroll. Each <section data-scene> is a scene, and how far it has scrolled decides
 * what is drawn: the house going up, then the finished pictures of its rooms, then both houses at night.
 *
 * Time is counted in scenes. 2.5 is halfway through the third section.
 */
const v = (x: number, y: number, z: number) => new T.Vector3(x, y, z)

/** The street camera in tools/renders/shots.py. The live model ends here, so it can turn into the picture. */
const STREET = { eye: v(-15, 1.65, 26), target: v(-1.9, 1.65, 0) }

const pictures = {
  street: new Picture(['street-golden', 'street-dusk', 'street-night'], { x: 0.69231, y: 0.43269, rise: 0.22841, nearest: 8.3812 }, 'street-depth', STREET),
  living: new Picture('r01-living', { x: 0.94737, y: 0.63158, rise: 0.10152, nearest: 1.939 }, 'r01-living-depth'),
  courtyard: new Picture('r01-courtyard', { x: 0.81818, y: 0.54545, rise: 0.10388, nearest: 2.8459 }, 'r01-courtyard-depth'),
  kitchen: new Picture('r01-kitchen', { x: 0.9, y: 0.6, rise: -0.03259, nearest: 2.2197 }, 'r01-kitchen-depth'),
  bedroom: new Picture('r01-bedroom', { x: 0.9, y: 0.6, rise: -0.06196, nearest: 2.0218 }, 'r01-bedroom-depth'),
  bath: new Picture('r01-bath', { x: 0.94737, y: 0.63158, rise: -0.08098, nearest: 1.2872 }, 'r01-bath-depth'),
  deck: new Picture('r01-terrace', { x: 0.81818, y: 0.54545, rise: -0.02161, nearest: 2.4779 }, 'r01-terrace-depth'),
}
type Room = Exclude<keyof typeof pictures, 'street'>
type Inside = Room | 'night'

/**
 * How the camera drifts through each room, in metres, and which part a narrow screen shows at the start and end.
 * `enter` is the way in: through the window, through a wall to the right, up through the floor, or back down.
 */
const rooms: Record<Inside, { move: [number, number, number]; pan: [number, number]; enter: 'window' | 'wall' | 'floor' | 'down' }> = {
  living: { move: [-0.12, 0.04, -0.34], pan: [-0.55, 0.5], enter: 'window' },
  courtyard: { move: [0.14, 0.06, -0.4], pan: [-0.1, 0.3], enter: 'wall' },
  kitchen: { move: [0.05, 0, -0.26], pan: [-0.1, 0.4], enter: 'wall' },
  bedroom: { move: [0.13, 0, -0.34], pan: [-0.5, 0.65], enter: 'floor' },
  bath: { move: [-0.07, 0.03, -0.2], pan: [-0.35, 0.4], enter: 'wall' },
  deck: { move: [0.1, 0, -0.38], pan: [0.1, -0.2], enter: 'floor' },
  night: { move: [0, 0, 0], pan: [-0.6, 0.75], enter: 'down' },
}

/** Camera positions while the house goes up: scene, eye, target, half width, half height. */
const path: [number, T.Vector3, T.Vector3, number, number][] = [
  [0, v(-22.5, 6, 22), v(-6.4, 4.9, 0.6), 0.42, 0.35],
  [1, v(-17, 19, 21.5), v(-6.4, 2.6, 0.8), 0.42, 0.36],
  [1.6, v(-18, 16, 21), v(-6.4, 3.4, 0.8), 0.42, 0.36],
  [2.55, v(-24.5, 7.5, 18), v(-6.4, 5, 0.6), 0.42, 0.35],
  [3.35, v(-14.5, 4, 25), v(-6.3, 5.6, 0.8), 0.42, 0.32],
  [4.2, STREET.eye, STREET.target, 0.69231, 0.43269],
]

/** The first-floor glass, where the camera goes in. */
const WINDOW = [v(-11.4, 7.85, 4.4), v(-6.7, 4.4, 4.4)]
const TOP = 11.2

export async function film(stage: HTMLElement, canvas: HTMLCanvasElement, scenes: HTMLElement[]) {
  const loading = loadTextures()
  const renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.localClippingEnabled = true
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate = false
  renderer.toneMapping = T.ACESFilmicToneMapping
  renderer.autoClear = false

  const small = matchMedia('(max-width: 47.99rem)').matches || devicePixelRatio * innerWidth < 1100
  const world = new T.Scene()
  const camera = new T.PerspectiveCamera()
  const textures = await loading
  const first = house(textures, -1)
  const second = house(textures, 1)
  const ground = plot()
  world.add(ground.group, first.group, second.group)

  const sun = new T.DirectionalLight('#fff3df', 3)
  sun.castShadow = true
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048)
  sun.shadow.bias = -0.0006
  sun.shadow.normalBias = 0.05
  Object.assign(sun.shadow.camera, { left: -21, right: 21, top: 18, bottom: -16, near: 1, far: 90 })
  const sky = new T.HemisphereLight('#ffffff', '#b9ad98', 1.5)
  world.add(sun, sun.target, sky)
  const day = { color: new T.Color('#fff3df'), from: v(-13, 27, 24) }
  const evening = { color: new T.Color('#ffc58a'), from: v(-32, 13, 17) }

  const ink = new T.Color('#15181b')
  const pins = scenes.map((scene) => [...scene.querySelectorAll<HTMLElement>('[data-at]')].map((element) => ({ element, at: element.dataset.at!.split(',').map(Number) })))
  const level = stage.querySelector<HTMLElement>('.level')!

  const size = { wide: 1, tall: 1 }
  /** Where each section starts, how long it is, and how much of it holds still before the next one comes. */
  let marks: { name: string; top: number; length: number; hold: number; clear: [number, number] }[] = []
  const pointer = { x: 0, y: 0, nowX: 0, nowY: 0 }
  let seen = -1
  let drawn = 0
  let built = ''
  let ratio = Math.min(devicePixelRatio, small ? 2 : 1.75)
  let queued = false
  let last = 0
  let slow = 0

  function measure() {
    size.wide = canvas.clientWidth
    size.tall = canvas.clientHeight
    renderer.setPixelRatio(ratio)
    renderer.setSize(size.wide, size.tall, false)
    const screen = stage.clientHeight
    // On upright screens the words sit above and below the house, not beside it.
    const upright = size.tall < screen
    marks = scenes.map((scene, i) => {
      const words = scene.querySelector<HTMLElement>('.words')!
      const title = words.querySelector<HTMLElement>('h1')
      return {
        name: scene.dataset.scene!,
        top: scene.getBoundingClientRect().top + scrollY,
        length: scene.offsetHeight,
        hold: scene.offsetHeight - screen,
        // How much of the picture, from the top and the bottom, the words and the header take.
        clear: !upright ? [0, 0] : title ? [title.offsetTop + title.offsetHeight * 0.88, 14] : [64, Math.max(0, size.tall - words.offsetTop)],
      }
    })
    ask()
  }

  /** Turn a scroll position into a scene, how far through it is, and how far into the change to the next. */
  function locate(y: number) {
    let index = marks.length - 1
    while (index > 0 && y < marks[index].top) index--
    const mark = marks[index]
    const into = Math.max(0, y - mark.top)
    return { index, time: index + clamp(into / mark.length), turn: clamp((into - mark.hold) / (mark.length - mark.hold)) }
  }

  /** An upright screen is too narrow for both houses, so look at the new one first, then back to the one we go into. */
  const streetFocus = (time: number) => mix(0.62, -0.55, ease(4.16, 4.52, time))

  function modelView(time: number): View {
    let i = 0
    while (i < path.length - 2 && time > path[i + 1][0]) i++
    const [start, eye, target, x, y] = path[i]
    const [end, eye2, target2, x2, y2] = path[i + 1]
    const n = ease(start, end, time)
    const near = ease(path[path.length - 2][0], path[path.length - 1][0], time)
    // Leave room for the words beside the house on wide screens.
    const aside = size.wide > size.tall ? 0.17 * (1 - near) : 0
    const here = Math.floor(time)
    const change = ease(0.45, 1, time - here)
    const [above, below] = [0, 1].map((side) => (mix(marks[here].clear[side], marks[here + 1].clear[side], change) / size.tall) * (1 - near))
    return {
      eye: eye.clone().lerp(eye2, n),
      target: target.clone().lerp(target2, n),
      x: mix(x, x2, n),
      y: mix(y, y2, n) / (1 - above - below),
      rise: mix(0, pictures.street.lens.rise, near),
      cover: near,
      focus: streetFocus(time),
      shift: [aside, (below - above) / 2],
    }
  }

  const drift = (amount: number) => v(pointer.nowX * amount, pointer.nowY * amount * 0.5, 0)

  function streetView(near: number, pan: number): View {
    const { x, y, rise } = pictures.street.lens
    return { ...STREET, eye: STREET.eye.clone().add(drift(0.35)), x: x * (1 - near), y: y * (1 - near), rise, cover: 1, focus: pan, shift: [0, 0] }
  }

  function roomView(name: Inside, n: number): View {
    const { move, pan } = rooms[name]
    const focus = mix(pan[0], pan[1], n)
    if (name === 'night') return streetView(0, focus)
    const { lens } = pictures[name]
    const eye = v(...move).multiplyScalar(n).add(drift(0.04))
    return { eye, target: eye.clone().add(v(0, 0, -1)), x: lens.x / 1.05, y: lens.y / 1.05, rise: lens.rise, cover: 1, focus, shift: [0, 0] }
  }

  /** Draw a picture, or plain ink while it is still on its way. */
  function show(picture: Picture, view: View) {
    aim(camera, view, size.wide / size.tall)
    renderer.setClearColor(ink, 1)
    renderer.clear()
    if (picture.ready) renderer.render(picture.scene, camera)
  }

  /** Draw inside part of the screen, with the cut edge of the wall around it. Edges run from 0 to 1, from the bottom left. */
  function inside(left: number, bottom: number, right: number, top: number, wall: number, draw: () => void) {
    const cut = (grow: number) => {
      const x = Math.max(0, left * size.wide - grow)
      const y = Math.max(0, bottom * size.tall - grow)
      renderer.setScissor(x, y, Math.max(0, Math.min(size.wide, right * size.wide + grow) - x), Math.max(0, Math.min(size.tall, top * size.tall + grow) - y))
    }
    renderer.setScissorTest(true)
    cut(wall)
    renderer.setClearColor(ink, 1)
    renderer.clear()
    if (left < 1 && bottom < 1 && top > 0) {
      cut(0)
      draw()
    }
    renderer.setScissorTest(false)
  }

  function buildTo(time: number) {
    const frame = mix(-0.3, TOP, ease(1.25, 2.6, time))
    const skin = mix(-0.3, TOP, ease(2.75, 3.6, time))
    const green = mix(0, 14, ease(3.45, 3.8, time))
    const twin = ease(3.62, 4.22, time)
    const state = [frame, skin, green, twin, ease(2.1, 2.6, time)].map((n) => n.toFixed(3)).join()
    if (state !== built) {
      built = state
      first.rise(frame, skin, green)
      ground.strings(ease(2.1, 2.6, time))
      second.group.visible = twin > 0
      second.sketch(clamp(twin * 3))
      second.rise(mix(-0.3, TOP, clamp(twin * 1.6 - 0.35)), mix(-0.3, TOP, clamp(twin * 1.6 - 0.6)), twin > 0.85 ? 14 : 0)
      renderer.shadowMap.needsUpdate = true
    }
    const late = ease(3.55, 4.25, time)
    sun.position.copy(day.from).lerp(evening.from, late).add(sun.target.position)
    sun.color.copy(day.color).lerp(evening.color, late)
    sun.intensity = mix(2.7, 3.4, late)
    sky.intensity = mix(1.7, 0.95, late)
    if (late > 0 && late < 1) renderer.shadowMap.needsUpdate = true
    return frame < TOP - 0.2 ? frame : skin
  }

  const spot = v(0, 0, 0)
  const project = (point: T.Vector3) => {
    spot.copy(point).project(camera)
    return [((spot.x + 1) / 2) * size.wide, ((1 - spot.y) / 2) * size.tall]
  }
  function pinned(index: number, picture?: Picture) {
    for (const { element, at } of pins[index]) {
      if (picture) picture.find(at[0], at[1], spot)
      else spot.fromArray(at)
      const [x, y] = project(spot.clone())
      element.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
      // Drop a label rather than cut it off at the edge or put it under the header.
      element.style.visibility = x > 4 && x < size.wide - element.offsetWidth && y > 116 && y < size.tall - marks[index].clear[1] - 8 ? 'visible' : 'hidden'
    }
  }

  function draw(y: number) {
    const { index, time, turn } = locate(y)
    const name = marks[index].name
    const next = marks[index + 1]?.name as Inside | undefined
    const aspect = size.wide / size.tall
    const room = (at: number) => {
      // From the first glimpse of the room until it has gone.
      const { top, length } = marks[at]
      return clamp((y - top + stage.clientHeight) / (length + stage.clientHeight))
    }
    level.hidden = true

    if (name in rooms) {
      const here = name as Inside
      const view = roomView(here, room(index))
      const picture = pictures[here === 'night' ? 'street' : here]
      // The lamps come on while you stand in the street.
      if (here === 'night') pictures.street.at(1 + ease(index + 0.02, index + 0.4, time))
      if (next && turn > 0) {
        // Walk through the wall, or go up or down through the floor, into the next scene.
        const coming = roomView(next, room(index + 1))
        const { enter } = rooms[next]
        const wall = enter === 'wall' ? Math.max(size.wide * 0.05, 26) : size.tall * 0.09
        const edge = mix(1 + wall / (enter === 'wall' ? size.wide : size.tall), 0, turn)
        const slide = (n: number): [number, number] => (enter === 'wall' ? [n * 0.45, 0] : [0, enter === 'floor' ? n * 0.45 : -n * 0.45])
        view.shift = slide(-turn)
        coming.shift = slide(edge)
        show(picture, view)
        pinned(index, picture)
        if (next === 'night') pictures.street.at(1)
        const arrive = () => show(pictures[next === 'night' ? 'street' : next], coming)
        if (enter === 'wall') inside(edge, -1, 2, 2, wall, arrive)
        else if (enter === 'floor') inside(-1, edge, 2, 2, wall, arrive)
        else inside(-1, -1, 2, 1 - edge, wall, arrive)
      } else {
        show(picture, view)
        pinned(index, picture)
      }
    } else {
      const solid = pictures.street.ready ? ease(4.2, 4.42, time) : 0
      if (solid < 1) {
        const height = buildTo(time)
        aim(camera, modelView(time), aspect)
        // See-through, so the colour of the page and the big title show behind the house.
        renderer.setClearColor(ink, 0)
        renderer.clear()
        renderer.render(world, camera)
        pinned(index)
        if (height > 0.05 && height < 8.4 && time < 3.6) {
          const [x, top] = project(v(-12.1, height, 6.6))
          level.hidden = false
          level.style.translate = `${x.toFixed(1)}px ${top.toFixed(1)}px`
          level.lastElementChild!.textContent = `+${height.toFixed(1)} m`
        }
      }
      if (solid > 0) {
        const near = ease(0, 1, turn)
        pictures.street.at(0, solid)
        const view = streetView(near * 0.45, mix(streetFocus(time), -0.35, near))
        // Keep the window still on the screen while the lens closes in on it.
        const middle = WINDOW[0].clone().add(WINDOW[1]).multiplyScalar(0.5)
        if (near > 0) {
          aim(camera, streetView(0, -0.55), aspect)
          const start = middle.clone().project(camera)
          aim(camera, view, aspect)
          const moved = middle.clone().project(camera)
          view.shift = [mix(start.x, 0, near) / 2 - moved.x / 2, mix(start.y, 0, near) / 2 - moved.y / 2]
        }
        aim(camera, view, aspect)
        renderer.clearDepth()
        renderer.render(pictures.street.scene, camera)
        if (turn > 0.02 && next) {
          // In through the first-floor glass.
          const a = WINDOW[0].clone().project(camera)
          const b = WINDOW[1].clone().project(camera)
          const open = ease(0.25, 1, turn)
          const grow = (edge: number, to: number) => mix((edge + 1) / 2, to, open)
          const show1 = ease(0.02, 0.2, turn)
          const [middleX, middleY] = [(a.x + b.x) / 2, (a.y + b.y) / 2]
          const from = (edge: number, centre: number) => centre + (edge - centre) * show1
          inside(grow(from(a.x, middleX), 0), grow(from(b.y, middleY), 0), grow(from(b.x, middleX), 1), grow(from(a.y, middleY), 1), 7, () => show(pictures[next as Room], roomView(next, room(index + 1))))
        }
      }
    }
  }

  /** Fetch what comes next, a couple of scenes ahead. */
  function fetchAhead(index: number) {
    const width = small ? 1200 : 1440
    pictures.street.load(renderer, small ? 1200 : 1920, small ? 2 : 1, ask)
    for (const { name } of marks.slice(Math.max(4, index - 1), Math.max(index, 3) + 4)) if (name in pictures) pictures[name as Room].load(renderer, width, small ? 2 : 1, ask)
  }

  function frame(now: number) {
    queued = false
    const gap = last ? Math.min(100, now - last) : 16
    last = now
    const goal = scrollY
    // The first frame lands where the page is. After that, follow the scroll with a little weight.
    seen = seen < 0 || Math.abs(goal - seen) > size.tall * 6 ? goal : mix(seen, goal, 1 - Math.exp(-gap / 110))
    if (Math.abs(goal - seen) < 0.3) seen = goal
    pointer.nowX = mix(pointer.nowX, pointer.x, 0.07)
    pointer.nowY = mix(pointer.nowY, pointer.y, 0.07)
    drawn = Math.min(1, drawn + gap / 2200)
    first.sketch(ease(0, 1, drawn))
    draw(seen)
    fetchAhead(locate(seen).index)

    // On slower machines, draw fewer pixels rather than fewer frames.
    slow = gap > 34 ? slow + 1 : Math.max(0, slow - 0.25)
    if (slow > 14 && ratio > 0.8) {
      ratio = Math.max(0.8, ratio * 0.8)
      slow = 0
      measure()
    }
    const moving = seen !== goal || drawn < 1 || Math.abs(pointer.nowX - pointer.x) + Math.abs(pointer.nowY - pointer.y) > 0.01
    if (moving) ask()
    else last = 0
  }
  function ask() {
    if (queued) return
    queued = true
    requestAnimationFrame(frame)
  }

  addEventListener('scroll', ask, { passive: true })
  if (matchMedia('(hover: hover) and (pointer: fine)').matches)
    addEventListener('pointermove', (event) => {
      pointer.x = (event.clientX / innerWidth) * 2 - 1
      pointer.y = 1 - (event.clientY / innerHeight) * 2
      ask()
    }, { passive: true })
  // Draw everything once while the screen is still hidden, so nothing has to be prepared mid-scroll.
  buildTo(4.3)
  aim(camera, { ...STREET, x: 0.7, y: 0.45, rise: 0.2, cover: 0, focus: 0, shift: [0, 0] }, 1.6)
  await renderer.compileAsync(world, camera)
  renderer.render(world, camera)
  new ResizeObserver(measure).observe(canvas)
  document.fonts.ready.then(measure)
  measure()
}
