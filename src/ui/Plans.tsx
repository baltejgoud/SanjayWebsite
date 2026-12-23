import { useState } from 'react'
import * as Tabs from '@radix-ui/react-tabs'
import { motion } from 'motion/react'
import { Columns2, MoveUpRight } from 'lucide-react'
import { useSite, visit, resetView } from '../store'

type Zone = [
  name: string,
  x: number,
  y: number,
  w: number,
  h: number,
  orientation: string,
  air: string,
  ceiling: string,
]
const floors = ['Ground Floor', 'First Floor', 'Terrace Lounge']
const plans: Zone[][] = [
  [
    ['Living', 0, 0, 210, 164, 'North-east', 'North / East', '6.2 m'],
    ['Dining', 210, 0, 128, 164, 'North', 'North / Court', '3.2 m'],
    ['Kitchen', 338, 0, 142, 164, 'South-east', 'East / South', '3.2 m'],
    ['Courtyard', 0, 164, 150, 120, 'Centre', 'Open sky', 'Open'],
    ['Foyer', 150, 164, 188, 120, 'East', 'Entry / Court', '3.2 m'],
    ['Guest suite', 338, 164, 142, 180, 'South-west', 'South / West', '3.2 m'],
    ['Dual parking', 0, 284, 230, 116, 'North-west', 'Open bay', '3.1 m'],
    ['Stair', 230, 284, 108, 116, 'West', 'Skylight', '3.2 m'],
    ['Lift', 338, 344, 142, 56, 'West', 'Lobby', '2.6 m'],
  ],
  [
    ['Living void', 0, 0, 210, 164, 'North-east', 'North / East', '6.2 m'],
    ['Bedroom 02', 210, 0, 135, 164, 'North', 'North / Court', '3.3 m'],
    ['Bedroom 03', 345, 0, 135, 164, 'South-east', 'East / South', '3.3 m'],
    ['Court void', 0, 164, 150, 120, 'Centre', 'Open sky', 'Open'],
    ['Family lounge', 150, 164, 195, 120, 'East', 'East / Court', '3.3 m'],
    ['Main suite', 345, 164, 135, 180, 'South-west', 'South / West', '3.3 m'],
    ['Balcony', 0, 284, 230, 116, 'North-west', 'Open air', '3.2 m'],
    ['Stair', 230, 284, 115, 116, 'West', 'Skylight', '3.3 m'],
    ['Lift', 345, 344, 135, 56, 'West', 'Lobby', '2.6 m'],
  ],
  [
    ['Sky deck', 0, 0, 240, 164, 'North-east', 'Open air', 'Pergola'],
    ['Terrace garden', 240, 0, 240, 164, 'North', 'Open air', 'Open'],
    ['Court void', 0, 164, 150, 120, 'Centre', 'Open sky', 'Open'],
    ['Lounge', 150, 164, 195, 120, 'East', 'East / Court', '3.0 m'],
    ['Pantry', 345, 164, 135, 180, 'South-west', 'South / West', '3.0 m'],
    ['Sun terrace', 0, 284, 230, 116, 'North-west', 'Open air', 'Open'],
    ['Stair', 230, 284, 115, 116, 'West', 'Skylight', '3.0 m'],
    ['Lift', 345, 344, 135, 56, 'West', 'Lobby', '2.6 m'],
  ],
]
const comparison = [
  ['Plot area', '2,850 sq ft', '2,850 sq ft'],
  ['Built-up area', '3,640 sq ft', '3,590 sq ft'],
  ['Layout', '4 BHK', '4 BHK'],
  ['Private lift', 'Provision', 'Provision'],
  ['Parking', '2 cars', '2 cars'],
  ['Facing', 'East', 'West'],
]
function Detail({ name, w, h }: { name: string; w: number; h: number }) {
  if (name === 'Stair')
    return (
      <>
        {Array.from({ length: 13 }, (_, i) => (
          <path key={i} d={`M10 ${8 + i * 8}h${w - 20}`} />
        ))}
        <path d="M26 15v80l-5 -6m5 6 5 -6" />
      </>
    )
  if (name.includes('void') || name === 'Lift') return <path d={`M0 0L${w} ${h}M0 ${h}L${w} 0`} />
  if (name === 'Courtyard' || name.includes('garden'))
    return (
      <>
        {[18, 39, 63, 88, 112].map((x) => (
          <circle key={x} cx={x} cy={h - 22} r="12" />
        ))}
      </>
    )
  if (name === 'Dual parking')
    return (
      <>
        {[40, 131].map((x) => (
          <g key={x}>
            <rect x={x} y={8} width={55} height={99} rx={12} />
            <rect x={x + 6} y={24} width={43} height={57} rx={7} />
          </g>
        ))}
      </>
    )
  if (/suite|Bedroom/.test(name))
    return (
      <g transform={`translate(${w / 2 - 45},8)`}>
        <rect width="90" height="94" />
        <path d="M0 25H90M9 6h31v14H9ZM49 6h31v14H49Z" />
      </g>
    )
  return (
    <g transform={`translate(${w / 2 - 47},10)`}>
      <path d="M0 0H94V26H0ZM6 0V20H88V0M31 0V20M62 0V20" />
      <circle cx="47" cy={h - 46} r="13" />
    </g>
  )
}
export function Plans() {
  const [floor, change] = useState(0),
    [room, select] = useState(0),
    [compare, toggle] = useState(false)
  const focus = useSite((s) => s.focus)
  const west = focus === 2
  const [title, , , w, h, orientation, air, ceiling] = plans[floor][room]
  const mirror = (s: string) =>
    west
      ? s.replace(
          /east|west/gi,
          (word) => ({ East: 'West', West: 'East', east: 'west', west: 'east' })[word] ?? word,
        )
      : s
  return (
    <section id="plans" className="block-section">
      <div className="section-head">
        <div>
          <p className="eyebrow">
            <i />
            The residences
          </p>
          <h2>
            Floor <em>plans</em>
          </h2>
        </div>
        <button className="outline" aria-pressed={compare} onClick={() => toggle(!compare)}>
          <Columns2 size={17} />
          {compare ? 'Back to plans' : 'Compare residences'}
        </button>
      </div>
      {compare ? (
        <motion.table initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <thead>
            <tr>
              <th>Specification</th>
              <th>01 — East</th>
              <th>02 — West</th>
            </tr>
          </thead>
          <tbody>
            {comparison.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (
                  <td key={i}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </motion.table>
      ) : (
        <Tabs.Root
          value={String(floor)}
          onValueChange={(v) => {
            change(+v)
            select(0)
          }}
        >
          <Tabs.List aria-label="Storeys" className="floor-tabs">
            {floors.map((name, i) => (
              <Tabs.Trigger key={name} value={String(i)}>
                {name}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <Tabs.Content value={String(floor)} className="plan-body" key={floor}>
            <div className="drawing" data-cursor="INSPECT FLOOR">
              <span className="micro">N ↑</span>
              <svg viewBox="-18 -20 516 438" aria-label={floors[floor] + ' rooms'}>
                <path
                  d="M0 -11H480M0 -16V-6M480 -16V-6M-10 0V400M-15 0H-5M-15 400H-5"
                  stroke="#958775"
                  fill="none"
                />
                {plans[floor].map(([name, x, y, w, h], i) => (
                  <g
                    key={name}
                    transform={`translate(${west ? 480 - x - w : x},${y})`}
                    role="button"
                    tabIndex={0}
                    aria-label={name}
                    aria-pressed={i === room}
                    onFocus={() => select(i)}
                    onPointerEnter={() => select(i)}
                    onClick={() => select(i)}
                    onKeyDown={(e) => {
                      if (['Enter', ' '].includes(e.key)) select(i)
                    }}
                  >
                    <rect width={w} height={h} fill={i === room ? '#b5674733' : 'transparent'} />
                    <g stroke="#797360" strokeWidth=".75" opacity=".7" fill="none">
                      <Detail name={name} w={w} h={h} />
                    </g>
                    <motion.path
                      d={`M0 0H${w}V${h}H${w * 0.82}m-27 0H0Z`}
                      fill="none"
                      stroke="#34362b"
                      strokeWidth="3"
                      initial={{ pathLength: 0 }}
                      whileInView={{ pathLength: 1 }}
                      transition={{ duration: 0.95, delay: i * 0.055 }}
                    />
                    {h > 100 && (
                      <path
                        d={`M${w * 0.82} ${h}v-27a27 27 0 0 0-27 27`}
                        fill="none"
                        stroke="#5b5549"
                        strokeWidth=".75"
                      />
                    )}
                    <text
                      x={w / 2}
                      y={h / 2 + 4}
                      textAnchor="middle"
                      fill={i === room ? '#924021' : '#282822'}
                    >
                      {name}
                    </text>
                  </g>
                ))}
                <rect width="480" height="400" stroke="#282822" fill="none" strokeWidth="4" />
              </svg>
            </div>
            <aside>
              <div className="unit-toggle">
                {['01 — East', '02 — West'].map((v, i) => (
                  <button key={v} onClick={() => resetView(i + 1)} aria-pressed={+west === i}>
                    {v}
                  </button>
                ))}
              </div>
              <motion.h3 key={title} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>
                {title}
              </motion.h3>
              <dl>
                {[
                  ['Dimensions', (w / 40).toFixed(1) + ' × ' + (h / 40).toFixed(1) + ' m'],
                  ['Vastu orientation', mirror(orientation)],
                  ['Cross-ventilation', mirror(air)],
                  ['Ceiling height', ceiling],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <button className="explore-link" onClick={visit}>
                Schedule a visit <MoveUpRight size={16} />
              </button>
            </aside>
          </Tabs.Content>
        </Tabs.Root>
      )}
      <p className="note">
        Concept plans and indicative dimensions. Final specifications are subject to approval.
      </p>
    </section>
  )
}
