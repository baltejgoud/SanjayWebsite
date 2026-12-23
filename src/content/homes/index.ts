import { site } from '../site'
import { bolarum } from './bolarum'
import { samples } from './samples'

export type { Floor, Home, Photo, Place, Room, RoomKind } from './types'

export const homes = [...bolarum, ...(site.showSamples ? samples : [])]
export const findHome = (slug?: string) => homes.find((home) => home.slug === slug)
