import { useEffect, useState } from 'react'
import { Price } from '../../components/HomeCard'
import { BookLink } from '../../components/Viewing'
import type { Home } from '../../content/homes'

/** Follows the page: section links on wide screens, price and booking on phones. */
export function PropertyBar({ home, costs }: { home: Home; costs: string }) {
  const links = [
    { id: 'about', label: 'About' },
    { id: 'plan', label: 'Floor plan' },
    { id: 'tour', label: 'Tour' },
    { id: 'costs', label: costs },
    { id: 'area', label: 'Area' },
  ]
  const [current, setCurrent] = useState<string>()
  const [shown, setShown] = useState(false)

  useEffect(() => {
    const sections = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setCurrent(entry.target.id)),
      { rootMargin: '-35% 0px -60%' },
    )
    links.forEach(({ id }) => sections.observe(document.getElementById(id)!))
    // Appears once the gallery has gone by, so it never covers the photographs.
    const top = new IntersectionObserver(([entry]) => setShown(!entry.isIntersecting && entry.boundingClientRect.top < 0))
    top.observe(document.querySelector('.gallery')!)
    return () => {
      sections.disconnect()
      top.disconnect()
    }
  }, [])

  return (
    <div className="property-bar" data-shown={shown || undefined} inert={!shown}>
      <p className="property-bar-name">{home.name}</p>
      <nav aria-label="On this page">
        {links.map(({ id, label }) => (
          <a key={id} href={`#${id}`} aria-current={current === id || undefined}>
            {label}
          </a>
        ))}
      </nav>
      <Price home={home} />
      <BookLink home={home.slug} className="button button-small">
        Book a viewing
      </BookLink>
    </div>
  )
}
