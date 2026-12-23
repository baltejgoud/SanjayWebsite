import { useEffect, useRef } from 'react'
import { ArrowUp, ArrowUpRight, ArrowLeft, ArrowRight } from 'lucide-react'
import gsap from 'gsap'
import type { Surface } from '../scene/materials'
import { go, reduced, visit } from '../store'
import { Logo } from './Chrome'

const samples: [Surface, string, string][] = [
  [
    'concrete',
    'Board-Formed Concrete',
    'Horizontal grain records the timber mould in the cast surface.',
  ],
  ['wood', 'Burma Teak Louvers', 'Vertical fins temper the light on the upper floor.'],
  [
    'marble',
    'Italian Statuario Marble',
    'Fine grey veins run across the pale stone of the living spaces.',
  ],
  ['glass', 'Double-Glazed Acoustic Glass', 'Paired panes soften the sound of the street.'],
]
function Sample({ index }: { index: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [surface, name, description] = samples[index]
  useEffect(() => {
    const el = ref.current!
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        void import('../scene/materials').then(({ finish }) => {
          if (el.isConnected) el.prepend(finish(surface, 768).canvas)
        })
        io.disconnect()
      },
      { rootMargin: '600px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [surface])
  return (
    <article data-cursor="VIEW">
      <div
        ref={ref}
        className={'sample ' + surface}
        onPointerMove={(e) => {
          if (reduced || e.pointerType !== 'mouse') return
          const rect = e.currentTarget.getBoundingClientRect()
          gsap.to(e.currentTarget.firstChild, {
            x: (e.clientX - rect.left - rect.width / 2) * 0.13,
            y: (e.clientY - rect.top - rect.height / 2) * 0.14,
            duration: 0.65,
            overwrite: true,
          })
        }}
        onPointerLeave={(e) => gsap.to(e.currentTarget.firstChild, { x: 0, y: 0, overwrite: true })}
      >
        <span className="micro">0{index + 1} / 04</span>
      </div>
      <h3>{name}</h3>
      <p>{description}</p>
    </article>
  )
}
export function Finishes() {
  const rail = useRef<HTMLDivElement>(null)
  function shift(amount: number) {
    const el = rail.current!
    el.scrollBy({
      left: amount * ((el.firstChild as HTMLElement).offsetWidth + 24),
      behavior: reduced ? 'instant' : 'smooth',
    })
  }
  useEffect(() => {
    const el = rail.current!
    const wheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey) return
      if (
        (el.scrollLeft < 1 && e.deltaY < 0) ||
        (el.scrollLeft + el.clientWidth > el.scrollWidth - 2 && e.deltaY > 0)
      )
        return
      e.preventDefault()
      el.scrollLeft += e.deltaY
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])
  return (
    <>
      <section id="materials" className="block-section">
        <div className="section-head">
          <div>
            <p className="eyebrow">
              <i />
              Finishes
            </p>
            <h2>
              Material <em>palette</em>
            </h2>
          </div>
          <div className="carousel-nav flex gap-2">
            <button aria-label="Previous finish" onClick={() => shift(-1)}>
              <ArrowLeft />
            </button>
            <button aria-label="Next finish" onClick={() => shift(1)}>
              <ArrowRight />
            </button>
          </div>
        </div>
        <div className="rail" ref={rail} data-lenis-prevent-wheel="">
          {samples.map(([id], i) => (
            <Sample key={id} index={i} />
          ))}
        </div>
      </section>
      <footer>
        <p className="eyebrow">
          <i />
          The Bolarum Two
        </p>
        <button className="footer-cta" onClick={visit}>
          Schedule a <em>Private Site Visit</em>
          <ArrowUpRight />
        </button>
        <div className="footer-row flex items-center justify-between">
          <Logo />
          <p className="micro">Near Bolarum Railway Gate · Secunderabad, Telangana</p>
          <button className="flex gap-3 items-center" onClick={() => go('overview')}>
            Back to top <ArrowUp size={16} />
          </button>
        </div>
      </footer>
    </>
  )
}
