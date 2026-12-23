import { site } from '../content/site'
import { EnquiryForm } from './EnquiryForm'
import { ContactDetails } from './Footer'

export function ContactSection({ title = 'Tell us what you are looking for', topic }: { title?: string; topic?: string }) {
  return (
    <section className="section section-granite" id="enquire" aria-labelledby="enquire-title">
      <div className="wrap contact">
        <div>
          <h2 id="enquire-title">{title}</h2>
          <p className="lead">
            Write a few lines, or call if that is easier. {site.agent} reads every message and replies within one working day.
          </p>
          <ContactDetails />
          <p>
            {site.office}
            <br />
            {site.hours}
          </p>
        </div>
        <EnquiryForm topic={topic} />
      </div>
    </section>
  )
}
