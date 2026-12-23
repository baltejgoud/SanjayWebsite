import * as Dialog from '@radix-ui/react-dialog'
import { ArrowLeft, ArrowRight, Expand, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { DayNight, DayNightButton } from '../../components/DayNight'
import { Picture } from '../../components/Picture'
import type { Home } from '../../content/homes'
import { useReturnFocus } from '../../lib/hooks'

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** A strip of photographs that snaps as it scrolls. Any of them opens the full-screen viewer. */
export function Gallery({ home }: { home: Home }) {
  const strip = useRef<HTMLUListElement>(null)
  const [night, setNight] = useState(false)
  const [open, setOpen] = useState<number>()
  const [at, setAt] = useState(0)
  const focus = useReturnFocus()
  // In the viewer, a photo taken after dark follows its daylight version.
  const frames = home.photos.flatMap((photo) => [
    { image: photo.image, caption: photo.caption },
    ...(photo.night ? [{ image: photo.night, caption: `${photo.caption}, after dark` }] : []),
  ])
  const last = home.photos.length - 1

  function view(index: number) {
    focus.remember()
    setOpen(index)
  }
  function track() {
    const list = strip.current!
    const slides = [...list.children] as HTMLElement[]
    if (list.scrollLeft + list.clientWidth >= list.scrollWidth - 4) return setAt(last)
    const near = slides.map((slide) => Math.abs(slide.offsetLeft - slides[0].offsetLeft - list.scrollLeft))
    setAt(near.indexOf(Math.min(...near)))
  }
  function move(step: number) {
    const slides = strip.current!.children as HTMLCollectionOf<HTMLElement>
    const next = Math.min(last, Math.max(0, at + step))
    strip.current!.scrollTo({ left: slides[next].offsetLeft - slides[0].offsetLeft, behavior: calm() ? 'auto' : 'smooth' })
  }

  return (
    <section className="gallery" aria-label={`Photographs of ${home.name}`}>
      <ul ref={strip} onScroll={track}>
        {home.photos.map((photo, index) => (
          <li key={photo.image}>
            <button
              className="gallery-photo"
              aria-label={`Open photo: ${photo.caption}`}
              onClick={() => view(frames.findIndex((frame) => frame.image === (index === 0 && night ? photo.night : photo.image)))}
            >
              {index === 0 ? (
                <DayNight home={home} night={night} sizes="(width >= 48rem) 108svh, 90vw" eager />
              ) : (
                <Picture name={photo.image} alt="" sizes="(width >= 48rem) 108svh, 90vw" />
              )}
            </button>
            {index === 0 && <DayNightButton home={home} night={night} onChange={setNight} />}
            <p>{photo.caption}</p>
          </li>
        ))}
      </ul>
      <div className="wrap gallery-tools">
        <button className="link" onClick={() => view(0)}>
          <Expand aria-hidden="true" /> See all {frames.length} photos
        </button>
        <p aria-hidden="true">
          {at + 1} / {home.photos.length}
        </p>
        <button className="round" aria-label="Previous photo" disabled={at === 0} onClick={() => move(-1)}>
          <ArrowLeft />
        </button>
        <button className="round" aria-label="Next photo" disabled={at === last} onClick={() => move(1)}>
          <ArrowRight />
        </button>
      </div>
      <Dialog.Root open={open !== undefined} onOpenChange={(now) => !now && setOpen(undefined)}>
        <Dialog.Portal>
          <Dialog.Overlay className="veil" />
          <Dialog.Content className="viewer" aria-describedby={undefined} onCloseAutoFocus={focus.restore}>
            <Dialog.Title className="sr-only">Photographs of {home.name}</Dialog.Title>
            <Viewer frames={frames} start={open ?? 0} />
            <Dialog.Close className="round viewer-close" aria-label="Close photos">
              <X />
            </Dialog.Close>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </section>
  )
}

function Viewer({ frames, start }: { frames: { image: Home['photos'][0]['image']; caption: string }[]; start: number }) {
  const strip = useRef<HTMLUListElement>(null)
  const thumbs = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(start)

  function show(index: number, jump = false) {
    const next = (index + frames.length) % frames.length
    const list = strip.current!
    const far = Math.abs(next - at) > 1
    list.scrollTo({ left: next * list.clientWidth, behavior: jump || far || calm() ? 'instant' : 'smooth' })
  }
  useEffect(() => show(start, true), [])
  useEffect(() => {
    thumbs.current?.children[at]?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm() ? 'auto' : 'smooth' })
  }, [at])

  return (
    <div
      className="viewer-body"
      onKeyDown={(event) => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
        event.preventDefault()
        show(at + (event.key === 'ArrowRight' ? 1 : -1))
      }}
    >
      <ul ref={strip} onScroll={(event) => setAt(Math.round(event.currentTarget.scrollLeft / event.currentTarget.clientWidth))}>
        {frames.map((frame, index) => (
          <li key={frame.image} inert={index !== at}>
            <Picture name={frame.image} alt={frame.caption} sizes="100vw" />
          </li>
        ))}
      </ul>
      <div className="viewer-bar">
        <p aria-live="polite">
          <strong>
            {at + 1} of {frames.length}
          </strong>{' '}
          {frames[at].caption}
        </p>
        <button className="round" aria-label="Previous photo" onClick={() => show(at - 1)}>
          <ArrowLeft />
        </button>
        <button className="round" aria-label="Next photo" onClick={() => show(at + 1)}>
          <ArrowRight />
        </button>
      </div>
      <div className="viewer-thumbs" ref={thumbs}>
        {frames.map((frame, index) => (
          <button key={frame.image} aria-label={`Photo ${index + 1}: ${frame.caption}`} aria-current={index === at || undefined} onClick={() => show(index)}>
            <Picture name={frame.image} alt="" sizes="96px" />
          </button>
        ))}
      </div>
    </div>
  )
}
