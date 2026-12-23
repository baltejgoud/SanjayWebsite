import { Clock } from 'lucide-react'
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { BookLink } from '../../components/Viewing'
import { Picture } from '../../components/Picture'
import { hours, site } from '../../content/site'
import type { ImageName } from '../../content/images'
import { clock, minutesInHyderabad } from '../../lib/format'
import { useIdle } from '../../lib/hooks'
import { to } from '../../lib/url'

const first = hours[0].minutes
const last = hours[hours.length - 1].minutes
const opening = hours.findIndex((hour) => hour.id === 'golden')
const nearest = (minutes: number) =>
  hours.reduce((best, hour) => (Math.abs(hour.minutes - minutes) < Math.abs(best.minutes - minutes) ? hour : best))

/** How visible each photograph is, so that neighbouring hours blend into each other. */
function blend(minutes: number) {
  const next = Math.max(1, hours.findIndex((hour) => hour.minutes >= minutes))
  const share = (minutes - hours[next - 1].minutes) / (hours[next].minutes - hours[next - 1].minutes)
  return hours.map((_, index) => {
    // The opening photograph stays underneath, so its neighbour fades instead.
    if (index === next - 1) return next === opening ? 1 - share : 1
    if (index === next) return share
    return 0
  })
}

export function Hero() {
  const [minutes, setMinutes] = useState<number>(hours[opening].minutes)
  const [now, setNow] = useState<number>()
  const [wanted, setWanted] = useState(false)
  const [ready, setReady] = useState<ReadonlySet<string>>(new Set())
  const touched = useRef(false)
  const sweep = useRef(0)
  const idle = useIdle()
  const load = idle || wanted
  const hour = nearest(minutes)
  const shown = blend(minutes)

  const travel = useCallback((from: number, target: number) => {
    cancelAnimationFrame(sweep.current)
    const goal = target < first || target > last ? last : target
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setMinutes(goal)
    const span = 700 + Math.abs(goal - from) * 4
    let began = 0
    const frame = (time: number) => {
      began ||= time
      const share = Math.min(1, (time - began) / span)
      const eased = share < 0.5 ? 4 * share ** 3 : 1 - (-2 * share + 2) ** 3 / 2
      setMinutes(from + (goal - from) * eased)
      if (share < 1) sweep.current = requestAnimationFrame(frame)
    }
    sweep.current = requestAnimationFrame(frame)
  }, [])

  useEffect(() => {
    const read = () => setNow(minutesInHyderabad())
    read()
    const timer = setInterval(read, 30_000)
    return () => {
      clearInterval(timer)
      cancelAnimationFrame(sweep.current)
    }
  }, [])

  // Once every hour has loaded, move to the real time of day in Hyderabad. Once, and only if nobody has taken over.
  const allReady = ready.size === hours.length - 1
  useEffect(() => {
    if (!allReady || touched.current || scrollY > innerHeight / 3) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    touched.current = true
    travel(hours[opening].minutes, minutesInHyderabad())
  }, [allReady, travel])

  function take() {
    touched.current = true
    cancelAnimationFrame(sweep.current)
    setWanted(true)
  }

  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-scene">
        {hours.map((item, index) => {
          const base = index === opening
          if (!base && !load) return null
          return (
            <Picture
              key={item.id}
              className="hero-frame"
              name={`street-${item.id}` as ImageName}
              alt={base ? 'Two pale stone houses with teak screens side by side on a street in Bolarum' : ''}
              eager={base}
              sizes="(max-aspect-ratio: 16/10) 160svh, 100vw"
              style={{ opacity: base ? 1 : ready.has(item.id) ? shown[index] : 0, zIndex: base ? 0 : 1 }}
              onLoad={base ? undefined : () => setReady((set) => (set.has(item.id) ? set : new Set(set).add(item.id)))}
            />
          )
        })}
      </div>

      <div className="hero-text">
        <h1 id="hero-title">See every home by day and after dark</h1>
        <div>
          <p>
            {site.name} helps you buy, sell, rent and look after homes in {site.area}. Drag the sun to see how this pair of houses in
            Bolarum changes.
          </p>
          <div className="hero-actions">
            <a className="button" href={to('/homes/')}>
              See the homes
            </a>
            <BookLink className="button button-line">Book two visits</BookLink>
          </div>
        </div>
      </div>

      <div className="hero-dial">
        <p className="hero-hour" id="hero-look">
          <strong>
            {clock(Math.round(minutes / 5) * 5)} <span>{hour.name}</span>
          </strong>
          <span>{hour.look}</span>
        </p>
        <button
          className="hero-now"
          onClick={() => {
            take()
            travel(minutes, minutesInHyderabad())
          }}
        >
          <Clock aria-hidden="true" />
          Now in Hyderabad{now !== undefined && `, ${clock(now)}`}
        </button>
        <div className="sun">
          <input
            type="range"
            aria-label="Time of day"
            aria-describedby="hero-look"
            aria-valuetext={`${clock(Math.round(minutes / 5) * 5)}, ${hour.name}`}
            min={first}
            max={last}
            step={5}
            value={Math.round(minutes / 5) * 5}
            onPointerDown={take}
            onKeyDown={take}
            onChange={(event) => {
              take()
              setMinutes(Number(event.target.value))
            }}
            style={{ '--moon': Math.min(1, Math.max(0, (minutes - 1060) / 90)) } as CSSProperties}
          />
          <div className="sun-marks" aria-hidden="true">
            {hours.map((item) => (
              <span key={item.id} data-on={item === hour || undefined} style={{ left: `${((item.minutes - first) / (last - first)) * 100}%` }}>
                {item.name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
