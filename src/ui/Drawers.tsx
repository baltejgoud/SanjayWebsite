import { useState, useEffect } from 'react'
import { ArrowRight, ArrowUpRight, Check, X } from 'lucide-react'
import * as Dialog from '@radix-ui/react-dialog'
import { motion } from 'motion/react'
import { features, go, residences, set, tour, useSite, visit } from '../store'
import { links } from './Chrome'

function Booking() {
  const focus = useSite((s) => s.focus)
  const [unit, choose] = useState(focus)
  const [confirmed, save] = useState<{ name: string; date: string; time: string } | null>(null)
  const tomorrow = new Date(Date.now() + 86400000)
  const min = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(tomorrow)
  const name = unit ? residences[unit] : 'Both residences'
  if (confirmed)
    return (
      <motion.div initial={{ opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} className="success">
        <Check size={48} />
        <Dialog.Title>Visit preview</Dialog.Title>
        <p>Thank you, {confirmed.name}. Your preferred visit is ready for review.</p>
        <dl>
          <div>
            <dt>Tour</dt>
            <dd>{name}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{confirmed.date}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{confirmed.time} IST</dd>
          </div>
        </dl>
        <p className="note">
          Demo confirmation only. No details were sent and no appointment was booked.
        </p>
        <div className="flex gap-5">
          <Dialog.Close className="action">
            Done <Check size={16} />
          </Dialog.Close>
          <button onClick={() => save(null)}>Start over</button>
        </div>
      </motion.div>
    )
  return (
    <>
      <p className="eyebrow">
        <i />
        The Bolarum Two
      </p>
      <Dialog.Title>
        Schedule a<br />
        <em>private visit</em>
      </Dialog.Title>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          const date = new Date(String(data.get('date')) + 'T12:00').toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })
          save({
            date,
            time: String(data.get('time')),
            name: String(data.get('name')).trim().split(' ')[0],
          })
        }}
      >
        <fieldset>
          <legend>Residence</legend>
          <div className="unit-toggle">
            {[1, 2, 0].map((i) => (
              <button type="button" aria-pressed={unit === i} key={i} onClick={() => choose(i)}>
                {i ? residences[i] : 'Both'}
              </button>
            ))}
          </div>
        </fieldset>
        <div className="form-row">
          <label>
            Preferred date
            <input required name="date" type="date" min={min} />
          </label>
          <label>
            Time (IST)
            <select name="time" required defaultValue="">
              <option value="" disabled>
                Select time
              </option>
              {['10:00 AM', '11:30 AM', '02:00 PM', '03:30 PM', '05:00 PM'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Full name
          <input
            required
            name="name"
            autoComplete="name"
            placeholder="Your name"
            pattern=".*\S.*"
            maxLength={90}
          />
        </label>
        <label>
          Phone number
          <input
            required
            type="tel"
            name="phone"
            autoComplete="tel"
            placeholder="+91 00000 00000"
            pattern="[+]?[0-9 ]{8,20}"
            onInput={(e) => {
              const n = e.currentTarget,
                v = n.value.replace(/\D/g, '')
              n.setCustomValidity(v.length >= 8 && v.length <= 15 ? '' : 'Enter 8 to 15 digits.')
            }}
          />
        </label>
        <button className="action">
          Confirm visit <ArrowRight size={19} />
        </button>
        <p className="note">Prototype only. Your details stay on this page.</p>
      </form>
    </>
  )
}
export function Drawers() {
  const drawer = useSite((s) => s.drawer)
  useEffect(() => {
    if (drawer !== null) tour.scroll?.stop()
    else tour.scroll?.start()
  }, [drawer])
  return (
    <Dialog.Root
      open={drawer !== null}
      onOpenChange={(open) => {
        if (!open) set({ drawer: null })
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="veil" />
        <Dialog.Content className="drawer" data-lenis-prevent="" aria-describedby={undefined}>
          <Dialog.Close className="close" aria-label="Close panel">
            <X />
          </Dialog.Close>
          {drawer === 'menu' ? (
            <>
              <Dialog.Title>Menu</Dialog.Title>
              {links.map(([label, id]) => (
                <button key={id} className="menu-item" onClick={() => go(id)}>
                  {label}
                  <ArrowUpRight />
                </button>
              ))}
              <button className="action" onClick={visit}>
                Schedule Visit <ArrowUpRight size={18} />
              </button>
            </>
          ) : typeof drawer === 'number' ? (
            <div className="spec">
              <p className="eyebrow">
                <i />
                Architectural detail &nbsp; 0{drawer + 1}
              </p>
              <Dialog.Title>{features[drawer][0]}</Dialog.Title>
              <p>{features[drawer][1]}</p>
              <div className="micro">{features[drawer][2]}</div>
              <button className="explore-link" onClick={() => go('plans')}>
                See floor plans <ArrowUpRight size={18} />
              </button>
              <button className="action" onClick={visit}>
                Schedule Visit <ArrowUpRight size={18} />
              </button>
            </div>
          ) : (
            <Booking />
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
