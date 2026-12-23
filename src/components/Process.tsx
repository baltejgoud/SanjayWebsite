import { useEffect, useRef, useState } from 'react'
import type { ImageName } from '../content/images'
import { steps } from '../content/site'
import { Picture } from './Picture'

/** Four steps beside one street, which moves from morning to night as you read. */
export function Process() {
  const [active, setActive] = useState(0)
  const list = useRef<HTMLOListElement>(null)
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => entry.isIntersecting && setActive(Number((entry.target as HTMLElement).dataset.step))),
      { rootMargin: '-55% 0px -40%' },
    )
    list.current!.querySelectorAll('li').forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="process">
      <div className="process-photo" aria-hidden="true">
        {steps.map((step, index) => (
          <Picture key={step.image} name={step.image as ImageName} alt="" sizes="(width >= 60rem) 58vw, 100vw" style={{ opacity: index <= active ? 1 : 0 }} />
        ))}
      </div>
      <ol ref={list}>
        {steps.map((step, index) => (
          <li key={step.title} data-step={index} data-on={active === index || undefined}>
            <span aria-hidden="true">{index + 1}</span>
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </div>
  )
}
