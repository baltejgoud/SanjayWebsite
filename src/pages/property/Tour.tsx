import { Play } from 'lucide-react'
import { lazy, Suspense, useState } from 'react'
import { Picture } from '../../components/Picture'
import type { Home } from '../../content/homes'
import { Panorama } from './Panorama'

const Explorer = lazy(() => import('../../scene/Explorer'))

/** Nothing heavy loads until someone asks for it. */
export function Tour({ home }: { home: Home }) {
  const { rooms = [], model } = home.tour
  const views = [...rooms.map((room) => room.name), ...(model ? ['3D model'] : [])]
  const [view, setView] = useState<string>()
  const room = rooms.find((item) => item.name === view)

  if (!views.length)
    return (
      <div className="tour-stage">
        <Picture name={home.photos[1].image} alt="" sizes="(width >= 80rem) 80rem, 100vw" />
        <div className="tour-cover">
          <span className="tour-play" aria-hidden="true">
            <Play />
          </span>
          <h3>Walkthrough film goes here</h3>
          <p>This listing is a sample, so there is no film yet.</p>
        </div>
      </div>
    )

  return (
    <>
      <div className="tabs" role="group" aria-label="Choose a view">
        {views.map((name) => (
          <button key={name} aria-pressed={name === view} onClick={() => setView(name)}>
            {name}
          </button>
        ))}
      </div>
      <div className="tour-stage">
        {view === undefined && (
          <>
            <Picture name={home.photos[1].image} alt="" sizes="(width >= 80rem) 80rem, 100vw" />
            <button className="tour-cover" onClick={() => setView(views[0])}>
              <span className="tour-play" aria-hidden="true">
                <Play />
              </span>
              <strong>Look around in 360°</strong>
              <span>Starts in the {views[0].toLowerCase()}</span>
            </button>
          </>
        )}
        {room && <Panorama image={room.image} label={room.name} />}
        {view === '3D model' && (
          <Suspense fallback={<p className="panorama-note">Loading the 3D model</p>}>
            <Explorer home={home} />
          </Suspense>
        )}
      </div>
    </>
  )
}
