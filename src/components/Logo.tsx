import { to } from '../lib/url'

export function Mark() {
  return (
    <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
      <path d="M3 42V14L21 5V42H3ZM21 16L39 7V42H21M9 42V18L15 15V42M27 42V20L33 17V42M39 20L45 17V42H39" />
    </svg>
  )
}
export function Logo() {
  return (
    <a href={to('/')} className="logo" aria-label="Sanjay Estates, home">
      <Mark />
      <span>Sanjay Estates</span>
    </a>
  )
}
