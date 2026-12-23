import { useState } from 'react'
import { homes } from '../../content/homes'
import { to } from '../../lib/url'

/** A search form written as a sentence. It works without scripts, as a plain link to the filtered list. */
export function Finder() {
  const [listing, setListing] = useState('')
  const [area, setArea] = useState('')
  const areas = [...new Set(homes.map((home) => home.area))]
  const count = homes.filter((home) => (!listing || home.listing === listing) && (!area || home.area === area)).length

  return (
    <form className="finder" action={to('/homes/')} aria-label="Find a home">
      <p>
        I want to{' '}
        <select name="listing" aria-label="Buy or rent" value={listing} onChange={(event) => setListing(event.target.value)}>
          <option value="">buy or rent</option>
          <option value="sale">buy</option>
          <option value="rent">rent</option>
        </select>{' '}
        a home in{' '}
        <select name="area" aria-label="Area" value={area} onChange={(event) => setArea(event.target.value)}>
          <option value="">any area</option>
          {areas.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
      </p>
      <button className="button button-ink">
        <span aria-live="polite">{count === 0 ? 'See all homes' : `See ${count} ${count === 1 ? 'home' : 'homes'}`}</span>
      </button>
    </form>
  )
}
