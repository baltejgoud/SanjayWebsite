import { useEffect, useId, useState } from 'react'
import { number } from '../lib/format'

export type Unit = 'rupees' | 'percent' | 'months' | 'weeks' | 'years' | 'area'
const suffix: Record<Unit, string> = { rupees: '', percent: '%', months: 'months', weeks: 'weeks', years: 'years', area: 'sq ft' }
const show = (value: number, unit: Unit) =>
  unit === 'rupees' || unit === 'area' ? number(value) : String(Math.round(value * 100) / 100)

type Props = {
  label: string
  unit: Unit
  value: number
  step: number
  max: number
  min?: number
  /** Top of the slider, when it should be tighter than the largest number allowed. */
  reach?: number
  note?: string
  onChange: (value: number) => void
}

/** A number typed or dragged. The slider repeats the box, so it is hidden from screen readers and the tab order. */
export function Amount({ label, unit, value, step, max, min = 0, reach = max, note, onChange }: Props) {
  const id = useId()
  const [draft, setDraft] = useState<string>()
  const top = Math.max(reach, value)
  useEffect(() => setDraft(undefined), [value])

  function commit() {
    if (draft === undefined) return
    const typed = Number(draft.replace(/[^\d.]/g, ''))
    setDraft(undefined)
    if (Number.isFinite(typed) && draft.trim()) onChange(Math.min(max, Math.max(min, typed)))
  }

  return (
    <div className="amount">
      <label htmlFor={id}>{label}</label>
      <span className="amount-box">
        {unit === 'rupees' && <span aria-hidden="true">₹</span>}
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={draft ?? show(value, unit)}
          size={Math.max(3, (draft ?? show(value, unit)).length)}
          aria-describedby={[suffix[unit] && id + '-unit', note && id + '-note'].filter(Boolean).join(' ') || undefined}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => event.key === 'Enter' && commit()}
        />
        {suffix[unit] && <span id={id + '-unit'}>{suffix[unit]}</span>}
      </span>
      <input
        type="range"
        tabIndex={-1}
        aria-hidden="true"
        min={min}
        max={top}
        step={step}
        value={value}
        style={{ '--fill': `${((value - min) / (top - min || 1)) * 100}%` }}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      {note && (
        <p id={id + '-note'} className="small">
          {note}
        </p>
      )}
    </div>
  )
}
