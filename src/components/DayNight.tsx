import { Moon } from 'lucide-react'
import type { Ref } from 'react'
import type { Home } from '../content/homes'
import { Picture } from './Picture'

type Props = { home: Home; night: boolean; sizes: string; eager?: boolean; cut?: number; ref?: Ref<HTMLDivElement> }

/** A home's cover photograph with its night version on top. `cut` is how far across day meets night, in percent. */
export function DayNight({ home, night, sizes, eager, cut, ref }: Props) {
  const cover = home.photos[0]
  return (
    <div
      ref={ref}
      className="day-night"
      data-night={night || undefined}
      data-moving={cut !== undefined || undefined}
      style={{ viewTransitionName: `home-${home.slug}`, '--cut': cut === undefined ? undefined : `${cut}%` }}
    >
      <Picture name={cover.image} alt={`${home.name}. ${cover.caption}.`} sizes={sizes} eager={eager} />
      {cover.night && <Picture className="night" name={cover.night} alt="" sizes={sizes} />}
    </div>
  )
}

export function DayNightButton({ home, night, onChange }: { home: Home; night: boolean; onChange: (night: boolean) => void }) {
  if (!home.photos[0].night) return null
  return (
    <button className="day-night-button" aria-pressed={night} onClick={() => onChange(!night)}>
      <Moon aria-hidden="true" />
      After dark
      <span className="sr-only">, {home.name}</span>
    </button>
  )
}
