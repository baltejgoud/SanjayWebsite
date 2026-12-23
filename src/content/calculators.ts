import { grow, yieldOn } from '../lib/finance'
import { rupees, shortRupees } from '../lib/format'

export type Field = {
  id: string
  label: string
  unit: 'rupees' | 'percent' | 'months' | 'weeks' | 'years' | 'area'
  value: number
  max: number
  step: number
}
type Values = Record<string, number>
export type Calculator = {
  title: string
  intro: string
  fields: Field[]
  /** The first row is the headline answer. */
  work: (v: Values) => { label: string; value: string }[]
  note: string
}

const money = (id: string, label: string, value: number, step = 100_000, max = 500_000_000): Field => ({ id, label, value, step, max, unit: 'rupees' })
const percent = (id: string, label: string, value: number, max = 100, step = 0.1): Field => ({ id, label, value, step, max, unit: 'percent' })

export const calculators: Record<string, Calculator> = {
  buying: {
    title: 'What will it really cost?',
    intro: 'The price on the listing is not what you pay. Add the duties and fees to see the full amount.',
    fields: [
      money('price', 'Agreed price', 20_000_000),
      percent('duty', 'Stamp duty, transfer duty and registration', 7.5, 15),
      percent('brokerage', 'Brokerage, including tax', 1.2, 5),
      money('legal', 'Legal checks and loan fees', 75_000, 5_000),
      money('works', 'Repairs, painting and moving', 300_000, 10_000),
    ],
    work: (v) => {
      const duty = (v.price * v.duty) / 100
      const fee = (v.price * v.brokerage) / 100
      const extra = duty + fee + v.legal + v.works
      return [
        { label: 'Total to budget', value: shortRupees(v.price + extra) },
        { label: 'On top of the price', value: rupees(extra) },
        { label: 'Duties and registration', value: rupees(duty) },
        { label: 'Brokerage', value: rupees(fee) },
      ]
    },
    note: 'Published figures for Telangana range from about 6% to 7.5% and are charged on the agreed price or the government value, whichever is higher. Check the current rate on the IGRS Telangana site.',
  },
  selling: {
    title: 'What will you keep?',
    intro: 'Start from the sale price and take away what has to be paid on the way out.',
    fields: [
      money('price', 'Expected sale price', 20_000_000),
      money('loan', 'Home loan still to repay', 4_000_000),
      percent('brokerage', 'Brokerage, including tax', 1.2, 5),
      money('works', 'Repairs and photography', 150_000, 10_000),
      money('dues', 'Pending tax, society or utility dues', 40_000, 5_000),
    ],
    work: (v) => {
      const fee = (v.price * v.brokerage) / 100
      const out = v.loan + fee + v.works + v.dues
      return [
        { label: 'Left for you, before tax', value: shortRupees(v.price - out) },
        { label: 'Paid out on completion', value: rupees(out) },
        { label: 'Brokerage', value: rupees(fee) },
      ]
    },
    note: 'Capital gains tax is not included, because it depends on when you bought and what you do next. Ask your accountant before you accept an offer.',
  },
  renting: {
    title: 'What do you need on day one?',
    intro: 'Moving in costs more than the first month’s rent. This adds it up.',
    fields: [
      money('rent', 'Monthly rent', 35_000, 500, 2_000_000),
      { id: 'deposit', label: 'Security deposit', unit: 'months', value: 2, max: 12, step: 1 },
      money('maintenance', 'Monthly maintenance', 3_000, 100, 100_000),
      { id: 'brokerage', label: 'Brokerage', unit: 'months', value: 1, max: 3, step: 0.5 },
      money('moving', 'Movers and setting up', 20_000, 1_000, 1_000_000),
    ],
    work: (v) => {
      const deposit = v.rent * v.deposit
      const first = v.rent + v.maintenance
      return [
        { label: 'Have ready on day one', value: rupees(deposit + first + v.rent * v.brokerage + v.moving) },
        { label: 'Of which you get back', value: rupees(deposit) },
        { label: 'Each month after that', value: rupees(first) },
      ]
    },
    note: 'The deposit is refundable, less any damage agreed in writing at check-out.',
  },
  'property-management': {
    title: 'What will reach your account?',
    intro: 'Rent, less the things that come out of it over a normal year.',
    fields: [
      money('rent', 'Monthly rent', 45_000, 500, 2_000_000),
      percent('fee', 'Management fee', 8, 25, 0.5),
      { id: 'empty', label: 'Empty between tenants', unit: 'weeks', value: 3, max: 52, step: 1 },
      money('repairs', 'Repairs in a year', 30_000, 1_000, 2_000_000),
      money('tax', 'Property tax in a year', 12_000, 500, 1_000_000),
    ],
    work: (v) => {
      const collected = (v.rent * 12 * (52 - v.empty)) / 52
      const fee = (collected * v.fee) / 100
      const net = collected - fee - v.repairs - v.tax
      return [
        { label: 'Yours each year, before income tax', value: rupees(net) },
        { label: 'Averaged over twelve months', value: rupees(net / 12) },
        { label: 'Rent collected', value: rupees(collected) },
        { label: 'Management fee', value: rupees(fee) },
      ]
    },
    note: 'The 8% fee is an example. We confirm the actual fee in writing before we start.',
  },
  valuation: {
    title: 'Compare homes by the square foot',
    intro: 'Two homes at the same price can be very different value. Put them on the same footing.',
    fields: [
      money('price', 'Asking price', 20_000_000),
      { id: 'built', label: 'Built-up area', unit: 'area', value: 2600, max: 50_000, step: 10 },
      { id: 'plot', label: 'Plot area', unit: 'area', value: 2400, max: 200_000, step: 10 },
      money('build', 'Cost to build today, per sq ft', 2_400, 50, 20_000),
    ],
    work: (v) => {
      const land = v.price - v.built * v.build
      return [
        { label: 'Price per built sq ft', value: v.built ? rupees(v.price / v.built) : 'Add an area' },
        { label: 'What the building would cost new', value: rupees(v.built * v.build) },
        { label: 'What is left for the land', value: rupees(land) },
        { label: 'Land per sq yard', value: v.plot ? rupees(land / (v.plot / 9)) : 'Add a plot area' },
      ]
    },
    note: 'This is arithmetic, not a valuation. It ignores the age of the building, its condition and its papers, which we check in person.',
  },
  'investment-advice': {
    title: 'What does it return?',
    intro: 'Rental income first, then growth. Choose your own growth rate and be hard on it.',
    fields: [
      money('price', 'Total cost to buy', 12_000_000),
      money('rent', 'Monthly rent', 32_000, 500, 2_000_000),
      money('costs', 'Yearly costs: upkeep, tax, fees, gaps', 70_000, 1_000, 5_000_000),
      percent('growth', 'Yearly change in value', 5, 20, 0.5),
      { id: 'years', label: 'Years you plan to hold', unit: 'years', value: 7, max: 40, step: 1 },
    ],
    work: (v) => {
      const net = v.rent * 12 - v.costs
      const later = grow(v.price, v.growth, v.years)
      return [
        { label: 'Net rental yield', value: yieldOn(v.price, net).toFixed(1) + '% a year' },
        { label: 'Gross rental yield', value: yieldOn(v.price, v.rent * 12).toFixed(1) + '% a year' },
        { label: 'Net rent over the period', value: rupees(net * v.years) },
        { label: `Value after ${v.years} years, at your rate`, value: shortRupees(later) },
      ]
    },
    note: 'Growth is your assumption, not a forecast. Values can fall. This is property guidance, not regulated financial advice.',
  },
}
