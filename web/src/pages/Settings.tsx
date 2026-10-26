import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Button } from '../components/Button'
import { Field, Input, Select } from '../components/Field'
import { Switch } from '../components/Switch'
import { countries } from '../data/auth'
import { isEmail, isStrongPassword, passwordRules } from '../lib/validation'
import { mockUser, useSession } from '../session'
import type { Role } from '../types'
import { H2, Page } from './dashboard/parts'

type Errors = Partial<Record<'name' | 'org' | 'email' | 'current' | 'next', string>>

const orgLabel: Record<Role, string> = { founder: 'Company name', investor: 'Fund or firm', admin: 'Team' }
const emails: Record<Role, string> = { founder: 'omar@qafla.sa', investor: 'layla@meridiangulf.com', admin: 'reem@vennext.com' }
const prefLabels = {
  offers: 'New offers',
  updates: 'Offer updates',
  meetings: 'Meeting reminders',
  messages: 'Deal room messages',
  digest: 'Weekly digest',
}

/** Fake save: loading for 700ms, then a confirmation until the form changes again. */
function useSave() {
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  // ponytail: fake network delay; replace with Supabase profile/auth updates
  const save = (msg: string, after?: () => void) => {
    setSaving(true)
    setDone('')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setSaving(false)
      setDone(msg)
      after?.()
    }, 700)
  }
  return { saving, done, save, reset: () => setDone('') }
}

function Section({ id, title, note, children }: { id: string; title: string; note: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-h`} className="grid grid-cols-[minmax(0,320px)_minmax(0,560px)] gap-x-12 gap-y-5 border-b border-white/12 py-10 max-[900px]:grid-cols-1">
      <div>
        <H2 id={`${id}-h`} className="text-[28px]">{title}</H2>
        <p className="mt-2 text-sm leading-normal text-white/64">{note}</p>
      </div>
      {children}
    </section>
  )
}

function SaveRow({ label, saving, done }: { label: string; saving: boolean; done: string }) {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <Button type="submit" size="md" loading={saving} loadingLabel="Saving…">{label}</Button>
      <p role="status" className="text-sm text-white/80">{done}</p>
    </div>
  )
}

export default function Settings() {
  const { user } = useSession()
  const role: Role = user?.role ?? 'investor'
  const me = user ?? mockUser(role)

  const [name, setName] = useState(me.name)
  const [org, setOrg] = useState(me.org.split(' · ')[0])
  const [email, setEmail] = useState(emails[role])
  const [country, setCountry] = useState(countries[0])
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [prefs, setPrefs] = useState({ offers: true, updates: true, meetings: true, messages: true, digest: false })
  const [errors, setErrors] = useState<Errors>({})
  const profile = useSave()
  const password = useSave()
  const notify = useSave()

  const clear = (k: keyof Errors) => setErrors(e => ({ ...e, [k]: undefined }))

  const submitProfile = (e: FormEvent) => {
    e.preventDefault()
    const er: Errors = {}
    if (!name.trim()) er.name = 'Enter your name.'
    if (!org.trim()) er.org = `Enter your ${orgLabel[role].toLowerCase()}.`
    if (!isEmail(email)) er.email = 'Enter a valid work email.'
    if (Object.keys(er).length) return setErrors(er)
    profile.save('Profile saved.')
  }

  const submitPassword = (e: FormEvent) => {
    e.preventDefault()
    const er: Errors = {}
    if (!current) er.current = 'Enter your current password.'
    if (!isStrongPassword(next)) er.next = "Password doesn't meet the rules."
    if (Object.keys(er).length) return setErrors(er)
    password.save('Password updated.', () => {
      setCurrent('')
      setNext('')
    })
  }

  const submitPrefs = (e: FormEvent) => {
    e.preventDefault()
    notify.save('Preferences saved.')
  }

  return (
    <Page>
      <header className="border-b border-white/20 pb-7">
        <div className="text-[13px] text-white/64">{me.name} · {me.org}</div>
        <h1 className="mt-3 text-5xl leading-[1.05] font-light tracking-[-.025em]">Settings</h1>
      </header>

      <Section id="profile" title="Profile" note="How you appear to founders, investors and reviewers.">
        <form onSubmit={submitProfile} onChange={profile.reset} noValidate className="flex flex-col gap-5">
          <div className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
            <Field label="Full name" htmlFor="name" error={errors.name}>
              <Input id="name" autoComplete="name" value={name} invalid={!!errors.name} onChange={e => { setName(e.target.value); clear('name') }} />
            </Field>
            <Field label={orgLabel[role]} htmlFor="org" error={errors.org}>
              <Input id="org" autoComplete="organization" value={org} invalid={!!errors.org} onChange={e => { setOrg(e.target.value); clear('org') }} />
            </Field>
          </div>
          <Field label="Work email" htmlFor="email" error={errors.email}>
            <Input id="email" type="email" autoComplete="email" value={email} invalid={!!errors.email} onChange={e => { setEmail(e.target.value); clear('email') }} />
          </Field>
          <Field label="Country" htmlFor="country">
            <Select id="country" value={country} onChange={e => setCountry(e.target.value)}>
              {countries.map(c => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <SaveRow label="Save profile" {...profile} />
        </form>
      </Section>

      <Section id="password" title="Password" note="Use at least 8 characters with a letter and a number.">
        <form onSubmit={submitPassword} onChange={password.reset} noValidate className="flex flex-col gap-5">
          <Field label="Current password" htmlFor="current" error={errors.current}>
            <Input id="current" type="password" autoComplete="current-password" value={current} invalid={!!errors.current} onChange={e => { setCurrent(e.target.value); clear('current') }} />
          </Field>
          <Field label="New password" htmlFor="next">
            <Input
              id="next"
              type="password"
              autoComplete="new-password"
              aria-describedby="next-rules"
              value={next}
              invalid={!!errors.next}
              onChange={e => { setNext(e.target.value); clear('next') }}
            />
            <ul id="next-rules" className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[13px]">
              {passwordRules(next).map(r => (
                <li key={r.label} className={`flex items-center gap-1.5 ${r.ok ? 'text-white' : errors.next ? 'text-danger' : 'text-white/58'}`}>
                  <span aria-hidden>{r.ok ? '✓' : '·'}</span>
                  {r.label}
                  <span className="sr-only">{r.ok ? ' (met)' : ' (not met)'}</span>
                </li>
              ))}
            </ul>
            {errors.next && <p className="sr-only" role="alert">{errors.next}</p>}
          </Field>
          <SaveRow label="Update password" {...password} />
        </form>
      </Section>

      <Section id="notify" title="Notifications" note="Choose what we email you about. In-app notifications stay on.">
        <form onSubmit={submitPrefs} noValidate className="flex flex-col gap-5">
          <ul className="border-t border-white/12">
            {(Object.keys(prefLabels) as (keyof typeof prefLabels)[]).map(k => (
              <li key={k} className="border-b border-white/8 py-3">
                <Switch
                  label={prefLabels[k]}
                  checked={prefs[k]}
                  onChange={v => { setPrefs(p => ({ ...p, [k]: v })); notify.reset() }}
                />
              </li>
            ))}
          </ul>
          <SaveRow label="Save preferences" {...notify} />
        </form>
      </Section>
    </Page>
  )
}
