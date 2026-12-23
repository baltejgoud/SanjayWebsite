import { useState, type ReactNode } from 'react'
import type { Calculator as Sums } from '../content/calculators'
import { Amount } from './Amount'

export type Row = { label: string; value: string }

/** Inputs on the left, the answer on yellow on the right. */
export function Sum({ children, rows, note, action }: { children: ReactNode; rows: Row[]; note: ReactNode; action?: ReactNode }) {
  const [headline, ...rest] = rows
  return (
    <div className="calculator">
      <div className="calculator-inputs">{children}</div>
      <div className="calculator-answer">
        <p aria-live="polite">
          <span>{headline.label}</span>
          <strong>{headline.value}</strong>
        </p>
        <dl className="facts">
          {rest.map((row) => (
            <div key={row.label}>
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
        <p className="calculator-note">{note}</p>
        {action}
      </div>
    </div>
  )
}

export function Calculator({ sums, action }: { sums: Sums; action?: ReactNode }) {
  const [values, setValues] = useState(() => Object.fromEntries(sums.fields.map((field) => [field.id, field.value])))
  return (
    <Sum rows={sums.work(values)} note={sums.note} action={action}>
      {sums.fields.map((field) => (
        <Amount
          key={field.id}
          {...field}
          value={values[field.id]}
          reach={Math.min(field.max, Math.max(field.value * 3, field.step * 10))}
          onChange={(value) => setValues((now) => ({ ...now, [field.id]: value }))}
        />
      ))}
    </Sum>
  )
}
