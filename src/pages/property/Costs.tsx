import { useState } from 'react'
import { Amount } from '../../components/Amount'
import { Calculator, Sum } from '../../components/Calculator'
import { BookLink } from '../../components/Viewing'
import { calculators } from '../../content/calculators'
import type { Home } from '../../content/homes'
import { lendingCeiling, loan } from '../../lib/finance'
import { rupees, shortRupees } from '../../lib/format'
import { to } from '../../lib/url'

export function Costs({ home }: { home: Home }) {
  return home.listing === 'sale' ? <Mortgage home={home} /> : <MoveIn home={home} />
}

function Mortgage({ home }: { home: Home }) {
  const [price, setPrice] = useState(home.price)
  const [deposit, setDeposit] = useState(100 - lendingCeiling(home.price))
  const [rate, setRate] = useState(8)
  const [years, setYears] = useState(20)
  const borrowed = price * (1 - deposit / 100)
  const { monthly, interest, total } = loan(borrowed, rate, years)
  const least = 100 - lendingCeiling(price)
  return (
    <Sum
      rows={[
        { label: 'Monthly payment', value: rupees(monthly) },
        { label: 'Your own money', value: shortRupees(price - borrowed) },
        { label: 'Loan', value: shortRupees(borrowed) },
        { label: 'Interest over the term', value: shortRupees(interest) },
      ]}
      note={
        <>
          An estimate, not a loan offer. {total > 0 && `Interest is ${Math.round((interest / total) * 100)}% of everything you repay. `}
          Stamp duty and registration come on top: <a href={to('/services/buying/#sums')}>work out the full cost</a>.
        </>
      }
      action={
        <BookLink className="button button-ink" home={home.slug}>
          Book a viewing
        </BookLink>
      }
    >
      <Amount label="Price" unit="rupees" value={price} step={100_000} max={500_000_000} reach={home.price * 1.5} onChange={setPrice} />
      <Amount
        label="Down payment"
        unit="percent"
        value={deposit}
        step={1}
        max={100}
        onChange={setDeposit}
        note={`${rupees(price - borrowed)}. ${deposit < least ? `Banks may lend at most ${100 - least}% at this price, so plan for at least ${least}%.` : `Banks may lend up to ${100 - least}% at this price.`}`}
      />
      <Amount label="Interest rate" unit="percent" value={rate} step={0.05} min={0} max={20} reach={14} onChange={setRate} />
      <Amount label="Length of loan" unit="years" value={years} step={1} min={1} max={30} onChange={(value) => setYears(Math.round(value))} />
    </Sum>
  )
}

function MoveIn({ home }: { home: Home }) {
  const known: Record<string, number | undefined> = { rent: home.price, deposit: home.rent?.depositMonths, maintenance: home.rent?.maintenance }
  const sums = calculators.renting
  return (
    <Calculator
      sums={{ ...sums, fields: sums.fields.map((field) => ({ ...field, value: known[field.id] ?? field.value })) }}
      action={
        <BookLink className="button button-ink" home={home.slug}>
          Book a viewing
        </BookLink>
      }
    />
  )
}
