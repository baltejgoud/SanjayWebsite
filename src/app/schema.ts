import { homes, type Home } from '../content/homes'
import { site } from '../content/site'

/** Structured data for search engines. Placeholders are left out, so nothing untrue is published. */
export type Schema = { '@type': string } & Record<string, unknown>

export const agency = (): Schema => ({
  '@type': 'RealEstateAgent',
  name: site.name,
  description: `Homes to buy and rent in ${site.area}, shown by day and after dark.`,
  areaServed: [...new Set(homes.map((home) => home.area))],
  address: { '@type': 'PostalAddress', streetAddress: 'Near Bolarum Railway Gate', addressLocality: 'Secunderabad', addressRegion: 'Telangana', addressCountry: 'IN' },
  ...(!site.phone.placeholder && { telephone: site.phone.link }),
  ...(!site.email.placeholder && { email: site.email.link }),
  url: site.url + '/',
})

export const listing = (home: Home): Schema => ({
  '@type': 'RealEstateListing',
  name: home.name,
  description: home.summary,
  about: {
    '@type': home.kind === 'Flat' ? 'Apartment' : 'House',
    name: home.name,
    numberOfBedrooms: home.beds,
    numberOfBathroomsTotal: home.baths,
    floorSize: { '@type': 'QuantitativeValue', value: home.builtUp, unitCode: 'FTK' },
    address: { '@type': 'PostalAddress', addressLocality: home.area, addressRegion: 'Telangana', addressCountry: 'IN' },
  },
  ...(home.priceConfirmed && { offers: { '@type': 'Offer', price: home.price, priceCurrency: 'INR' } }),
})

export const questions = (items: { q: string; a: string }[]): Schema => ({
  '@type': 'FAQPage',
  mainEntity: items.map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
})

export const trail = (steps: [name: string, path: string][]): Schema => ({
  '@type': 'BreadcrumbList',
  itemListElement: steps.map(([name, path], index) => ({ '@type': 'ListItem', position: index + 1, name, item: site.url + path })),
})
