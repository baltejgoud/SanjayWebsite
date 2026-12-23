import { homes } from '../content/homes'
import { services } from '../content/services'
import { nav, site } from '../content/site'
import { to } from '../lib/url'

/** The footer borrows its form from Indian station signs: yellow enamel, black letters, three scripts. */
export function Footer() {
  return (
    <footer className="footer">
      <div className="board" aria-hidden="true">
        <span lang="te">సంజయ్ ఎస్టేట్స్</span>
        <span lang="hi">संजय एस्टेट्स</span>
        <span className="board-latin">Sanjay Estates</span>
      </div>
      <div className="footer-grid">
        <div>
          <h2>Visit or call</h2>
          <address>
            {site.office}
            <br />
            {site.hours}
          </address>
          <ContactDetails />
        </div>
        <nav aria-label="Services">
          <h2>Services</h2>
          {services.map((service) => (
            <a key={service.slug} href={to(`/services/${service.slug}/`)}>
              {service.name}
            </a>
          ))}
        </nav>
        <nav aria-label="Homes">
          <h2>Homes</h2>
          {homes.map((home) => (
            <a key={home.slug} href={to(`/homes/${home.slug}/`)}>
              {home.name}
            </a>
          ))}
        </nav>
        <nav aria-label="Site">
          <h2>Sanjay Estates</h2>
          {nav.map((item) => (
            <a key={item.path} href={to(item.path)}>
              {item.label}
            </a>
          ))}
        </nav>
      </div>
      <div className="footer-end">
        <p>{site.rera ? `RERA agent registration ${site.rera}` : 'RERA agent registration number to be added'}</p>
        <p>
          Pictures are computer-generated views. Areas, distances and prices are indicative.
          {site.showSamples && ' Listings and quotes marked “Sample” show how the site works and are not real offers.'}
        </p>
        <a href="#top">Back to top</a>
      </div>
    </footer>
  )
}

export function ContactDetails() {
  return (
    <ul className="contact-details">
      {[
        { ...site.phone, href: `tel:${site.phone.link}` },
        { ...site.email, href: `mailto:${site.email.link}` },
      ].map((way) => (
        <li key={way.label}>
          {way.placeholder ? (
            <>
              {way.label} <span className="tag">Placeholder</span>
            </>
          ) : (
            <a href={way.href}>{way.label}</a>
          )}
        </li>
      ))}
    </ul>
  )
}
