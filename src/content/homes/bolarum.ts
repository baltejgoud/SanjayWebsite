import type { Floor, Home, Room } from './types'

/** The Bolarum Two: a mirrored pair of houses near Bolarum Railway Gate. */

const ground: Room[] = [
  { name: 'Living', kind: 'living', x: 0, y: 0, w: 210, h: 164, faces: 'North-east', air: 'North and east', ceiling: '6.2 m', photo: 'r01-living' },
  { name: 'Dining', kind: 'dining', x: 210, y: 0, w: 128, h: 164, faces: 'North', air: 'North and courtyard', ceiling: '3.2 m', photo: 'r01-kitchen' },
  { name: 'Kitchen', kind: 'kitchen', x: 338, y: 0, w: 142, h: 164, faces: 'South-east', air: 'East and south', ceiling: '3.2 m', photo: 'r01-kitchen' },
  { name: 'Courtyard', kind: 'garden', x: 0, y: 164, w: 150, h: 120, faces: 'Centre', air: 'Open to the sky', ceiling: 'Open', photo: 'r01-courtyard' },
  { name: 'Foyer', kind: 'entry', x: 150, y: 164, w: 188, h: 120, faces: 'East', air: 'Entrance and courtyard', ceiling: '3.2 m' },
  { name: 'Guest suite', kind: 'bed', x: 338, y: 164, w: 142, h: 180, faces: 'South-west', air: 'South and west', ceiling: '3.2 m' },
  { name: 'Parking', kind: 'parking', x: 0, y: 284, w: 230, h: 116, faces: 'North-west', air: 'Open bay', ceiling: '3.1 m', photo: 'r01-gate' },
  { name: 'Stair', kind: 'stair', x: 230, y: 284, w: 108, h: 116, faces: 'West', air: 'Skylight', ceiling: '3.2 m' },
  { name: 'Lift', kind: 'lift', x: 338, y: 344, w: 142, h: 56, faces: 'West', air: 'Lobby', ceiling: '2.6 m' },
]
const first: Room[] = [
  { name: 'Living void', kind: 'void', x: 0, y: 0, w: 210, h: 164, faces: 'North-east', air: 'North and east', ceiling: '6.2 m', photo: 'r01-living' },
  { name: 'Bedroom 2', kind: 'bed', x: 210, y: 0, w: 135, h: 164, faces: 'North', air: 'North and courtyard', ceiling: '3.3 m' },
  { name: 'Bedroom 3', kind: 'bed', x: 345, y: 0, w: 135, h: 164, faces: 'South-east', air: 'East and south', ceiling: '3.3 m' },
  { name: 'Court void', kind: 'void', x: 0, y: 164, w: 150, h: 120, faces: 'Centre', air: 'Open to the sky', ceiling: 'Open', photo: 'r01-courtyard' },
  { name: 'Family lounge', kind: 'lounge', x: 150, y: 164, w: 195, h: 120, faces: 'East', air: 'East and courtyard', ceiling: '3.3 m' },
  { name: 'Main suite', kind: 'bed', x: 345, y: 164, w: 135, h: 180, faces: 'South-west', air: 'South and west', ceiling: '3.3 m', photo: 'r01-bedroom' },
  { name: 'Balcony', kind: 'terrace', x: 0, y: 284, w: 230, h: 116, faces: 'North-west', air: 'Open air', ceiling: '3.2 m' },
  { name: 'Stair', kind: 'stair', x: 230, y: 284, w: 115, h: 116, faces: 'West', air: 'Skylight', ceiling: '3.3 m' },
  { name: 'Lift', kind: 'lift', x: 345, y: 344, w: 135, h: 56, faces: 'West', air: 'Lobby', ceiling: '2.6 m' },
]
const roof: Room[] = [
  { name: 'Sky deck', kind: 'terrace', x: 0, y: 0, w: 240, h: 164, faces: 'North-east', air: 'Open air', ceiling: 'Pergola', photo: 'r01-terrace' },
  { name: 'Terrace garden', kind: 'garden', x: 240, y: 0, w: 240, h: 164, faces: 'North', air: 'Open air', ceiling: 'Open' },
  { name: 'Court void', kind: 'void', x: 0, y: 164, w: 150, h: 120, faces: 'Centre', air: 'Open to the sky', ceiling: 'Open', photo: 'r01-courtyard' },
  { name: 'Lounge', kind: 'lounge', x: 150, y: 164, w: 195, h: 120, faces: 'East', air: 'East and courtyard', ceiling: '3.0 m' },
  { name: 'Pantry', kind: 'utility', x: 345, y: 164, w: 135, h: 180, faces: 'South-west', air: 'South and west', ceiling: '3.0 m' },
  { name: 'Sun terrace', kind: 'terrace', x: 0, y: 284, w: 230, h: 116, faces: 'North-west', air: 'Open air', ceiling: 'Open' },
  { name: 'Stair', kind: 'stair', x: 230, y: 284, w: 115, h: 116, faces: 'West', air: 'Skylight', ceiling: '3.0 m' },
  { name: 'Lift', kind: 'lift', x: 345, y: 344, w: 135, h: 56, faces: 'West', air: 'Lobby', ceiling: '2.6 m' },
]
const floors: Floor[] = [
  { name: 'Ground floor', rooms: ground },
  { name: 'First floor', rooms: first },
  { name: 'Terrace', rooms: roof },
]

const swap: Record<string, string> = { east: 'west', west: 'east' }
const flip = (text: string) =>
  text.replace(/east|west/gi, (word) => {
    const other = swap[word.toLowerCase()]
    return word[0] === word[0].toUpperCase() ? other[0].toUpperCase() + other.slice(1) : other
  })

/** Residence 02 is residence 01 reflected, with its own photographs. */
const mirrored: Floor[] = floors.map((floor) => ({
  ...floor,
  rooms: floor.rooms.map((room) => ({
    ...room,
    x: 480 - room.x - room.w,
    faces: flip(room.faces),
    air: flip(room.air),
    photo: room.photo?.replace('r01', 'r02') as Room['photo'],
  })),
}))

const shared = {
  kind: 'Villa',
  listing: 'sale' as const,
  priceConfirmed: false,
  availability: 'In design',
  address: 'Near Bolarum Railway Gate, Secunderabad 500010',
  area: 'Bolarum',
  coords: [17.5337, 78.5153] as [number, number],
  beds: 4,
  baths: 4,
  parking: 2,
  plot: 2850,
  furnishing: 'Fitted kitchen and wardrobes',
  sample: false,
  planNote: 'Concept plans with indicative dimensions. Final specifications depend on approval.',
  neighbourhood:
    'Bolarum sits among the old trees of the cantonment belt. The MMTS suburban line runs from Bolarum station towards Secunderabad, and the roads to Alwal and Kompally are close by.',
  places: [
    { name: 'Bolarum MMTS station', km: 1.5, minutes: 5, bearing: 22 },
    { name: 'Alwal', km: 4, minutes: 12, bearing: 196 },
    { name: 'Kompally', km: 6, minutes: 16, bearing: 282 },
    { name: 'Trimulgherry', km: 7, minutes: 20, bearing: 158 },
    { name: 'Cantonment greens', km: 8, minutes: 22, bearing: 128 },
    { name: 'Secunderabad Junction', km: 12, minutes: 35, bearing: 176 },
  ],
}

const features: Home['features'] = [
  {
    title: 'Double-height living',
    text: 'A two-storey void brings daylight deep into the living room. Sliding glass opens it to the garden.',
    fact: '6.2 m clear height',
  },
  {
    title: 'Private courtyard',
    text: 'An open court between the stair and the dining room draws air through both floors.',
    fact: '3.0 × 3.6 m',
  },
  {
    title: 'Main balcony',
    text: 'A deep overhang and a screen of upright teak fins shade the main suite from afternoon glare.',
    fact: '1.8 m deep',
  },
  {
    title: 'Sky deck',
    text: 'A slatted pergola on the roof throws moving bands of shade across an open-air lounge.',
    fact: '24 m² lounge',
  },
  {
    title: 'Covered parking for two',
    text: 'A recessed arrival court shelters two cars, with a separate gate for people on foot.',
    fact: '5.8 × 5.5 m',
  },
]

const amenities: Home['amenities'] = [
  { group: 'Inside', items: ['Four bedrooms, each with a bathroom', 'Double-height living room', 'Island kitchen with pantry', 'Family lounge upstairs', 'Skylit staircase', 'Provision for a private lift'] },
  { group: 'Outside', items: ['Planted courtyard', 'Balcony with teak screen', 'Roof deck with pergola', 'Terrace garden', 'Street planting and garden lighting'] },
  { group: 'Practical', items: ['Two covered car spaces', 'Separate pedestrian gate', 'Double-glazed acoustic glass', 'Cross-ventilation in every main room'] },
]

export const bolarum: Home[] = [
  {
    ...shared,
    slug: 'bolarum-residence-01',
    name: 'Bolarum Two, Residence 01',
    summary: 'The east-facing house of the pair, in pale stone and teak, built around an open courtyard.',
    price: 34500000,
    builtUp: 3640,
    facing: 'East',
    photos: [
      { image: 'r01-gate', night: 'r01-gate-night', caption: 'The street front and entrance gate' },
      { image: 'r01-living', caption: 'Double-height living room, open to the garden' },
      { image: 'r01-kitchen', caption: 'Kitchen island and family dining' },
      { image: 'r01-courtyard', caption: 'Courtyard with a champa tree' },
      { image: 'r01-bedroom', caption: 'Main suite behind the teak screen' },
      { image: 'r01-bath', caption: 'Main bathroom' },
      { image: 'r01-terrace', caption: 'Sky deck at sunset' },
    ],
    description: [
      'Residence 01 is one of two independent houses that share a boundary near Bolarum Railway Gate. It faces east, so the living room and kitchen get the morning sun and the bedrooms stay out of the worst of the afternoon.',
      'The plan turns around a courtyard. You see it from the front door, the dining table and the landing upstairs, and it pulls a breeze through both floors. The living room rises the full height of the house beside it.',
      'Upstairs, teak fins shade the main suite and its balcony. On the roof there is a covered deck for evenings, a planted terrace, and a small pantry so you are not carrying trays up two floors.',
    ],
    features,
    amenities,
    floors,
    tour: {
      rooms: [
        { name: 'Living room', image: 'r01-living-360' },
        { name: 'Courtyard', image: 'r01-courtyard-360' },
      ],
      model: 1,
    },
    materials: [
      { name: 'Burma teak louvres', text: 'Upright fins temper the light on the upper floor.' },
      { name: 'Italian Statuario marble', text: 'Fine grey veins run across the pale stone of the kitchen island and worktops.' },
      { name: 'Board-formed concrete', text: 'The grain of the timber mould stays in the cast surface.' },
      { name: 'Double-glazed acoustic glass', text: 'Paired panes soften the sound of the street.' },
    ],
    twin: 'bolarum-residence-02',
  },
  {
    ...shared,
    slug: 'bolarum-residence-02',
    name: 'Bolarum Two, Residence 02',
    summary: 'The west-facing twin, with a cooler palette of Kota stone, walnut and board-marked concrete.',
    price: 33500000,
    builtUp: 3590,
    facing: 'West',
    photos: [
      { image: 'r02-gate', night: 'r02-gate-night', caption: 'The street front and garage gate' },
      { image: 'r02-living', caption: 'Double-height living room with a concrete wall' },
      { image: 'r02-kitchen', caption: 'Kitchen in walnut and dark marble' },
      { image: 'r02-courtyard', caption: 'Courtyard and water channel' },
      { image: 'r02-bedroom', caption: 'Main suite' },
      { image: 'r02-terrace', caption: 'Sky deck at sunset' },
    ],
    description: [
      'Residence 02 mirrors its neighbour and faces west. The evening sun reaches the living room and the roof deck, and the teak screen and deep overhangs are there to keep the heat off the bedrooms.',
      'The rooms are finished in cooler tones: grey-green Kota stone underfoot, board-marked concrete on the tall living room wall, and dark walnut joinery. The courtyard sits at the centre, with a narrow water channel along one side.',
      'It is slightly smaller than Residence 01, at 3,590 sq ft, with the same four bedrooms, the same roof deck and the same covered parking for two.',
    ],
    features,
    amenities,
    floors: mirrored,
    tour: {
      rooms: [
        { name: 'Living room', image: 'r02-living-360' },
        { name: 'Courtyard', image: 'r02-courtyard-360' },
      ],
      model: 2,
    },
    materials: [
      { name: 'Kota stone', text: 'A dense grey-green limestone underfoot. Cool in summer and hard to mark.' },
      { name: 'Board-formed concrete', text: 'The grain of the timber mould stays in the surface.' },
      { name: 'Walnut', text: 'Joinery, wall panels and the kitchen.' },
      { name: 'Double-glazed acoustic glass', text: 'Paired panes soften the sound of the street.' },
    ],
    twin: 'bolarum-residence-01',
  },
]
