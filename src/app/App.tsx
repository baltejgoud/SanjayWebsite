import type { ComponentType } from 'react'
import { Footer } from '../components/Footer'
import { Header } from '../components/Header'
import { ViewingProvider } from '../components/Viewing'
import type { Route } from './routes'

export function App({ route, Page }: { route: Route; Page: ComponentType<any> }) {
  return (
    <ViewingProvider>
      <a className="button skip" href="#main">
        Skip to content
      </a>
      <Header path={route.path} overlay={route.overlay} home={route.props?.home?.slug} />
      <main id="main" tabIndex={-1}>
        <Page {...route.props} />
      </main>
      <Footer />
    </ViewingProvider>
  )
}
