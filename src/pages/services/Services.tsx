import { ContactSection } from '../../components/ContactSection'
import { ServiceList } from '../../components/ServiceList'
import { site } from '../../content/site'

export default function Services() {
  return (
    <>
      <section className="wrap page-top" aria-labelledby="page-title">
        <h1 id="page-title">Six ways we can help</h1>
        <p className="lead">
          {site.name} works on homes in {site.area}: finding them, selling them, letting them and looking after them. Each page sets out what
          you get, how it goes and what it is likely to cost.
        </p>
      </section>
      <section className="wrap services-page" aria-label="Services">
        <ServiceList heading="h2" />
      </section>
      <ContactSection title="Not sure which one you need?" topic="other" />
    </>
  )
}
