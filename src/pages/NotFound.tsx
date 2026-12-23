import { to } from '../lib/url'

export default function NotFound() {
  return (
    <section className="wrap page-top not-found" aria-labelledby="page-title">
      <h1 id="page-title">We could not find that page</h1>
      <p className="lead">The home may have been sold or let, or the link may have a typing mistake.</p>
      <div className="hero-actions">
        <a className="button" href={to('/homes/')}>
          See the homes
        </a>
        <a className="button button-line" href={to('/contact/')}>
          Contact us
        </a>
      </div>
    </section>
  )
}
