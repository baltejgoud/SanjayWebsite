import { site, testimonials } from '../content/site'

const quotes = testimonials.filter((item) => site.showSamples || !item.sample)

export function Testimonials() {
  if (!quotes.length) return null
  const samples = quotes.some((item) => item.sample)
  return (
    <section className="section section-night" aria-labelledby="quotes-title">
      <div className="wrap">
        <h2 id="quotes-title" className={samples ? undefined : 'sr-only'}>
          What clients say
        </h2>
        {samples && <p className="small quotes-note">Sample quotes. Real clients’ words go here, with their permission.</p>}
        <div className="quotes">
          {quotes.map((item) => (
            <figure key={item.quote}>
              <blockquote>“{item.quote}”</blockquote>
              <figcaption>
                {item.who}, {item.where}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}
