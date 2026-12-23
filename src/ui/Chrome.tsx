import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUpRight, ChevronDown, Sunrise, Sun, Moon, Check } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { brand, go, moods, reduced, set, useSite, visit } from '../store'
export const links = [
  ['Overview', 'overview'],
  ['Residences', 'residences'],
  ['Floor Plans', 'plans'],
  ['Location', 'location'],
  ['Materials', 'materials'],
]
export function Logo() {
  return (
    <button
      className="logo flex items-center"
      aria-label="Sanjay Estates home"
      onClick={() => go('overview')}
    >
      <img src="./mark.svg" alt="" />
      <span>
        {brand.name}
        <small>{brand.suffix}</small>
      </span>
    </button>
  )
}
export function Header() {
  const [scrolled, update] = useState(false),
    [active, select] = useState('overview')
  useEffect(() => {
    const scroll = () => {
      update(window.scrollY > 40)
      select(
        links
          .filter(
            ([, id]) =>
              (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <
              innerHeight * 0.48,
          )
          .at(-1)?.[1] ?? 'overview',
      )
    }
    scroll()
    window.addEventListener('scroll', scroll)
    return () => window.removeEventListener('scroll', scroll)
  }, [])
  return (
    <header className={'flex items-center justify-between ' + (scrolled ? 'scrolled' : '')}>
      <Logo />
      <nav className="flex items-center">
        {links.map(([label, id]) => (
          <button className={active === id ? 'active' : ''} key={id} onClick={() => go(id)}>
            {label}
          </button>
        ))}
      </nav>
      <div className="flex items-center gap-5">
        <button className="action" onClick={visit}>
          Schedule Visit <ArrowUpRight size={17} />
        </button>
        <button className="hamburger" aria-label="Open menu" onClick={() => set({ drawer: 'menu' })}>
          <i />
          <i />
        </button>
      </div>
    </header>
  )
}
export function Lighting() {
  const mood = useSite((s) => s.mood),
    [open, toggle] = useState(false),
    ref = useRef<HTMLDivElement>(null)
  const icons = [Sunrise, Sun, Moon],
    Icon = icons[Math.round(mood)]
  useEffect(() => {
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) toggle(false)
    }
    document.addEventListener('pointerdown', close)
    return () => document.removeEventListener('pointerdown', close)
  }, [])
  return (
    <div
      className="light-select"
      ref={ref}
      onKeyDown={(e) => {
        if (e.key === 'Escape') toggle(false)
      }}
    >
      <button
        className="frost flex items-center gap-3"
        aria-expanded={open}
        onClick={() => toggle(!open)}
      >
        <Icon size={19} />
        {moods[Math.round(mood)]}
        <ChevronDown size={15} />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            className="choices frost"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
          >
            {moods.map((name, i) => {
              const Symbol = icons[i]
              return (
                <button
                  key={name}
                  onClick={() => {
                    set({ mood: i })
                    toggle(false)
                  }}
                >
                  <Symbol size={16} />
                  {name}
                  {i === Math.round(mood) && <Check size={14} />}
                </button>
              )
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
let audio: AudioContext | undefined
function chime() {
  if (!useSite.getState().sound || !window.AudioContext) return
  audio ??= new AudioContext()
  const note = audio.createOscillator(),
    gain = audio.createGain()
  note.frequency.value = 520
  note.connect(gain)
  gain.connect(audio.destination)
  gain.gain.value = 0.038
  gain.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.27)
  note.start()
  note.stop(audio.currentTime + 0.3)
}
function Sound() {
  const sound = useSite((s) => s.sound)
  return (
    <button
      className="sound frost flex items-center justify-center gap-[3px]"
      aria-label="Interface sound"
      aria-pressed={sound}
      onClick={() => set({ sound: !sound })}
    >
      {[6, 13, 20, 10, 15, 6].map((h, i) => (
        <i key={i} style={{ height: h, animationDelay: i * 0.14 + 's' }} />
      ))}
    </button>
  )
}
export function Hero() {
  const failed = useSite((s) => s.failed)
  return (
    <section className="hero">
      <div className="intro">
        <p className="eyebrow">
          <i /> Bolarum, Hyderabad
        </p>
        <h1>
          <span>
            <b>The Bolarum</b>
          </span>
          <span>
            <b>
              <em>Two</em>
            </b>
          </span>
        </h1>
        <p className="subtitle">Two Independent Architectural Residences</p>
        <button className="explore-link" onClick={() => go('residences')} data-cursor="EXPLORE">
          Explore Residences <ArrowUpRight size={19} />
        </button>
      </div>
      <div className="hero-foot flex items-center justify-between">
        <button className="scroll micro flex items-center gap-4" onClick={() => go('construction')}>
          <span>
            <ArrowDown size={17} />
          </span>
          Scroll to discover
        </button>
        <div className="coordinates micro">17.5337° N &nbsp; · &nbsp; 78.5153° E</div>
        <div className="flex items-center gap-3">
          <Sound />
          {!failed && <Lighting />}
        </div>
      </div>
    </section>
  )
}
export function Curtain() {
  const ready = useSite((s) => s.ready),
    [progress, count] = useState(0)
  useEffect(() => {
    let frame = 0
    const start = performance.now()
    function tick() {
      const p = Math.min(1, (performance.now() - start) / (reduced ? 1 : 990))
      count(Math.round((1 - (1 - p) ** 2) * 96))
      if (p < 1) frame = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(frame)
  }, [])
  const complete = ready && progress === 96
  return (
    <div className={'curtain ' + (complete ? 'done' : '')} aria-hidden>
      <svg viewBox="0 0 310 110" width="255" fill="none" stroke="currentColor" strokeWidth=".9">
        <path
          pathLength="1"
          d="M0 104H310M12 104V29H144V104H167V29H298V104M12 66H144M167 66H298M23 66V104M102 66V104M209 66V104M287 66V104M16 29V66H87V29M294 29V66H221V29M21 29V9H102V29M202 29V9H287V29M99 32V65M105 32V65M111 32V65M117 32V65M123 32V65M129 32V65M135 32V65M176 32V65M182 32V65M188 32V65M194 32V65M200 32V65M206 32V65M212 32V65"
        />
      </svg>
      <span className="micro">{complete ? 100 : String(progress).padStart(3, '0')}%</span>
    </div>
  )
}
export function Cursor() {
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const n = el.current!,
        target = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]')
      n.textContent = target?.dataset.cursor ?? ''
      n.style.opacity = target ? '1' : '0'
      const rect = target?.getBoundingClientRect()
      const pull = rect && rect.width < 330 ? 0.14 : 0
      const x = e.clientX + ((rect ? rect.left + rect.width / 2 : 0) - e.clientX) * pull
      const y = e.clientY + ((rect ? rect.top + rect.height / 2 : 0) - e.clientY) * pull
      n.style.transform = 'translate3d(' + (x + 14) + 'px,' + (y + 16) + 'px,0)'
    }
    const clear = () => {
      if (el.current) el.current.style.opacity = '0'
    }
    window.addEventListener('scroll', clear)
    document.addEventListener('click', chime)
    document.addEventListener('pointermove', move)
    return () => {
      window.removeEventListener('scroll', clear)
      document.removeEventListener('pointermove', move)
      document.removeEventListener('click', chime)
    }
  }, [])
  return <div className="cursor micro" ref={el} />
}
