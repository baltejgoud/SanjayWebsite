/** Property arithmetic. Pure functions, covered by finance.test.ts. */

export type Loan = { monthly: number; interest: number; total: number }

/** Equated monthly instalment on a reducing balance. */
export function loan(principal: number, yearlyRate: number, years: number): Loan {
  const months = Math.round(years * 12)
  if (principal <= 0 || months <= 0) return { monthly: 0, interest: 0, total: 0 }
  const rate = yearlyRate / 1200
  const monthly = rate === 0 ? principal / months : (principal * rate) / (1 - (1 + rate) ** -months)
  const total = monthly * months
  return { monthly, interest: total - principal, total }
}

/**
 * The most a bank may lend, as a percentage of price.
 * RBI ceilings: 90% on loans up to 30 lakh, 80% up to 75 lakh, 75% above that.
 */
export function lendingCeiling(price: number) {
  if (price * 0.9 <= 3_000_000) return 90
  if (price * 0.8 <= 7_500_000) return 80
  return 75
}

export function yieldOn(price: number, yearlyIncome: number) {
  return price > 0 ? (yearlyIncome / price) * 100 : 0
}

export function grow(value: number, yearlyRate: number, years: number) {
  return value * (1 + yearlyRate / 100) ** years
}
