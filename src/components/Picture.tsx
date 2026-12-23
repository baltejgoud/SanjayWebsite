import type { CSSProperties } from 'react'
import { images, type ImageName } from '../content/images'
import { to } from '../lib/url'

type Props = {
  name: ImageName
  /** Pass an empty string for decoration. */
  alt: string
  sizes?: string
  /** Load at once, for the main image on a page. */
  eager?: boolean
  className?: string
  style?: CSSProperties
  onLoad?: () => void
}

export const imageSet = (name: ImageName, type: 'avif' | 'webp') =>
  images[name].widths.map((width) => `${to(`/images/${name}-${width}.${type}`)} ${width}w`).join(', ')
export const imageUrl = (name: ImageName, type: 'avif' | 'webp' = 'webp') =>
  to(`/images/${name}-${images[name].widths.at(-1)}.${type}`)

export function Picture({ name, alt, sizes = '100vw', eager, className, style, onLoad }: Props) {
  const { w, h, color } = images[name]
  return (
    <picture className={className} style={style}>
      <source type="image/avif" srcSet={imageSet(name, 'avif')} sizes={sizes} />
      <img
        src={imageUrl(name)}
        srcSet={imageSet(name, 'webp')}
        sizes={sizes}
        width={w}
        height={h}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding={eager ? 'sync' : 'async'}
        fetchPriority={eager ? 'high' : undefined}
        style={{ backgroundColor: color }}
        onLoad={onLoad}
        // An image restored from cache can finish before React attaches onLoad.
        ref={onLoad ? (img) => void (img?.complete && img.naturalWidth && onLoad()) : undefined}
      />
    </picture>
  )
}
