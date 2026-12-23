import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import { App } from './app/App'
import { head } from './app/head'
import { notFound, routes, type Route } from './app/routes'

export { routes, notFound }
export { site } from './content/site'

/** Used by scripts/prerender.mjs to write each page as plain HTML. */
export async function render(route: Route) {
  const { default: Page } = await route.load()
  const html = renderToString(
    <StrictMode>
      <App route={route} Page={Page} />
    </StrictMode>,
  )
  return { html, head: head(route) }
}
