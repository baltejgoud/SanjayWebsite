import * as Dialog from '@radix-ui/react-dialog'
import { Check, Moon, Sun, X } from 'lucide-react'
import { createContext, useContext, useState, type FormEvent, type ReactNode } from 'react'
import { findHome, homes } from '../content/homes'
import { site } from '../content/site'
import { sendEnquiry } from '../lib/enquiry'
import { dayInHyderabad } from '../lib/format'
import { useReturnFocus } from '../lib/hooks'
import { to } from '../lib/url'
import { checkContact, Field, focusFirstError, type Errors } from './Field'

const OpenViewing = createContext<(slug?: string) => void>(() => {})

export function ViewingProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ open: boolean; slug?: string }>({ open: false })
  const focus = useReturnFocus()
  function open(slug?: string) {
    focus.remember()
    setState({ open: true, slug })
  }
  return (
    <OpenViewing.Provider value={open}>
      {children}
      <Dialog.Root open={state.open} onOpenChange={(open) => setState((now) => ({ ...now, open }))}>
        <Dialog.Portal>
          <Dialog.Overlay className="veil" />
          <Dialog.Content className="sheet" aria-describedby={undefined} onCloseAutoFocus={focus.restore}>
            <Dialog.Close className="sheet-close" aria-label="Close">
              <X />
            </Dialog.Close>
            <ViewingForm slug={state.slug} />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </OpenViewing.Provider>
  )
}

type LinkProps = { home?: string; className?: string; children: ReactNode; onOpen?: () => void }
/** A real link to the contact page that opens the booking panel when scripts are running. */
export function BookLink({ home, className = 'button', children, onOpen }: LinkProps) {
  const open = useContext(OpenViewing)
  return (
    <a
      className={className}
      href={to(`/contact/?topic=viewing${home ? `&home=${home}` : ''}`)}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey) return
        event.preventDefault()
        onOpen?.()
        open(home)
      }}
    >
      {children}
    </a>
  )
}

const slots = {
  day: { label: 'In daylight', Icon: Sun, times: ['9:00 am', '10:30 am', '12:00 pm', '2:30 pm', '4:00 pm'] },
  night: { label: 'After dark', Icon: Moon, times: ['7:00 pm', '7:45 pm', '8:30 pm'] },
}
type Slot = keyof typeof slots

function ViewingForm({ slug }: { slug?: string }) {
  const [chosen, setChosen] = useState<Record<Slot, boolean>>({ day: true, night: true })
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed' | 'sent' | 'preview'>('idle')
  const [summary, setSummary] = useState<{ name: string; home: string; visits: string[] }>()

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const found = checkContact(data)
    for (const slot of ['day', 'night'] as const)
      if (chosen[slot] && !data.get(`${slot}-date`)) found[slot] = 'Choose a date.'
    if (!chosen.day && !chosen.night) found.slots = 'Choose at least one visit.'
    setErrors(found)
    if (Object.keys(found).length) return focusFirstError(form)

    const visits = (['day', 'night'] as const)
      .filter((slot) => chosen[slot])
      .map((slot) => {
        const date = new Date(`${data.get(`${slot}-date`)}T12:00`).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })
        return `${date}, ${data.get(`${slot}-time`)}`
      })
    const home = findHome(String(data.get('home')))?.name ?? 'Not decided yet'
    setStatus('sending')
    try {
      const result = await sendEnquiry({ topic: 'viewing', home, visits, name: String(data.get('name')), phone: String(data.get('phone')), email: String(data.get('email')) })
      setSummary({ name: String(data.get('name')).trim().split(' ')[0], home, visits })
      setStatus(result)
    } catch {
      setStatus('failed')
    }
  }

  if (summary && (status === 'sent' || status === 'preview'))
    return (
      <div className="done" role="status">
        <Check aria-hidden="true" />
        <Dialog.Title>{status === 'sent' ? `Thank you, ${summary.name}` : 'This is a preview'}</Dialog.Title>
        <p>
          {status === 'sent'
            ? 'We have your request and will confirm the times with you.'
            : 'Nothing has been sent and no visit is booked. The form starts working once it is connected.'}
        </p>
        <dl className="facts">
          <div>
            <dt>Home</dt>
            <dd>{summary.home}</dd>
          </div>
          {summary.visits.map((visit) => (
            <div key={visit}>
              <dt>Visit</dt>
              <dd>{visit}</dd>
            </div>
          ))}
        </dl>
        <Dialog.Close className="button">Done</Dialog.Close>
      </div>
    )

  return (
    <form onSubmit={submit} noValidate>
      <Dialog.Title>Book a viewing</Dialog.Title>
      <p className="lead">See the home in daylight for the rooms, then after dark for the street. Untick a visit if you only want one.</p>
      <Field as="select" label="Home" name="home" defaultValue={slug ?? ''}>
        <option value="">I have not decided yet</option>
        {homes.map((home) => (
          <option key={home.slug} value={home.slug}>
            {home.name}
          </option>
        ))}
      </Field>
      <fieldset className="visits" aria-describedby={errors.slots ? 'slots-error' : undefined}>
        <legend>Your visits</legend>
        {(['day', 'night'] as const).map((slot) => {
          const { label, Icon, times } = slots[slot]
          return (
            <div key={slot} className="visit" data-slot={slot} data-on={chosen[slot] || undefined}>
              <label className="visit-toggle">
                <input
                  type="checkbox"
                  checked={chosen[slot]}
                  aria-invalid={errors.slots ? true : undefined}
                  onChange={(event) => setChosen({ ...chosen, [slot]: event.target.checked })}
                />
                <Icon aria-hidden="true" />
                {label}
              </label>
              {chosen[slot] && (
                <div className="pair">
                  <Field label="Date" type="date" name={`${slot}-date`} min={dayInHyderabad(1)} error={errors[slot]} />
                  <Field as="select" label="Time" name={`${slot}-time`}>
                    {times.map((time) => (
                      <option key={time}>{time}</option>
                    ))}
                  </Field>
                </div>
              )}
            </div>
          )
        })}
        {errors.slots && (
          <p id="slots-error" className="form-error">
            {errors.slots}
          </p>
        )}
      </fieldset>
      <Field label="Name" name="name" autoComplete="name" error={errors.name} />
      <div className="pair">
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" error={errors.phone} />
        <Field label="Email (optional)" name="email" type="email" autoComplete="email" error={errors.email} />
      </div>
      <button className="button" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending' : 'Request these visits'}
      </button>
      {status === 'failed' && (
        <p className="form-error" role="alert">
          We could not send that. Check your connection and try again{site.phone.link ? `, or call ${site.phone.label}` : ''}.
        </p>
      )}
      {!site.enquiryEndpoint && <p className="small">Preview: this form is not connected yet, so nothing you type is sent.</p>}
    </form>
  )
}
