import { Moon, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ContactSection } from '../components/ContactSection'
import { HomeCard } from '../components/HomeCard'
import { homes } from '../content/homes'
import { site } from '../content/site'

type Filters = { listing: string; area: string; beds: string }
const everything: Filters = { listing: '', area: '', beds: '' }
const areas = [...new Set(homes.map((home) => home.area))]
const listings = [
  { value: '', label: 'All' },
  { value: 'sale', label: 'To buy' },
  { value: 'rent', label: 'To rent' },
]

export default function Homes() {
  const [filters, setFilters] = useState(everything)
  const [night, setNight] = useState(false)

  // Filters live in the address, so a filtered list can be shared or bookmarked.
  useEffect(() => {
    const query = new URLSearchParams(location.search)
    setFilters({ listing: query.get('listing') ?? '', area: query.get('area') ?? '', beds: query.get('beds') ?? '' })
  }, [])
  function change(next: Partial<Filters>) {
    const all = { ...filters, ...next }
    setFilters(all)
    const query = new URLSearchParams(Object.entries(all).filter(([, value]) => value)).toString()
    history.replaceState(null, '', location.pathname + (query && `?${query}`))
  }

  const shown = homes.filter(
    (home) =>
      (!filters.listing || home.listing === filters.listing) &&
      (!filters.area || home.area === filters.area) &&
      home.beds >= Number(filters.beds || 0),
  )

  return (
    <>
      <section className="wrap page-top" aria-labelledby="page-title">
        <h1 id="page-title">Homes in {site.area}</h1>
        <p className="lead">Every one shown by day and after dark.</p>
      </section>

      <section className="wrap homes" aria-label="Results">
        <div className="filters" role="group" aria-label="Filter homes">
          <fieldset className="segments">
            <legend className="sr-only">Buy or rent</legend>
            {listings.map(({ value, label }) => (
              <label key={value}>
                <input type="radio" name="listing" checked={filters.listing === value} onChange={() => change({ listing: value })} />
                <span>{label}</span>
              </label>
            ))}
          </fieldset>
          <select aria-label="Area" value={filters.area} onChange={(event) => change({ area: event.target.value })}>
            <option value="">Any area</option>
            {areas.map((area) => (
              <option key={area}>{area}</option>
            ))}
          </select>
          <select aria-label="Bedrooms" value={filters.beds} onChange={(event) => change({ beds: event.target.value })}>
            <option value="">Any bedrooms</option>
            {[2, 3, 4].map((beds) => (
              <option key={beds} value={beds}>
                {beds} or more bedrooms
              </option>
            ))}
          </select>
          <p aria-live="polite">
            {shown.length} {shown.length === 1 ? 'home' : 'homes'}
          </p>
          <fieldset className="segments filters-light">
            <legend className="sr-only">Show photographs</legend>
            <label>
              <input type="radio" name="light" checked={!night} onChange={() => setNight(false)} />
              <span>
                <Sun aria-hidden="true" /> By day
              </span>
            </label>
            <label>
              <input type="radio" name="light" checked={night} onChange={() => setNight(true)} />
              <span>
                <Moon aria-hidden="true" /> After dark
              </span>
            </label>
          </fieldset>
        </div>

        {shown.length > 0 ? (
          <div className="homes-list">
            {shown.map((home, index) => (
              <HomeCard key={home.slug} home={home} night={night} eager={index === 0} heading="h2" sizes="(width >= 48rem) 46vw, 92vw" />
            ))}
          </div>
        ) : (
          <div className="homes-none">
            <h2>Nothing matches that yet</h2>
            <p className="lead">Homes come up before they are listed. Tell us what you need and we will call when one does.</p>
            <button className="button" onClick={() => change(everything)}>
              Show all homes
            </button>
          </div>
        )}
      </section>
      <ContactSection title="Not seeing the right one?" />
    </>
  )
}
