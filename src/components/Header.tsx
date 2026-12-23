import * as Dialog from '@radix-ui/react-dialog'
import { ArrowRight, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { services } from '../content/services'
import { nav } from '../content/site'
import { to } from '../lib/url'
import { Logo } from './Logo'
import { BookLink } from './Viewing'

/** `overlay` lets the header sit on a dark photograph until the page scrolls. `home` is the listing on this page, if any. */
export function Header({ path, overlay = false, home }: { path: string; overlay?: boolean; home?: string }) {
  const sentinel = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting))
    observer.observe(sentinel.current!)
    return () => observer.disconnect()
  }, [])
  const current = (href: string) => (path === href ? 'page' : path.startsWith(href) ? true : undefined)

  return (
    <>
      <div ref={sentinel} className="header-sentinel" aria-hidden="true" />
      <header className="header" data-overlay={(overlay && !scrolled) || undefined} data-fixed={overlay || undefined}>
        <Logo />
        <nav aria-label="Main" className="header-nav">
          {nav.map((item) => (
            <a key={item.path} href={to(item.path)} aria-current={current(item.path)}>
              {item.label}
            </a>
          ))}
        </nav>
        <BookLink className="button button-small" home={home}>
          Book a viewing
        </BookLink>
        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="header-menu" aria-label="Open menu">
            <Menu />
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="veil" />
            <Dialog.Content className="menu" aria-describedby={undefined}>
              <Dialog.Title className="sr-only">Menu</Dialog.Title>
              <div className="menu-top">
                <Logo />
                <Dialog.Close className="header-menu" aria-label="Close menu">
                  <X />
                </Dialog.Close>
              </div>
              <nav aria-label="Main" className="menu-main">
                {nav.map((item) => (
                  <a key={item.path} href={to(item.path)} aria-current={current(item.path)}>
                    {item.label} <ArrowRight aria-hidden="true" />
                  </a>
                ))}
              </nav>
              <nav aria-label="Services" className="menu-services">
                {services.map((service) => (
                  <a key={service.slug} href={to(`/services/${service.slug}/`)}>
                    {service.name}
                  </a>
                ))}
              </nav>
              <BookLink className="button" home={home} onOpen={() => setOpen(false)}>
                Book a viewing
              </BookLink>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </header>
    </>
  )
}
