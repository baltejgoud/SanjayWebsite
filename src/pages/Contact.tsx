import { EnquiryForm } from '../components/EnquiryForm'
import { ContactDetails } from '../components/Footer'
import { BookLink } from '../components/Viewing'
import { homes } from '../content/homes'
import { site } from '../content/site'

export default function Contact() {
  const [lat, lon] = homes[0].coords
  return (
    <section className="wrap page-top contact-page" aria-labelledby="page-title">
      <div>
        <h1 id="page-title">Talk to {site.agent}</h1>
        <p className="lead">Tell us about a home you want, own or rent. We reply within one working day.</p>
        <div>
          <h2>Call or write</h2>
          <ContactDetails />
        </div>
        <div>
          <h2>Visit the office</h2>
          <p>{site.office}</p>
          <p>{site.hours}</p>
          <a className="link" href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=16/${lat}/${lon}`} target="_blank" rel="noreferrer">
            Open the map<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <div>
          <h2>See a home</h2>
          <p>Pick a daylight visit, an evening one, or both.</p>
          <BookLink className="button button-ink">Book a viewing</BookLink>
        </div>
      </div>
      <EnquiryForm />
    </section>
  )
}
