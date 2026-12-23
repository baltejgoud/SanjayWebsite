import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'

type Shared = { label: string; hint?: string; error?: string; children?: ReactNode }
type Props = Shared &
  (
    | ({ as?: 'input' } & InputHTMLAttributes<HTMLInputElement>)
    | ({ as: 'select' } & SelectHTMLAttributes<HTMLSelectElement>)
    | ({ as: 'textarea' } & TextareaHTMLAttributes<HTMLTextAreaElement>)
  )

/** A label, a control, and a hint or an error, wired together for screen readers. */
export function Field({ label, hint, error, as: Control = 'input', children, ...rest }: Props) {
  const id = useId()
  const note = error ?? hint
  const Tag = Control as 'input'
  return (
    <div className="field" data-invalid={error ? true : undefined}>
      <label htmlFor={id}>{label}</label>
      <Tag
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={note ? id + '-note' : undefined}
        {...(rest as InputHTMLAttributes<HTMLInputElement>)}
      >
        {Control === 'input' ? undefined : children}
      </Tag>
      {note && <p id={id + '-note'}>{note}</p>}
    </div>
  )
}

export type Errors = Record<string, string | undefined>

const digits = (value: string) => value.replace(/\D/g, '').length

/** Shared checks for name and phone or email. */
export function checkContact(data: FormData): Errors {
  const text = (key: string) => String(data.get(key) ?? '').trim()
  const errors: Errors = {}
  if (!text('name')) errors.name = 'Enter your name.'
  if (!text('phone') && !text('email')) errors.phone = 'Enter a phone number or an email, so we can reply.'
  else {
    if (text('phone') && (digits(text('phone')) < 8 || digits(text('phone')) > 15)) errors.phone = 'Enter a phone number with 8 to 15 digits.'
    if (text('email') && !/^\S+@\S+\.\S+$/.test(text('email'))) errors.email = 'Enter an email like name@example.com.'
  }
  return errors
}
export function focusFirstError(form: HTMLFormElement) {
  requestAnimationFrame(() => form.querySelector<HTMLElement>('[aria-invalid=true]')?.focus())
}
