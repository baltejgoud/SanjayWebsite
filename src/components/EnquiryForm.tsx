import { Check } from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { findHome } from '../content/homes'
import { services } from '../content/services'
import { site } from '../content/site'
import { sendEnquiry } from '../lib/enquiry'
import { checkContact, Field, focusFirstError, type Errors } from './Field'

const topics = [...services.map(({ slug, name }) => ({ id: slug, name })), { id: 'viewing', name: 'A viewing' }, { id: 'other', name: 'Something else' }]

export function EnquiryForm({ topic = 'buying' }: { topic?: string }) {
  const [chosen, setChosen] = useState(topic)
  const [message, setMessage] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'failed' | 'sent' | 'preview'>('idle')
  const done = useRef<HTMLDivElement>(null)

  // Links such as /contact/?topic=valuation fill in the form.
  useEffect(() => {
    const query = new URLSearchParams(location.search)
    const wanted = query.get('topic')
    if (topics.some(({ id }) => id === wanted)) setChosen(wanted!)
    const home = findHome(query.get('home') ?? '')
    if (home) setMessage(`I would like to know more about ${home.name}.`)
  }, [])
  useEffect(() => {
    if (status === 'sent' || status === 'preview') done.current?.focus()
  }, [status])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const found = checkContact(data)
    setErrors(found)
    if (Object.keys(found).length) return focusFirstError(form)
    setStatus('sending')
    try {
      setStatus(await sendEnquiry(Object.fromEntries([...data].map(([key, value]) => [key, String(value)]))))
    } catch {
      setStatus('failed')
    }
  }

  if (status === 'sent' || status === 'preview')
    return (
      <div className="done" ref={done} tabIndex={-1} role="status">
        <Check aria-hidden="true" />
        <h3>{status === 'sent' ? 'Thank you. We have your message.' : 'This is a preview'}</h3>
        <p>
          {status === 'sent'
            ? 'We will reply within one working day.'
            : 'Your message passed every check, but nothing was sent. The form starts working once it is connected.'}
        </p>
        <button className="link" onClick={() => setStatus('idle')}>
          Write another message
        </button>
      </div>
    )

  return (
    <form className="enquiry" onSubmit={submit} noValidate>
      <fieldset className="chips">
        <legend>What can we help with?</legend>
        <div>
          {topics.map(({ id, name }) => (
            <label key={id}>
              <input type="radio" name="topic" value={id} checked={chosen === id} onChange={() => setChosen(id)} />
              <span>{name}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Name" name="name" autoComplete="name" error={errors.name} />
      <div className="pair">
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" error={errors.phone} hint="Phone or email, whichever you prefer." />
        <Field label="Email" name="email" type="email" autoComplete="email" error={errors.email} />
      </div>
      <Field as="textarea" label="Message (optional)" name="message" rows={4} value={message} onChange={(event) => setMessage(event.currentTarget.value)} />
      <button className="button" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending' : 'Send message'}
      </button>
      {status === 'failed' && (
        <p className="form-error" role="alert">
          We could not send that. Your message is still here, so check your connection and try again.
        </p>
      )}
      <p className="small">
        {site.enquiryEndpoint
          ? 'We use your details to reply to you, and for nothing else.'
          : 'Preview: this form is not connected yet, so nothing you type is sent.'}
      </p>
    </form>
  )
}
