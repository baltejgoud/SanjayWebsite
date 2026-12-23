import { Crumbs } from '../../components/Crumbs'
import { HomeCard, Price } from '../../components/HomeCard'
import { Picture } from '../../components/Picture'
import { BookLink } from '../../components/Viewing'
import { findHome, homes, type Home } from '../../content/homes'
import { site } from '../../content/site'
import { number, rupees, shortRupees } from '../../lib/format'
import { to } from '../../lib/url'
import { Costs } from './Costs'
import { FloorPlan } from './FloorPlan'
import { Gallery } from './Gallery'
import { Location } from './Location'
import { PropertyBar } from './PropertyBar'
import { Tour } from './Tour'

export default function Property({ home }: { home: Home }) {
  const twin = findHome(home.twin)
  const similar = homes
    .filter((other) => other !== home && other !== twin)
    .sort((a, b) => Number(b.listing === home.listing) - Number(a.listing === home.listing))
    .slice(0, 3)
  const costsTitle = home.listing === 'sale' ? 'What it costs each month' : 'What you need to move in'

  return (
    <>
      <PropertyBar home={home} costs={home.listing === 'sale' ? 'Mortgage' : 'Costs'} />
      {home.sample && <p className="sample-note">Sample listing, written to show how this page works. It is not a real home.</p>}
      <div className="wrap">
        <Crumbs trail={[{ name: 'Homes', path: '/homes/' }]} here={home.name} />
        <div className="property-title">
          <div>
            <h1>{home.name}</h1>
            <p className="lead">{home.address}</p>
          </div>
          <Price home={home} />
        </div>
      </div>
      <Gallery home={home} />

      <section className="wrap property-about" id="about" aria-labelledby="about-title">
        <div>
          <dl className="numbers">
            <Fact label="Bedrooms" value={home.beds} />
            <Fact label="Bathrooms" value={home.baths} />
            <Fact label="Parking" value={home.parking} />
            <Fact label="Built-up area" value={number(home.builtUp)} unit="sq ft" />
          </dl>
          <h2 id="about-title">{home.summary}</h2>
          {home.description.map((text) => (
            <p key={text}>{text}</p>
          ))}
        </div>
        <aside className="booking" aria-label="Price and viewings">
          <Price home={home} />
          {!home.priceConfirmed && <p className="small">Indicative figure, to be confirmed by the owner.</p>}
          <dl className="facts">
            <Row label="Status" value={home.availability} />
            <Row label="Type" value={home.kind} />
            {home.plot && <Row label="Plot" value={`${number(home.plot)} sq ft`} />}
            <Row label="Faces" value={home.facing} />
            <Row label="Furnishing" value={home.furnishing} />
            {home.rent && <Row label="Deposit" value={`${rupees(home.price * home.rent.depositMonths)} (${home.rent.depositMonths} months)`} />}
          </dl>
          <BookLink home={home.slug}>Book a viewing</BookLink>
          <a className="button button-line" href={to(`/contact/?home=${home.slug}&topic=${home.listing === 'sale' ? 'buying' : 'renting'}`)}>
            Ask {site.agent} a question
          </a>
          <p className="small">You can see it twice: in daylight, and after dark.</p>
        </aside>
      </section>

      <section className="section property-features" aria-labelledby="features-title">
        <div className="wrap">
          <h2 id="features-title">Key features</h2>
          <ul className="features">
            {home.features.map((feature) => (
              <li key={feature.title} className="rise">
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
                <strong>{feature.fact}</strong>
              </li>
            ))}
          </ul>
          <h2 id="amenities-title">Amenities</h2>
          <div className="amenities">
            {home.amenities.map((group) => (
              <div key={group.group}>
                <h3>{group.group}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
            {home.materials && (
              <div>
                <h3>Proposed finishes</h3>
                <ul>
                  {home.materials.map((material) => (
                    <li key={material.name}>
                      <strong>{material.name}.</strong> {material.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section section-granite" id="plan" aria-labelledby="plan-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="plan-title">Floor plan</h2>
            <p>Pick a room to see its size, which way it faces and where its air comes from.</p>
          </div>
          <FloorPlan home={home} />
        </div>
      </section>

      <section className="section section-night" id="tour" aria-labelledby="tour-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="tour-title">Walk through it from here</h2>
            {home.tour.model && <p>Stand in the living room or the courtyard, or lift the floors off the 3D model.</p>}
          </div>
          <Tour home={home} />
        </div>
      </section>

      <section className="section" id="costs" aria-labelledby="costs-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="costs-title">{costsTitle}</h2>
            <p>Change any number to match your own.</p>
          </div>
          <Costs home={home} />
        </div>
      </section>

      <section className="section section-granite" id="area" aria-labelledby="area-title">
        <div className="wrap">
          <div className="section-head">
            <h2 id="area-title">Around {home.area}</h2>
          </div>
          <Location home={home} />
        </div>
      </section>

      <section className="visit-call" aria-labelledby="visit-title">
        <Picture name={home.photos[0].night ?? home.photos[0].image} alt="" sizes="100vw" />
        <div>
          <h2 id="visit-title">Come once by day, and once after dark</h2>
          <p className="lead">Choose the times that suit you. {site.agent} will meet you at the gate.</p>
          <BookLink home={home.slug}>Book your visits</BookLink>
        </div>
      </section>

      {twin && <Compare home={home} twin={twin} />}

      {similar.length > 0 && (
        <section className="section" aria-labelledby="similar-title">
          <div className="wrap">
            <div className="section-head">
              <h2 id="similar-title">Other homes nearby</h2>
            </div>
            <div className="featured-others">
              {similar.map((other) => (
                <HomeCard key={other.slug} home={other} sizes="(width >= 48rem) 30vw, 92vw" />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  )
}

function Fact({ label, value, unit }: { label: string; value: number | string; unit?: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>
        {value}
        {unit && <small> {unit}</small>}
      </dd>
    </div>
  )
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  )
}

function Compare({ home, twin }: { home: Home; twin: Home }) {
  const rows: [string, (item: Home) => string][] = [
    ['Guide price', (item) => shortRupees(item.price)],
    ['Built-up area', (item) => `${number(item.builtUp)} sq ft`],
    ['Per sq ft', (item) => rupees(item.price / item.builtUp)],
    ['Faces', (item) => item.facing],
    ['Finishes', (item) => item.materials?.map((material) => material.name).slice(0, 3).join(', ') ?? ''],
  ]
  return (
    <section className="section compare" aria-labelledby="compare-title">
      <div className="wrap">
        <h2 id="compare-title">Or the house next door</h2>
        <table>
          <thead>
            <tr>
              <td />
              <th scope="col">{home.name}</th>
              <th scope="col">
                <a className="link" href={to(`/homes/${twin.slug}/`)}>
                  {twin.name}
                </a>
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map(([label, read]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{read(home)}</td>
                <td>{read(twin)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}
