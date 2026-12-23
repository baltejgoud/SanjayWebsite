import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { services } from '../content/services'
import { to } from '../lib/url'
import { Picture } from './Picture'

/** Six services as large rows. The photograph beside them follows the row in use. */
export function ServiceList({ heading: Heading = 'h3' }: { heading?: 'h2' | 'h3' }) {
  const [active, setActive] = useState(0)
  return (
    <div className="services">
      <ul>
        {services.map((service, index) => (
          <li key={service.slug} data-on={active === index || undefined}>
            <a href={to(`/services/${service.slug}/`)} onPointerEnter={() => setActive(index)} onFocus={() => setActive(index)}>
              <Heading>{service.name}</Heading>
              <p>{service.line}</p>
              <ArrowRight aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <div className="services-photo" aria-hidden="true">
        {services.map((service, index) => (
          <Picture key={service.slug} name={service.image} alt="" sizes="(width >= 60rem) 36vw, 1px" style={{ opacity: index === active ? 1 : 0 }} />
        ))}
      </div>
    </div>
  )
}
