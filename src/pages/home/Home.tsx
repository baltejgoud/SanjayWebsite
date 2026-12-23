import { ContactSection } from '../../components/ContactSection'
import { HomeCard } from '../../components/HomeCard'
import { Picture } from '../../components/Picture'
import { Process } from '../../components/Process'
import { ServiceList } from '../../components/ServiceList'
import { Testimonials } from '../../components/Testimonials'
import { homes } from '../../content/homes'
import { promises, site } from '../../content/site'
import { to } from '../../lib/url'
import { Finder } from './Finder'
import { Hero } from './Hero'

export default function Home() {
  const [one, two, ...others] = homes
  return (
    <>
      <Hero />
      <Finder />

      <section className="section" aria-labelledby="homes-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="homes-title">Two new houses in Bolarum, side by side</h2>
            <p>One faces the morning, the other faces the evening. Move across a photo to turn day into night.</p>
          </div>
          <div className="featured-pair">
            {[one, two].map((home) => (
              <HomeCard key={home.slug} home={home} sizes="(width >= 48rem) 46vw, 92vw" />
            ))}
          </div>
          {others.length > 0 && (
            <div className="featured-others">
              {others.map((home) => (
                <HomeCard key={home.slug} home={home} sizes="(width >= 48rem) 30vw, 92vw" />
              ))}
            </div>
          )}
          <a className="link featured-all" href={to('/homes/')}>
            See all {homes.length} homes
          </a>
        </div>
      </section>

      <section className="section section-granite" aria-labelledby="services-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="services-title">Six ways we can help</h2>
            <p>Use us for one of these or all of them. Each page has the steps, the common questions and a calculator.</p>
          </div>
          <ServiceList />
        </div>
      </section>

      <section className="section" aria-labelledby="process-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="process-title">How it works, from first call to keys</h2>
          </div>
        </div>
        <Process />
      </section>

      <section className="agent" aria-labelledby="agent-title">
        <Picture name="r01-courtyard" alt="Courtyard with a champa tree at Residence 01" sizes="(width >= 60rem) 50vw, 100vw" />
        <div className="agent-text">
          <h2 id="agent-title">You deal with {site.agent}, start to finish</h2>
          <p className="lead">
            {site.name} is a small agency near Bolarum Railway Gate. It works in one part of the city, on a few homes at a time, and it would
            rather lose a sale than have you find a problem after moving in.
          </p>
          <ul className="promises">
            {promises.map((promise) => (
              <li key={promise.title}>
                <h3>{promise.title}</h3>
                <p>{promise.text}</p>
              </li>
            ))}
          </ul>
          <a className="link" href={to('/about/')}>
            More about how we work
          </a>
        </div>
      </section>

      <Testimonials />
      <ContactSection />
    </>
  )
}
