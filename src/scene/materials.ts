import * as T from 'three'

export function rng(seed: number) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}
export function canvas(size: number) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  return c.getContext('2d')!
}
export function texture(ctx: CanvasRenderingContext2D) {
  const t = new T.CanvasTexture(ctx.canvas)
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 4
  t.colorSpace = T.SRGBColorSpace
  return t
}
export type Surface = 'stone' | 'concrete' | 'wood' | 'metal' | 'glass' | 'marble' | 'road'
export function finish(type: Surface, size = 512) {
  const c = canvas(size),
    random = rng(88)
  const base = {
    stone: '#e8dbc6',
    concrete: '#aaa298',
    wood: '#a86738',
    metal: '#60452d',
    marble: '#eeeae3',
    glass: '#617577',
    road: '#787670',
  }[type]
  c.fillStyle = base
  c.fillRect(0, 0, size, size)
  const wood = type === 'wood',
    stone = type === 'stone'
  for (const n of [4, 12, 36, 128, 256, 512]) {
    const noise = canvas(n),
      pixels = noise.createImageData(n, n)
    for (let i = 0; i < pixels.data.length; i += 4) {
      const v = random() * 255
      pixels.data.set([v, v, v, 255], i)
    }
    noise.putImageData(pixels, 0, 0)
    c.globalCompositeOperation = 'overlay'
    c.globalAlpha =
      (wood ? 0.27 : stone ? 0.16 : type === 'road' ? 0.074 : 0.13) * (n === 512 ? 1.75 : 1)
    c.drawImage(noise.canvas, 0, 0, wood ? size * 9 : size, stone ? size * 3 : size)
  }
  c.globalAlpha = 1
  c.globalCompositeOperation = 'source-over'
  c.scale(size / 512, size / 512)
  if (type === 'glass') {
    const g = c.createLinearGradient(0, 0, 300, 490)
    ;['#bac3be', '#4a5958', '#adb5ab', '#29312f', '#595951'].forEach((s, i) => g.addColorStop(i / 4, s))
    c.fillStyle = g
    c.fillRect(0, 0, 512, 512)
    for (let i = 0; i < 8; i++) {
      c.fillStyle = '#dde2d9aa'
      c.fillRect(40 * i, 0, 2, 512)
    }
  } else if (type === 'marble') {
    for (let j = 0; j < 23; j++) {
      let y = random() * 1024 - 256
      for (let x = 0; x < 512; x += 0.5) {
        y += random() * 3 - 1.15
        c.fillStyle = 'rgba(70,61,48,' + random() * 0.22 + ')'
        c.fillRect(x, y, random() * 2, random() * 3)
        c.fillStyle = '#635c5111'
        c.fillRect(x, y - random() * 14, random() * 4, random() * 15)
      }
    }
  } else {
    const lines = wood || type === 'metal' || type === 'concrete'
    for (let i = 0; i < (lines ? 3200 : 11000); i++) {
      c.fillStyle =
        random() > 0.4 ? 'rgba(46,26,6,' + random() * (wood ? 0.25 : 0.17) + ')' : '#fff3d914'
      c.fillRect(
        random() * 512,
        random() * 512,
        random() * (lines ? 160 : stone ? 4 : 1.6),
        random() * 1.7,
      )
    }
    if (type === 'concrete' || wood || stone) {
      for (let i = 0; i < 512; i += wood ? 64 : stone ? 256 : 128) {
        c.fillStyle = '#24180c42'
        c.fillRect(0, i, 512, 1.6)
        c.fillStyle = '#fff8ea55'
        c.fillRect(0, i + 1.6, 512, 1)
        if (stone) {
          c.fillStyle = '#36281a48'
          c.fillRect(i, 0, 1, 512)
        }
        if (type === 'concrete')
          for (let x = 64; x < 512; x += 192) {
            c.beginPath()
            c.arc(x, i + 32, 3, 0, Math.PI * 2)
            c.fillStyle = '#2a221866'
            c.fill()
          }
      }
    }
  }
  return c
}
function pane() {
  const c = canvas(512),
    r = rng(95)
  const g = c.createLinearGradient(0, 0, 0, 512)
  ;['#111414', '#3c413f', '#736c57', '#272820'].forEach((s, i) => g.addColorStop(i / 3, s))
  c.fillStyle = g
  c.fillRect(0, 0, 512, 512)
  for (let x = 0; x < 512; x++) {
    const v = Math.sin(x / 4) * 0.05 + Math.sin(x / 1.66) * 0.03
    c.fillStyle = 'rgba(249,222,185,' + ((x < 98 || x > 462 ? 0.28 : 0.05) + v + r() * 0.04) + ')'
    c.fillRect(x, 0, 1, 512)
  }
  for (let j = 0; j < 130; j++) {
    const x = r() * 512,
      y = 200 + r() * 330 + 85 * Math.sin(x / 94)
    for (let i = 0; i < 65; i++) {
      c.fillStyle = r() > 0.3 ? '#0c141435' : '#b8ae8218'
      c.fillRect(x + r() * 50, y + r() * 54, r() * 10, r() * 8)
    }
  }
  return texture(c)
}
export function palette() {
  const solid = (color: string, opts: T.MeshStandardMaterialParameters = {}) =>
    new T.MeshStandardMaterial({ color, roughness: 0.82, ...opts })
  const surface = (type: Surface, scale: number, roughness = 0.85) => {
    const map = texture(finish(type))
    map.repeat.setScalar(1 / scale)
    return solid('#ffffff', { map, roughness, bumpMap: map, bumpScale: 0.026 })
  }
  const glass = solid('#bfcaca', { map: pane(), roughness: 0.24, metalness: 0.19 })
  glass.emissiveMap = glass.map
  return {
    stone: surface('stone', 3.8),
    concrete: surface('concrete', 3),
    wood: surface('wood', 2.6, 0.5),
    metal: surface('metal', 1.8, 0.42),
    road: surface('road', 5),
    glass,
    rail: solid('#65766f', {
      transparent: true,
      opacity: 0.32,
      roughness: 0.08,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    basalt: solid('#302d26'),
    frame: solid('#201e19', { metalness: 0.32 }),
    ivory: solid('#e8deca'),
    darkWood: solid('#4b3324'),
    light: solid('#fff0c3', { emissive: '#ffb35b', emissiveIntensity: 1.5 }),
    grass: solid('#535633'),
    survey: new T.MeshBasicMaterial({ color: '#ffb46a', toneMapped: false }),
  }
}
export type Palette = ReturnType<typeof palette>
