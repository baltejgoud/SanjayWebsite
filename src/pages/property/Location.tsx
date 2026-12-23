import { useState } from 'react'
import type { Home } from '../../content/homes'

const reach = 165

/** Distance and direction from the front gate, drawn like a compass. Rings are spaced so that nearby places stay readable. */
function Dial({ home, active }: { home: Home; active?: string }) {
  const furthest = Math.max(...home.places.map((place) => place.km))
  const radius = (km: number) => Math.sqrt(km / furthest) * reach
  const rings = [1, 2, 5, 10, 15].filter((km) => km < furthest)
  return (
    <svg className="dial" viewBox="-280 -200 560 400" aria-hidden="true">
      {rings.map((km) => (
        <g key={km}>
          <circle r={radius(km)} />
          <text className="dial-ring" y={-radius(km) - 4} textAnchor="middle">
            {km} km
          </text>
        </g>
      ))}
      <circle r={reach} />
      <text className="dial-north" y={-reach - 12} textAnchor="middle">
        North
      </text>
      {home.places.map((place) => {
        const angle = (place.bearing * Math.PI) / 180
        const x = Math.sin(angle) * radius(place.km)
        const y = -Math.cos(angle) * radius(place.km)
        return (
          <g key={place.name} className="dial-place" data-on={active === place.name || undefined}>
            <path d={`M0 0 ${x} ${y}`} />
            <circle cx={x} cy={y} r="5.5" />
            <text x={x + (x < 0 ? -11 : 11)} y={y + 5} textAnchor={x < 0 ? 'end' : 'start'}>
              {place.name}
            </text>
          </g>
        )
      })}
      <rect x="-9" y="-9" width="18" height="18" />
    </svg>
  )
}

export function Location({ home }: { home: Home }) {
  const [active, setActive] = useState<string>()
  const [map, setMap] = useState(false)
  const [lat, lon] = home.coords
  const box = [lon - 0.022, lat - 0.013, lon + 0.022, lat + 0.013].map((edge) => edge.toFixed(4)).join('%2C')
  return (
    <div className="location">
      <div className="location-map">
        {map ? (
          <iframe
            title={`Street map around ${home.name}`}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${box}&layer=mapnik&marker=${lat}%2C${lon}`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <Dial home={home} active={active} />
        )}
        <div className="location-actions">
          <button className="button button-line button-small" onClick={() => setMap(!map)}>
            {map ? 'Show distances' : 'Show the street map'}
          </button>
          <a className="link" href={`https://www.google.com/maps/dir/?api=1&destination=${lat},${lon}`} target="_blank" rel="noreferrer">
            Get directions<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
      <div>
        <p className="lead">{home.neighbourhood}</p>
        <table className="places">
          <caption className="sr-only">Distances from {home.name}</caption>
          <thead>
            <tr>
              <th scope="col">Place</th>
              <th scope="col">Distance</th>
              <th scope="col">By car</th>
            </tr>
          </thead>
          <tbody onPointerLeave={() => setActive(undefined)}>
            {home.places.map((place) => (
              <tr key={place.name} onPointerEnter={() => setActive(place.name)}>
                <th scope="row">{place.name}</th>
                <td>{place.km} km</td>
                <td>{place.minutes} min</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small">
          {home.address}. Distances and times are approximate, and the pin shows the area rather than the exact gate.
        </p>
      </div>
    </div>
  )
}
