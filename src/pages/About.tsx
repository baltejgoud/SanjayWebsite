import { ContactSection } from '../components/ContactSection'
import { Picture } from '../components/Picture'
import { Process } from '../components/Process'
import { Testimonials } from '../components/Testimonials'
import { homes } from '../content/homes'
import { promises, site } from '../content/site'
import { to } from '../lib/url'

const areas = homes.filter((home, index) => homes.findIndex((other) => other.area === home.area) === index)

export default function About() {
  return (
    <>
      <section className="wrap page-top" aria-labelledby="page-title">
        <h1 id="page-title">A house at eleven in the morning tells you half of it</h1>
        <p className="lead">
          The other half is the road at nine at night: who parks where, which lights work, how the lane sounds. {site.agent} built{' '}
          {site.name} around showing people both.
        </p>
      </section>
      <Picture className="page-photo" name="street-dusk" alt="The two houses in Bolarum at dusk, with the lights coming on" sizes="100vw" eager />

      <section className="section" aria-labelledby="way-title">
        <div className="wrap service-includes">
          <h2 id="way-title">How we work</h2>
          <div>
            <p className="lead">
              We are a small agency near Bolarum Railway Gate. We keep to one part of the city because knowing a street takes time, and we keep
              the list of homes short because each one gets proper attention.
            </p>
            <ul className="promises">
              {promises.map((promise) => (
                <li key={promise.title}>
                  <h3>{promise.title}</h3>
                  <p>{promise.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section section-granite" aria-labelledby="areas-title">
        <div className="wrap service-includes">
          <h2 id="areas-title">Where we work</h2>
          <ul className="areas">
            {areas.map((home) => (
              <li key={home.area} className="rise">
                <h3>{home.area}</h3>
                <p>{home.neighbourhood}</p>
                <a className="link" href={to(`/homes/?area=${home.area}`)}>
                  Homes in {home.area}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="process-title">
        <div className="wrap section-head">
          <h2 id="process-title">What happens after you call</h2>
        </div>
        <Process />
      </section>
      <Testimonials />
      <ContactSection title={`Talk to ${site.agent}`} topic="other" />
    </>
  )
}
