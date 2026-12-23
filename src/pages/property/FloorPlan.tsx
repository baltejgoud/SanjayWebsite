import * as Tabs from '@radix-ui/react-tabs'
import { useState } from 'react'
import { Picture } from '../../components/Picture'
import type { Floor, Home, Room } from '../../content/homes'
import { metres } from '../../lib/format'

const feet = (units: number) => Math.round((units / 40) * 3.281)
const lines = (count: number) => Array.from({ length: Math.max(0, Math.floor(count)) }, (_, index) => index)

/** Furniture, drawn to roughly the right size so rooms can be judged by eye. */
function Furniture({ room: { kind, w, h } }: { room: Room }) {
  const middle = w / 2
  switch (kind) {
    case 'bed':
      return (
        <g transform={`translate(${middle - 36} 6)`}>
          <rect width="72" height="80" rx="3" />
          <path d="M0 24h72M8 6h24v11H8zM40 6h24v11H40zM-20 2h16v16h-16zM76 2h16v16H76z" />
          {h > 150 && <path d={`M${-middle + 42} ${h - 12}v-18h${w - 48 - w * 0.34}v18z`} />}
        </g>
      )
    case 'living':
    case 'lounge':
      return (
        <g transform={`translate(${middle - 50} 10)`}>
          <path d="M0 0h100v26H0zM7 8v18M93 8v18M50 8v18M7 8h86" />
          {h > 130 && <path d={`M30 40h40v20H30zM-14 34h24v24h-24zM90 34h24v24H90zM10 ${h - 22}h80v6H10z`} />}
        </g>
      )
    case 'dining':
      return (
        <g transform={`translate(${middle - 24} ${h > 130 ? 14 : 6})`}>
          <rect width="48" height="74" rx="4" />
          {[8, 30, 52].map((y) => (
            <path key={y} d={`M-13 ${y}h9v14h-9zM52 ${y}h9v14h-9z`} />
          ))}
        </g>
      )
    case 'kitchen':
      return (
        <>
          <path d={`M4 4h${w - 8}v${h - 26}h-22V26H4zM${middle - 44} 48h74v24h-74z`} />
          <path d={`M14 9h22v12H14zM${w - 21} 48h12v20h-12z`} />
          <circle cx={middle} cy="11" r="4" />
          <circle cx={middle + 13} cy="11" r="4" />
        </>
      )
    case 'bath':
      return <path d={`M8 8h${Math.min(70, w - 16)}v30H8zM14 13h${Math.min(58, w - 28)}v20H14zM10 ${h - 28}h26v18H10z`} />
    case 'stair':
      return (
        <>
          {lines((h - 16) / 9).map((index) => (
            <path key={index} d={`M8 ${8 + index * 9}h${w - 16}`} />
          ))}
          <path d={`M${middle} 8v${h - 20}m-5-7 5 7 5-7`} />
        </>
      )
    case 'lift':
    case 'void':
      return <path strokeDasharray={kind === 'void' ? '5 5' : undefined} d={`M0 0 ${w} ${h}M0 ${h} ${w} 0`} />
    case 'parking':
      return (
        <>
          {(w > 170 ? [w * 0.27, w * 0.73] : [middle]).map((x) => (
            <g key={x} transform={`translate(${x - 27} 7)`}>
              <rect width="54" height={Math.min(100, h - 14)} rx="13" />
              <rect x="6" y="26" width="42" height={Math.min(48, h - 62)} rx="7" />
            </g>
          ))}
        </>
      )
    case 'garden':
      return (
        <>
          {lines(w / 34).map((index) => (
            <circle key={index} cx={20 + index * 34} cy={h - 18 - (index % 2) * 7} r={9 + (index % 3) * 2} />
          ))}
          <circle cx={w * 0.7} cy={h * 0.3} r={Math.min(24, h * 0.18)} />
        </>
      )
    case 'terrace':
      return (
        <>
          {lines(h / 12).map((index) => (
            <path key={index} opacity=".5" d={`M0 ${(index + 1) * 12}h${w}`} />
          ))}
        </>
      )
    default:
      return null
  }
}

function Drawing({ floor, room, onPick }: { floor: Floor; room: Room; onPick: (room: Room) => void }) {
  const right = Math.max(...floor.rooms.map((item) => item.x + item.w))
  const bottom = Math.max(...floor.rooms.map((item) => item.y + item.h))
  return (
    <svg className="plan-drawing" viewBox={`-6 -26 ${right + 34} ${bottom + 34}`} aria-hidden="true">
      <path className="plan-measure" d={`M0-14H${right}M0-19v10M${right}-19v10M${right + 14} 0V${bottom}M${right + 9} 0h10M${right + 9} ${bottom}h10`} />
      <text className="plan-size" x={right / 2} y="-10" textAnchor="middle">
        {metres(right)} m
      </text>
      <text className="plan-size" x={right + 18} y={bottom / 2} textAnchor="middle" transform={`rotate(90 ${right + 18} ${bottom / 2})`}>
        {metres(bottom)} m
      </text>
      {floor.rooms.map((item) => (
        <g
          key={item.name}
          className="plan-room"
          data-kind={item.kind}
          data-on={item === room || undefined}
          transform={`translate(${item.x} ${item.y})`}
          onClick={() => onPick(item)}
        >
          <rect width={item.w} height={item.h} />
          <g className="plan-furniture">
            <Furniture room={item} />
          </g>
          <text x={item.w / 2} y={item.h / 2 + (item.h > 100 ? 18 : 4)} textAnchor="middle">
            {item.name}
          </text>
        </g>
      ))}
      <path className="plan-wall" d={`M0 0H${right}V${bottom}H0Z`} />
    </svg>
  )
}

/** The drawing answers to the pointer. The list of rooms does the same job for keyboards and screen readers. */
export function FloorPlan({ home }: { home: Home }) {
  const [picked, setPicked] = useState<Room>(home.floors[0].rooms[0])
  return (
    <Tabs.Root
      className="plan"
      defaultValue="0"
      onValueChange={(index) => setPicked(home.floors[Number(index)].rooms[0])}
    >
      <Tabs.List className="tabs" aria-label="Floors">
        {home.floors.map((floor, index) => (
          <Tabs.Trigger key={floor.name} value={String(index)}>
            {floor.name}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      {home.floors.map((floor, index) => (
        <Tabs.Content key={floor.name} value={String(index)} className="plan-body">
          <Drawing floor={floor} room={picked} onPick={setPicked} />
          <div className="plan-side">
            <div className="plan-list" role="group" aria-label={`Rooms on the ${floor.name.toLowerCase()}`}>
              {floor.rooms.map((room) => (
                <button key={room.name} aria-pressed={room === picked} onClick={() => setPicked(room)}>
                  {room.name}
                </button>
              ))}
            </div>
            <div className="plan-detail" aria-live="polite">
              {picked.photo && <Picture key={picked.photo} name={picked.photo} alt={`${picked.name} in ${home.name}`} sizes="(width >= 60rem) 32vw, 92vw" />}
              <h3>{picked.name}</h3>
              <dl className="facts">
                <div>
                  <dt>Size</dt>
                  <dd>
                    {metres(picked.w)} × {metres(picked.h)} m ({feet(picked.w)} × {feet(picked.h)} ft)
                  </dd>
                </div>
                <div>
                  <dt>Position (vastu)</dt>
                  <dd>{picked.faces}</dd>
                </div>
                <div>
                  <dt>Air</dt>
                  <dd>{picked.air}</dd>
                </div>
                <div>
                  <dt>Ceiling</dt>
                  <dd>{picked.ceiling}</dd>
                </div>
              </dl>
            </div>
          </div>
        </Tabs.Content>
      ))}
      <p className="small">{home.planNote}</p>
    </Tabs.Root>
  )
}
