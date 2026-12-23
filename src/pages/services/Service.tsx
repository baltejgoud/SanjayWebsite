import { ArrowRight, Plus } from 'lucide-react'
import { Calculator } from '../../components/Calculator'
import { ContactSection } from '../../components/ContactSection'
import { Crumbs } from '../../components/Crumbs'
import { Picture } from '../../components/Picture'
import { calculators } from '../../content/calculators'
import { services, type Service as ServiceData } from '../../content/services'
import { to } from '../../lib/url'

export default function Service({ service }: { service: ServiceData }) {
  const sums = calculators[service.slug]
  const next = services[(services.indexOf(service) + 1) % services.length]
  return (
    <>
      <div className="wrap">
        <Crumbs trail={[{ name: 'Services', path: '/services/' }]} here={service.name} />
      </div>
      <section className="service-top" aria-labelledby="page-title">
        <div>
          <h1 id="page-title">{service.title}</h1>
          <p className="lead">{service.intro}</p>
          <div className="hero-actions">
            <a className="button" href="#enquire">
              {service.action}
            </a>
            {sums && (
              <a className="button button-line" href="#sums">
                Do the sums
              </a>
            )}
          </div>
        </div>
        <Picture name={service.image} alt="" sizes="(width >= 60rem) 50vw, 100vw" eager />
      </section>

      <section className="section" aria-labelledby="includes-title">
        <div className="wrap service-includes">
          <h2 id="includes-title">What you get</h2>
          <ul>
            {service.includes.map((item) => (
              <li key={item.title} className="rise">
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section-night" aria-labelledby="steps-title">
        <div className="wrap">
          <h2 id="steps-title">How it goes</h2>
          <ol className="service-steps">
            {service.steps.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {sums && (
        <section className="section" id="sums" aria-labelledby="sums-title">
          <div className="wrap">
            <div className="section-head">
              <h2 id="sums-title">{sums.title}</h2>
              <p>{sums.intro}</p>
            </div>
            <Calculator sums={sums} />
          </div>
        </section>
      )}

      <section className="section service-questions" aria-labelledby="questions-title">
        <div className="wrap service-includes">
          <h2 id="questions-title">Common questions</h2>
          <div className="questions">
            {service.questions.map((item) => (
              <details key={item.q}>
                <summary>
                  {item.q}
                  <Plus aria-hidden="true" />
                </summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <ContactSection title={service.action} topic={service.slug} />
      <a className="next" href={to(`/services/${next.slug}/`)}>
        <span className="wrap">
          <span>Next: {next.name}</span>
          <ArrowRight aria-hidden="true" />
        </span>
      </a>
    </>
  )
}
