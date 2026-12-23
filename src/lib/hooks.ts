import { useEffect, useRef, useState, useSyncExternalStore } from 'react'

function subscribe(query: string) {
  return (notify: () => void) => {
    const media = matchMedia(query)
    media.addEventListener('change', notify)
    return () => media.removeEventListener('change', notify)
  }
}
export function useMedia(query: string) {
  return useSyncExternalStore(subscribe(query), () => matchMedia(query).matches, () => false)
}
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')

/** True once the page has loaded and the browser is idle. Never true for visitors saving data. */
export function useIdle() {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    if ((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData) return
    let timer = 0
    const start = () => (timer = window.setTimeout(() => setIdle(true), 350))
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      clearTimeout(timer)
      window.removeEventListener('load', start)
    }
  }, [])
  return idle
}

/**
 * Radix returns focus to its own trigger when a dialog closes. For dialogs opened from many places,
 * call `remember` on opening and pass `restore` to onCloseAutoFocus.
 */
export function useReturnFocus() {
  const opener = useRef<Element>(null)
  return {
    remember: () => void (opener.current = document.activeElement),
    restore: (event: Event) => {
      event.preventDefault()
      if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true })
    },
  }
}
