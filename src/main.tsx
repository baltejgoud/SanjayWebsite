import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { App } from './app/App'
import { findRoute } from './app/routes'
import { fromLocation } from './lib/url'
import './styles/index.css'

const root = document.getElementById('root')!
const route = findRoute(fromLocation(location.pathname))
const { default: Page } = await route.load()
const app = (
  <StrictMode>
    <App route={route} Page={Page} />
  </StrictMode>
)

// Built pages arrive as finished HTML. The dev server sends an empty one.
if (root.firstElementChild) hydrateRoot(root, app)
else {
  document.title = route.title
  createRoot(root).render(app)
}
