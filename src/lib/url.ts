const base = import.meta.env.BASE_URL.replace(/\/$/, '')

/** Prefix a site path with the folder the site is hosted in. */
export const to = (path: string) => base + path
/** The opposite: the site path for the current address. */
export const fromLocation = (pathname: string) => {
  const path = pathname.startsWith(base) ? pathname.slice(base.length) : pathname
  return path.replace(/index\.html$/, '').replace(/([^/])$/, '$1/') || '/'
}
