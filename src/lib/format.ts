const whole = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
const short = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 2 })

export const number = (value: number) => whole.format(value)
export const rupees = (value: number) => (value < 0 ? '-' : '') + '₹' + whole.format(Math.abs(value))

/** ₹3.45 Cr, ₹7.5 lakh, ₹65,000 */
export function shortRupees(value: number) {
  const rounded = Math.round(value)
  if (Math.abs(rounded) >= 9_950_000) return '₹' + short.format(rounded / 1e7) + ' Cr'
  if (Math.abs(rounded) >= 100_000) return '₹' + short.format(rounded / 1e5) + ' lakh'
  return rupees(rounded)
}

export const metres = (units: number) => (units / 40).toFixed(1)

export function clock(minutes: number) {
  const hour = Math.floor(minutes / 60)
  const rest = String(Math.floor(minutes % 60)).padStart(2, '0')
  return `${hour % 12 || 12}:${rest} ${hour < 12 ? 'am' : 'pm'}`
}

/** Minutes past midnight in Hyderabad, wherever the visitor is. */
export function minutesInHyderabad(now = new Date()) {
  const [hour, minute] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit' })
    .format(now)
    .split(':')
    .map(Number)
  return (hour % 24) * 60 + minute
}

/** A date input value (yyyy-mm-dd) in Hyderabad, some days from now. */
export const dayInHyderabad = (days = 0) =>
  new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date(Date.now() + days * 86_400_000))
