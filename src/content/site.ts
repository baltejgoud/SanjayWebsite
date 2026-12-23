/**
 * Everything about the business in one place.
 * Fields marked REPLACE hold placeholders: fill them in before the site goes live.
 */
export const site = {
  name: 'Sanjay Estates',
  agent: 'Sanjay',
  area: 'north Hyderabad',
  /**
   * The live address, without a slash at the end. The build takes the folder (/SanjayWebsite) from here,
   * so moving to your own domain means changing this one line.
   */
  url: 'https://baltejgoud.github.io/SanjayWebsite',
  /** REPLACE: phone in international format, digits only for the link. */
  phone: { label: '+91 00000 00000', link: '', placeholder: true },
  /** REPLACE */
  email: { label: 'hello@example.com', link: '', placeholder: true },
  /** REPLACE: a Telangana RERA agent registration number is required on property advertising. */
  rera: '',
  office: 'Near Bolarum Railway Gate, Secunderabad, Telangana',
  hours: 'Every day, 9 am to 8 pm',
  /** REPLACE: a form service or API that accepts JSON by POST. Until then, forms run as a preview and send nothing. */
  enquiryEndpoint: '',
  /** Sample listings and quotes are labelled on the page. Set to false to leave them out of the build. */
  showSamples: true,
}

export const nav = [
  { label: 'Homes', path: '/homes/' },
  { label: 'Services', path: '/services/' },
  { label: 'About', path: '/about/' },
  { label: 'Contact', path: '/contact/' },
]

/** One street, seven times of day. Images are public/images/street-*.avif. */
export const hours = [
  { id: 'dawn', minutes: 360, name: 'Dawn', look: 'Stand outside and listen for the road, the trains and the neighbours.' },
  { id: 'morning', minutes: 510, name: 'Morning', look: 'See which rooms wake up with the sun.' },
  { id: 'noon', minutes: 750, name: 'Noon', look: 'Go up to the top floor and feel how hot it gets.' },
  { id: 'afternoon', minutes: 960, name: 'Afternoon', look: 'Check the west-facing rooms for glare.' },
  { id: 'golden', minutes: 1050, name: 'Golden hour', look: 'Drive here from work, and time it.' },
  { id: 'dusk', minutes: 1125, name: 'Dusk', look: 'Notice the street lights and who is out walking.' },
  { id: 'night', minutes: 1230, name: 'Night', look: 'Switch everything on. Check parking, water pressure and noise.' },
] as const

export const steps = [
  {
    title: 'Tell us what you need',
    text: 'A short call about your budget, your family and your week. We tell you straight away if we are not the right people to help.',
    image: 'street-morning',
  },
  {
    title: 'See a short list',
    text: 'A few homes that fit, each with its price, plan, running costs and any problems we already know about.',
    image: 'street-afternoon',
  },
  {
    title: 'Visit twice',
    text: 'Once in daylight for the rooms, the light and the building. Once after dark for the street, the noise and the neighbours.',
    image: 'street-dusk',
  },
  {
    title: 'Sign with everything written down',
    text: 'Title checks, offers, costs and dates in writing. We stay with you through registration and the day you get the keys.',
    image: 'street-night',
  },
]

export const promises = [
  { title: 'Two visits as standard', text: 'We offer a daylight visit and an evening one for every home, and we would rather you took both.' },
  { title: 'The full cost, early', text: 'Duties, deposits, fees and monthly costs are on paper before you make an offer.' },
  { title: 'Problems first', text: 'If a home has damp, noise or a paperwork gap, you hear it from us before you visit.' },
  { title: 'One person throughout', text: 'The person who takes your first call is the person who hands you the keys.' },
]

/** Sample quotes. Replace with real clients' words, used with their permission, and set sample to false. */
export const testimonials = [
  {
    quote: 'We loved the house at eleven in the morning. We went back at nine at night, heard how quiet the lane was, and made the offer the next day.',
    who: 'Buyers',
    where: 'Bolarum',
    sample: true,
  },
  {
    quote: 'The price came with a page of reasons. When a buyer pushed back, we had an answer for every point.',
    who: 'Seller',
    where: 'Alwal',
    sample: true,
  },
  {
    quote: 'I live abroad. I get the rent, a photo report and one message a month, which is exactly how much I want to think about it.',
    who: 'Landlord',
    where: 'Kompally',
    sample: true,
  },
]
