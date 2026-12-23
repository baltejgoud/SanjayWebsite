import assert from 'node:assert/strict'
import { test } from 'node:test'
import { grow, lendingCeiling, loan, yieldOn } from './finance.ts'
import { rupees, shortRupees } from './format.ts'

test('loan matches a published EMI: 50 lakh at 8.5% for 20 years', () => {
  const { monthly, total, interest } = loan(5_000_000, 8.5, 20)
  assert.equal(Math.round(monthly), 43391)
  assert.ok(Math.abs(total - interest - 5_000_000) < 0.01)
})
test('loan handles zero interest and empty input', () => {
  assert.equal(loan(1_200_000, 0, 10).monthly, 10_000)
  assert.deepEqual(loan(0, 8, 20), { monthly: 0, interest: 0, total: 0 })
  assert.deepEqual(loan(100, 8, 0), { monthly: 0, interest: 0, total: 0 })
})
test('lending ceiling steps down as the loan grows', () => {
  assert.equal(lendingCeiling(3_000_000), 90)
  assert.equal(lendingCeiling(9_000_000), 80)
  assert.equal(lendingCeiling(34_500_000), 75)
})
test('yield and growth', () => {
  assert.equal(yieldOn(10_000_000, 300_000), 3)
  assert.equal(yieldOn(0, 300_000), 0)
  assert.equal(Math.round(grow(100, 10, 2)), 121)
})
test('rupees use Indian grouping and units', () => {
  assert.equal(rupees(34_500_000), '₹3,45,00,000')
  assert.equal(shortRupees(34_500_000), '₹3.45 Cr')
  assert.equal(shortRupees(26_000_000), '₹2.6 Cr')
  assert.equal(shortRupees(9_999_999), '₹1 Cr')
  assert.equal(shortRupees(750_000), '₹7.5 lakh')
  assert.equal(shortRupees(65_000), '₹65,000')
})
