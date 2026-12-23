import type { ImageName } from './images'

export type Service = {
  slug: string
  name: string
  /** One line for lists. */
  line: string
  title: string
  intro: string
  description: string
  image: ImageName
  includes: { title: string; text: string }[]
  steps: { title: string; text: string }[]
  questions: { q: string; a: string }[]
  action: string
}

export const services: Service[] = [
  {
    slug: 'buying',
    name: 'Buying',
    line: 'Find the right home, check it properly and know the full cost before you sign.',
    title: 'Buy a home you have seen at its worst',
    intro: 'Anyone can like a house on a bright Sunday morning. We take you back on a weekday evening, tell you what we would worry about, and check the papers before you pay anything.',
    description: 'Help with buying a house, villa or flat in north Hyderabad: shortlists, two visits to every home, title checks and full costs in writing.',
    image: 'r01-living',
    includes: [
      { title: 'A short list, with reasons', text: 'A few homes that meet your brief, and a note on what each one gets wrong.' },
      { title: 'Two visits', text: 'One in daylight, one after dark. We arrange both around your work.' },
      { title: 'Paper checks', text: 'Title, encumbrance certificate, approvals, tax receipts and RERA status, reviewed with your lawyer.' },
      { title: 'Negotiation', text: 'We put offers in writing and tell you what similar homes have sold for.' },
      { title: 'Loan and registration', text: 'We line up the bank visit, the sub-registrar slot and the final readings.' },
    ],
    steps: [
      { title: 'Brief', text: 'Budget, area, must-haves and deal-breakers.' },
      { title: 'Visits', text: 'Each home twice, at different hours.' },
      { title: 'Offer and checks', text: 'A written offer, subject to clean papers.' },
      { title: 'Registration', text: 'Payment, registration and keys.' },
    ],
    questions: [
      { q: 'What does it cost to use you as a buyer?', a: 'We confirm our fee in writing before the first visit. You will never find it added later.' },
      { q: 'How much deposit do I need?', a: 'Plan for at least 25% of the price on homes that need a loan above ₹75 lakh, plus duties and registration. Banks lend less than the full price, and the duties are not part of the loan.' },
      { q: 'Can you help if I live abroad?', a: 'Yes. We can do both visits on a video call, and work with whoever holds your power of attorney.' },
    ],
    action: 'Start a home search',
  },
  {
    slug: 'selling',
    name: 'Selling',
    line: 'Price it from real sales, show it well and keep every offer in writing.',
    title: 'Sell for a price you can explain',
    intro: 'Buyers ask why your home costs what it does. We give you the answer first: recent sales, what is different about yours, and a price range you can defend.',
    description: 'Sell a house, villa or flat in north Hyderabad with a reasoned price, day and evening photography, accompanied viewings and written offers.',
    image: 'brick-front',
    includes: [
      { title: 'A reasoned price', text: 'A range based on nearby sales, with the thinking on paper.' },
      { title: 'Photographs by day and night', text: 'The same view in both lights, measured floor plans and a page like the ones on this site.' },
      { title: 'Accompanied viewings', text: 'We are there every time, so you do not have to be.' },
      { title: 'Buyer checks', text: 'We confirm loan approval and funds before you take the home off the market.' },
      { title: 'Paperwork', text: 'We collect the documents a buyer’s lawyer will ask for before they ask.' },
    ],
    steps: [
      { title: 'Visit and price', text: 'We walk through, measure and suggest a range.' },
      { title: 'Prepare', text: 'Small repairs, photographs and papers.' },
      { title: 'Show', text: 'Viewings, feedback and written offers.' },
      { title: 'Complete', text: 'Agreement, registration and handover.' },
    ],
    questions: [
      { q: 'How long does it take to sell?', a: 'It depends on the price, the papers and the season. We will tell you what we expect for your home, and what would speed it up.' },
      { q: 'Should I renovate first?', a: 'Usually only the small things: leaks, paint, lights and the front gate. Large renovations rarely come back in the price.' },
      { q: 'Can I sell while there is a loan on the home?', a: 'Yes. The buyer’s payment clears the loan and the bank releases the title. We plan the dates with both banks.' },
    ],
    action: 'Ask for a selling plan',
  },
  {
    slug: 'renting',
    name: 'Renting',
    line: 'Clear agreements and fair deposits, for tenants and for landlords.',
    title: 'Rent without the arguments',
    intro: 'Most rental disputes start with something nobody wrote down. We photograph the home, list what is in it, and agree the deposit rules before anyone moves in.',
    description: 'Rent a home or let one out in north Hyderabad, with accompanied viewings, tenant checks, a photographed inventory and a registered agreement.',
    image: 'verandah-porch',
    includes: [
      { title: 'For tenants', text: 'Homes we have visited, the full move-in cost, and an evening visit before you commit.' },
      { title: 'For landlords', text: 'A sensible rent, tenant references and an agreement that holds up.' },
      { title: 'Photographed inventory', text: 'Every room and fitting, signed by both sides on the first day.' },
      { title: 'Registered agreement', text: 'Drafted, stamped and registered, with the renewal terms already in it.' },
    ],
    steps: [
      { title: 'Match', text: 'Homes for you, or tenants for your home.' },
      { title: 'Visit', text: 'By day, and again after dark.' },
      { title: 'Agree', text: 'Rent, deposit, repairs and notice, in writing.' },
      { title: 'Move in', text: 'Keys, meter readings and inventory.' },
    ],
    questions: [
      { q: 'How big is the deposit?', a: 'Two to three months’ rent is common for the homes we list. The figure is on every rental page.' },
      { q: 'Who pays for repairs?', a: 'As a rule, the landlord looks after the building and its systems, and the tenant looks after daily wear. We write the split into the agreement.' },
      { q: 'Do landlords accept pets?', a: 'Some do, and we ask before you visit. The listing says so when they have agreed.' },
    ],
    action: 'Find a rental or a tenant',
  },
  {
    slug: 'property-management',
    name: 'Property management',
    line: 'Rent, repairs and tenants looked after, with one clear message a month.',
    title: 'Own a home here without living here',
    intro: 'If you live in another city or another country, we do the parts that need someone on the spot. You get the rent, the photographs and one short report a month.',
    description: 'Property management in north Hyderabad for owners who live elsewhere: rent collection, inspections, repairs, tenant care and monthly reports.',
    image: 'verandah-front',
    includes: [
      { title: 'Rent and accounts', text: 'Collection, follow-up and a statement your accountant can use.' },
      { title: 'Inspections', text: 'Regular visits with dated photographs, including after heavy rain.' },
      { title: 'Repairs', text: 'We agree a limit with you. Below it we fix things, above it we ask.' },
      { title: 'Tenant care', text: 'One number for the tenant to call, so it does not have to be yours.' },
      { title: 'Taxes and dues', text: 'Property tax, society fees and utility bills paid on time from the rent.' },
    ],
    steps: [
      { title: 'Handover', text: 'We record the condition of the home and its papers.' },
      { title: 'Let', text: 'We find and check a tenant if you need one.' },
      { title: 'Look after', text: 'Inspections, repairs and rent.' },
      { title: 'Report', text: 'One message a month, with photographs.' },
    ],
    questions: [
      { q: 'What happens if the tenant stops paying?', a: 'We contact them on the first late day and tell you the same week. The agreement sets out notice and use of the deposit.' },
      { q: 'Can you manage a home that is empty?', a: 'Yes. We air it, run the taps, check for leaks and keep the garden in order.' },
      { q: 'Can I stop at any time?', a: 'Yes, with the notice period in our agreement. We hand back keys, deposits and records.' },
    ],
    action: 'Ask about management',
  },
  {
    slug: 'valuation',
    name: 'Valuation',
    line: 'A written price range for your home, with the reasons behind it.',
    title: 'Find out what your home is worth, and why',
    intro: 'Online estimates have not seen your home. We visit, measure, read the papers and give you a range with every step of the reasoning written out.',
    description: 'Ask for a written valuation of a house, plot or flat in north Hyderabad, based on a visit, measurements, papers and recent nearby sales.',
    image: 'street-golden',
    includes: [
      { title: 'A visit', text: 'We measure, photograph and look at the structure, the light and the street.' },
      { title: 'Nearby sales', text: 'What comparable homes have sold for, not what they were advertised at.' },
      { title: 'Land and building, separately', text: 'So you can see what you would be paid for each.' },
      { title: 'A written range', text: 'Low, likely and high, with what would move it.' },
    ],
    steps: [
      { title: 'Request', text: 'Send us the address and the basics.' },
      { title: 'Visit', text: 'About an hour at the property.' },
      { title: 'Compare', text: 'Sales, condition, papers and plot.' },
      { title: 'Report', text: 'A written range and a call to go through it.' },
    ],
    questions: [
      { q: 'Is this the same as a bank valuation?', a: 'No. A bank uses its own approved valuer to decide how much to lend. Ours is to help you decide on a price.' },
      { q: 'Do I have to sell through you?', a: 'No. Plenty of people want to know for a family settlement, insurance or their own planning.' },
      { q: 'Can you value a plot or an old house?', a: 'Yes. For older houses we usually show the land value and the building value side by side.' },
    ],
    action: 'Request a valuation',
  },
  {
    slug: 'investment-advice',
    name: 'Investment advice',
    line: 'Rent, running costs and risk, worked through before you commit.',
    title: 'Do the sums before you fall for it',
    intro: 'A good investment home is often a dull one. We compare rent, running costs and how easily you could sell, and we will tell you when the answer is to wait.',
    description: 'Guidance on buying property to let in north Hyderabad: rental yield, running costs, resale and risk, compared side by side.',
    image: 'flat-front',
    includes: [
      { title: 'Yield after costs', text: 'Rent less upkeep, tax, fees and empty weeks, on every option.' },
      { title: 'Side-by-side comparison', text: 'Two or three homes on one page, using the same assumptions.' },
      { title: 'Tenant demand', text: 'Who would rent it, what they pay now and how long homes stay empty.' },
      { title: 'A way out', text: 'How long it might take to sell, and to whom.' },
    ],
    steps: [
      { title: 'Goals', text: 'Income, growth or a home for later.' },
      { title: 'Options', text: 'Areas and homes that suit the goal.' },
      { title: 'Compare', text: 'Costs, rent and risk on one page.' },
      { title: 'Decide', text: 'Buy, wait or walk away.' },
    ],
    questions: [
      { q: 'What yield should I expect?', a: 'It varies a lot by area and type of home. Use the calculator with real rents, and look at the net figure, not the gross one.' },
      { q: 'Do you predict prices?', a: 'No. We show what has happened nearby and test your plan against slower growth.' },
      { q: 'Is this financial advice?', a: 'No. It is guidance about property. For tax, loans and how property fits your savings, speak to a registered adviser.' },
    ],
    action: 'Talk through an investment',
  },
]
export const findService = (slug?: string) => services.find((service) => service.slug === slug)
