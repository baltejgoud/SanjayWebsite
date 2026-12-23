import type { ImageName } from '../images'

export type RoomKind =
  | 'living' | 'dining' | 'kitchen' | 'bed' | 'bath' | 'stair' | 'lift' | 'parking'
  | 'garden' | 'void' | 'terrace' | 'entry' | 'lounge' | 'utility'

/** Plans are drawn on a grid of 40 units to the metre. */
export type Room = {
  name: string
  kind: RoomKind
  x: number
  y: number
  w: number
  h: number
  faces: string
  air: string
  ceiling: string
  /** Gallery image that shows this room. */
  photo?: ImageName
}
export type Floor = { name: string; rooms: Room[] }

export type Photo = { image: ImageName; caption: string; night?: ImageName }
export type Place = { name: string; km: number; minutes: number; bearing: number }

export type Home = {
  slug: string
  name: string
  kind: string
  summary: string
  listing: 'sale' | 'rent'
  /** Rupees. Monthly for rentals. */
  price: number
  /** False until the owner has confirmed the figure. */
  priceConfirmed: boolean
  rent?: { depositMonths: number; maintenance: number }
  availability: string
  address: string
  area: string
  coords: [lat: number, lon: number]
  beds: number
  baths: number
  parking: number
  builtUp: number
  plot?: number
  facing: string
  furnishing: string
  /** Marks listings written to show how the site works. They are labelled and kept out of search engines. */
  sample: boolean
  photos: Photo[]
  description: string[]
  features: { title: string; text: string; fact: string }[]
  amenities: { group: string; items: string[] }[]
  floors: Floor[]
  planNote: string
  tour: { rooms?: { name: string; image: ImageName }[]; model?: 1 | 2 }
  materials?: { name: string; text: string }[]
  neighbourhood: string
  places: Place[]
  twin?: string
}
