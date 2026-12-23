import 'react'

declare module 'react' {
  /** Lets components pass custom properties, such as --cut, through style. */
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined
  }
}
