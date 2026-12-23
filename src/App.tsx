import { Component, lazy, Suspense, useEffect, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { reduced, set, tour, useSite } from './store'
import { Header, Hero, Curtain, Cursor } from './ui/Chrome'
import { Explorer } from './ui/Explorer'
import { Plans } from './ui/Plans'
import { Location } from './ui/Location'
import { Finishes } from './ui/Finishes'
import { Drawers } from './ui/Drawers'
const Scene = lazy(() => import('./scene/Scene'))
gsap.registerPlugin(ScrollTrigger)
function supportsScene() {
  const gl = document.createElement('canvas').getContext('webgl2')
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return Boolean(gl)
}
if (!supportsScene()) set({ failed: true, ready: true })
class Boundary extends Component<{ children: ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(e: Error) {
    console.error(e)
    set({ failed: true, ready: true })
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
export default function App() {
  const act = useSite((s) => s.act)
  const failed = useSite((s) => s.failed)
  const mood = useSite((s) => s.mood)
  useEffect(() => {
    const lenis = new Lenis({ autoRaf: false, smoothWheel: !reduced, anchors: true })
    tour.scroll = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const tick = (seconds: number) => lenis.raf(seconds * 1000)
    gsap.ticker.add(tick)
    const stage = document.querySelector('.stage')!
    const t = gsap.to(tour, {
      progress: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: stage,
        start: 'top top',
        end: 'bottom bottom',
        scrub: reduced ? true : 1.2,
      },
      onUpdate: () => {
        tour.draw()
        const u = tour.progress
        const act = u < 0.162 ? 0 : u < 0.958 ? 1 : 2,
          step = u < 0.43 ? 0 : u < 0.59 ? 1 : u < 0.723 ? 2 : 3
        if (useSite.getState().act !== act || useSite.getState().step !== step) set({ act, step })
      },
    })
    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      t.scrollTrigger?.kill()
      t.kill()
    }
  }, [])
  return (
    <>
      <Header />
      <main>
        <div className="stage" id="overview" data-act={act} data-dark={mood > 1.55}>
          <div className="sticky-scene">
            {failed ? (
              <picture className="fallback">
                <source media="(max-aspect-ratio: 1.04/1)" srcSet="./narrow.jpg" />
                <img src="./street.jpg" alt="Street view of The Bolarum Two" />
              </picture>
            ) : (
              <Boundary>
                <Suspense fallback={null}>
                  <Scene />
                </Suspense>
              </Boundary>
            )}
            <div className="wash" />
            <Explorer />
          </div>
          <Hero />
          <div id="construction" />
          <div id="residences" />
        </div>
        <Plans />
        <Location />
        <Finishes />
      </main>
      <Drawers />
      <Cursor />
      <Curtain />
    </>
  )
}
