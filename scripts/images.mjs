/**
 * Turns the pictures from tools/renders into the sizes the page uses. Needs ffmpeg.
 *
 *   node scripts/images.mjs <folder of PNGs>
 */
import { execFileSync } from 'node:child_process'
import { readdirSync } from 'node:fs'

const source = process.argv[2]
if (!source) throw new Error('Usage: node scripts/images.mjs <folder of PNGs>')
const convert = (file, target, ...options) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', `${source}/${file}`, ...options, `public/images/${target}`])

for (const file of readdirSync(source).filter((file) => file.endsWith('.png'))) {
  const name = file.slice(0, -4)
  if (name.endsWith('-depth')) {
    // Every number counts in these, so no compression loss.
    convert(file, `${name.replace('street-golden', 'street')}.webp`, '-vf', 'format=bgra', '-c:v', 'libwebp', '-lossless', '1')
    continue
  }
  for (const width of name.startsWith('street') ? [800, 1200, 1920] : [800, 1200, 1440]) {
    const scale = ['-vf', `scale=${width}:-2:flags=lanczos`]
    convert(file, `${name}-${width}.webp`, ...scale, '-c:v', 'libwebp', '-quality', '76')
    // Ten-bit colour keeps the evening skies free of banding.
    convert(file, `${name}-${width}.avif`, ...scale, '-c:v', 'libaom-av1', '-still-picture', '1', '-crf', '29', '-cpu-used', '6', '-pix_fmt', 'yuv420p10le')
  }
}
