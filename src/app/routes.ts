import type { ComponentType } from 'react'
import { homes, type Home } from '../content/homes'
import type { ImageName } from '../content/images'
import { services, type Service } from '../content/services'
import { site } from '../content/site'
import { shortRupees, rupees } from '../lib/format'
import { agency, listing, questions, trail, type Schema } from './schema'

export type Route = {
  path: string
  title: string
  description: string
  image?: ImageName
  /** Keep out of search engines and the sitemap. */
  hidden?: boolean
  /** The header lies over the photograph at the top of the page. */
  overlay?: boolean
  schema?: Schema[]
  load: () => Promise<{ default: ComponentType<any> }>
  /** Source file, so the build can preload its script. */
  module: string
  props?: { home?: Home; service?: Service }
}

const homeRoute = (home: Home): Route => ({
  path: `/homes/${home.slug}/`,
  title: `${home.name}, ${home.area}: ${home.beds} bedrooms ${home.listing === 'sale' ? 'for sale' : 'to rent'}`,
  description: `${home.summary} ${home.beds} bedrooms, ${home.baths} bathrooms, ${home.parking} parking, ${home.builtUp.toLocaleString('en-IN')} sq ft${
    home.priceConfirmed ? `, ${home.listing === 'sale' ? shortRupees(home.price) : `${rupees(home.price)} a month`}` : ''
  }.`,
  image: home.photos[0].image,
  hidden: home.sample,
  schema: [listing(home), trail([['Homes', '/homes/'], [home.name, `/homes/${home.slug}/`]])],
  load: () => import('../pages/property/Property'),
  module: 'src/pages/property/Property.tsx',
  props: { home },
})

const serviceRoute = (service: Service): Route => ({
  path: `/services/${service.slug}/`,
  title: `${service.name} in ${site.area}`,
  description: service.description,
  image: service.image,
  schema: [questions(service.questions), trail([['Services', '/services/'], [service.name, `/services/${service.slug}/`]])],
  load: () => import('../pages/services/Service'),
  module: 'src/pages/services/Service.tsx',
  props: { service },
})

export const routes: Route[] = [
  {
    path: '/',
    title: `${site.name}: homes in ${site.area}, seen by day and after dark`,
    description: `Buy, sell, rent and manage homes in Bolarum, Alwal, Kompally and Sainikpuri with ${site.name}. Two visits to every home, one in daylight and one after dark.`,
    image: 'street-golden',
    overlay: true,
    schema: [agency()],
    load: () => import('../pages/home/Home'),
    module: 'src/pages/home/Home.tsx',
  },
  {
    path: '/homes/',
    title: `Homes for sale and rent in ${site.area}`,
    description: `Houses, villas and flats to buy and rent in ${site.area}, with floor plans, tours and photographs by day and after dark.`,
    image: 'street-morning',
    load: () => import('../pages/Homes'),
    module: 'src/pages/Homes.tsx',
  },
  ...homes.map(homeRoute),
  {
    path: '/services/',
    title: 'Buying, selling, renting, management, valuation and advice',
    description: `What ${site.name} does for buyers, sellers, tenants and landlords in ${site.area}, with the steps and costs for each service.`,
    image: 'street-afternoon',
    load: () => import('../pages/services/Services'),
    module: 'src/pages/services/Services.tsx',
  },
  ...services.map(serviceRoute),
  {
    path: '/about/',
    title: `About ${site.agent} and the agency`,
    description: `${site.name} is a small agency near Bolarum Railway Gate that shows every home twice: in daylight and after dark.`,
    image: 'street-dusk',
    schema: [agency()],
    load: () => import('../pages/About'),
    module: 'src/pages/About.tsx',
  },
  {
    path: '/contact/',
    title: 'Contact and viewings',
    description: `Ask about a home, book a viewing or request a valuation from ${site.name}, near Bolarum Railway Gate, Secunderabad.`,
    image: 'street-dusk',
    schema: [agency()],
    load: () => import('../pages/Contact'),
    module: 'src/pages/Contact.tsx',
  },
]

export const notFound: Route = {
  path: '/404/',
  title: 'Page not found',
  description: 'That page does not exist.',
  hidden: true,
  load: () => import('../pages/NotFound'),
  module: 'src/pages/NotFound.tsx',
}

export const findRoute = (path: string) => routes.find((route) => route.path === path) ?? notFound
