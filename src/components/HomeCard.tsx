import { useEffect, useRef, useState, type PointerEvent } from 'react'
import type { Home } from '../content/homes'
import { number, rupees, shortRupees } from '../lib/format'
import { to } from '../lib/url'
import { DayNight, DayNightButton } from './DayNight'

export function Price({ home }: { home: Home }) {
  return (
    <p className="price">
      {home.listing === 'rent' ? (
        <>
          {rupees(home.price)} <small>a month</small>
        </>
      ) : (
        <>
          {!home.priceConfirmed && <small>Guide </small>}
          {shortRupees(home.price)}
        </>
      )}
    </p>
  )
}

type Props = { home: Home; sizes: string; night?: boolean; eager?: boolean; heading?: 'h2' | 'h3' }

/** `night` sets the starting light. The pointer or the button then changes this card alone. */
export function HomeCard({ home, sizes, night: startNight = false, eager, heading: Heading = 'h3' }: Props) {
  const [night, setNight] = useState(startNight)
  const [cut, setCut] = useState<number>()
  const photo = useRef<HTMLDivElement>(null)
  useEffect(() => setNight(startNight), [startNight])

  // Mouse only: on touch screens the same movement scrolls the page.
  function wipe(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== 'mouse' || !home.photos[0].night) return
    const box = photo.current!.getBoundingClientRect()
    const overPhoto = event.clientY < box.bottom && !(event.target as HTMLElement).closest('button')
    setCut(overPhoto ? Math.round(((event.clientX - box.left) / box.width) * 100) : undefined)
  }

  return (
    <article className="home-card" onPointerMove={wipe} onPointerLeave={() => setCut(undefined)}>
      <DayNight ref={photo} home={home} night={night} cut={cut} sizes={sizes} eager={eager} />
      <div className="home-card-text">
        <div className="home-card-title">
          <Heading>
            <a href={to(`/homes/${home.slug}/`)}>{home.name}</a>
          </Heading>
          <Price home={home} />
        </div>
        <p className="home-card-facts">
          <span>{home.area}</span>
          <span>{home.beds} bedrooms</span>
          <span>{home.baths} bathrooms</span>
          <span>{number(home.builtUp)} sq ft</span>
          {home.sample && <span className="tag">Sample listing</span>}
        </p>
      </div>
      <DayNightButton home={home} night={night} onChange={setNight} />
    </article>
  )
}
