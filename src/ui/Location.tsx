import { useState } from 'react'
import { motion } from 'motion/react'
import { MapPin } from 'lucide-react'

const places = [
  ['Bolarum MMTS Station (BMO)', 1.5, 5, 322, 128],
  ['Alwal', 4, 12, 232, 317],
  ['Kompally', 6, 16, 79, 189],
  ['Trimulgherry', 7, 20, 378, 365],
  ['Secunderabad Cantonment Greenery', 8, 22, 456, 276],
  ['Secunderabad Junction', 12, 35, 290, 468],
] as const
export function Location() {
  const [active, select] = useState(0)
  return (
    <section className="block-section location" id="location">
      <div>
        <p className="eyebrow">
          <i />
          Bolarum Railway Gate
        </p>
        <h2>
          Life in <em>Bolarum</em>
        </h2>
        <p className="description">
          Set among the trees of the cantonment belt, a short ride from the MMTS line and the roads to
          Alwal and Kompally.
        </p>
        <div className="places">
          {places.map(([name, km, time], i) => (
            <button
              key={name}
              aria-pressed={active === i}
              onFocus={() => select(i)}
              onMouseEnter={() => select(i)}
              onClick={() => select(i)}
            >
              <span>{name}</span>
              <span className="micro">{km} km</span>
              <motion.span
                className="micro"
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.08 }}
              >
                <motion.span
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  onViewportEnter={(entry) => {
                    if (!entry) return
                    const { target } = entry
                    const start = performance.now()
                    function count(t: number) {
                      const u = Math.min(1, (t - start) / 850)
                      target.textContent = String(Math.round(time * u))
                      if (u < 1) requestAnimationFrame(count)
                    }
                    requestAnimationFrame(count)
                  }}
                >
                  {time}
                </motion.span>{' '}
                min
              </motion.span>
            </button>
          ))}
        </div>
        <p className="note">Illustrative road distances and times. Routes and traffic vary.</p>
      </div>
      <div className="map">
        <svg
          viewBox="0 0 540 540"
          fill="none"
          aria-label="Schematic connections from Bolarum Railway Gate"
        >
          <defs>
            <pattern
              id="grid"
              width="32"
              height="34"
              patternUnits="userSpaceOnUse"
              patternTransform="rotate(22)"
            >
              <path d="M0 0H32V34H0V0" stroke="#dfdbca" opacity=".13" />
            </pattern>
          </defs>
          <circle cx="270" cy="270" r="254" fill="url(#grid)" />
          <g stroke="#eee8d6" opacity=".38" strokeWidth=".75">
            {[72, 142, 210, 255].map((r) => (
              <circle key={r} cx="270" cy="270" r={r} />
            ))}
            <path d="M270 0V540M0 270H540M98 80L446 460M81 443L451 85" strokeDasharray="3 6" />
            <path
              d="M214 23L174 141L217 228L175 339L260 517M343 20L322 128L270 270L232 317L290 468L345 514"
              strokeWidth="2"
            />
            <path
              d="M343 20L322 128L270 270L232 317L290 468L345 514"
              strokeDasharray="2 7"
              strokeWidth="8"
            />
          </g>
          <circle className="radar" cx="270" cy="270" r="90" stroke="#ffdbb1" />
          {places.map(([name, , , x, y], i) => (
            <g
              key={name}
              onClick={() => select(i)}
              onMouseEnter={() => select(i)}
              className="destination"
            >
              <motion.path
                d={`M270 270 Q${(270 + x) / 2 + 46} ${y - 40} ${x} ${y}`}
                stroke={active === i ? '#ffbb88' : '#e8e3d977'}
                strokeWidth={active === i ? 2 : 1}
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                transition={{ duration: 1.1, delay: 0.1 * i }}
              />
              <circle cx={x} cy={y} r="16" fill="transparent" />
              <circle
                cx={x}
                cy={y}
                r={active === i ? 7 : 4}
                fill={active === i ? '#ffbb88' : '#e8e3d9'}
              />
              <text x={x} y={y - 17} textAnchor="middle" fill={active === i ? '#ffbb88' : '#e8e3d9'}>
                {
                  ['MMTS · BMO', 'Alwal', 'Kompally', 'Trimulgherry', 'Cantonment', 'Secunderabad Jn.'][
                    i
                  ]
                }
              </text>
            </g>
          ))}
          <circle cx="270" cy="270" r="19" fill="#e8e3d9" />
          <MapPin x={259} y={259} size={22} color="#242d24" />
          <text x="270" y="236" textAnchor="middle" fill="#ffcc9e">
            BOLARUM
          </text>
        </svg>
        <div className="micro">17.5337° N · 78.5153° E &nbsp; / &nbsp; Not to scale</div>
      </div>
    </section>
  )
}
