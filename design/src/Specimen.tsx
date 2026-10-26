import { useState, type ReactNode } from 'react'
import { Bell, MessageSquare, Search } from 'lucide-react'
import tokensCss from '@web/index.css?raw'
import { Button } from '@web/components/Button'
import { Checkbox } from '@web/components/Checkbox'
import { Field, Input, Select, Textarea } from '@web/components/Field'
import { Radio, RadioCard } from '@web/components/Radio'
import { Status, VerificationStatus } from '@web/components/Status'
import { Switch } from '@web/components/Switch'
import { Avatar, CountBadge, IconButton, Logo, Segmented, Tag } from '@web/components/ui'

const tokens = (prefix: string) =>
  [...tokensCss.matchAll(new RegExp(`--${prefix}-([\\w-]+):\\s*([^;]+);`, 'g'))].map(m => ({ name: m[1], value: m[2].trim() }))

const colourUse: Record<string, string> = {
  white: 'Primary text, primary button',
  black: 'Reserved',
  'ink-950': 'Deepest ground',
  'ink-900': 'Page background, text on white buttons',
  'ink-850': 'Sidebars, side panels, term sheet',
  'ink-800': 'Inputs, raised surfaces, select menus',
  'blue-700': 'Avatar fill',
  'blue-400': 'Notification badge, switch track on',
  'blue-300': 'Status dots, selected borders, focus ring',
  'blue-100': 'Primary button hover',
  'link-hover': 'Link hover',
  danger: 'Errors, destructive actions',
  signal: 'Chart lines only',
}

const textScale = [
  { cls: 'text-white', label: '1.00', use: 'Primary text' },
  { cls: 'text-white/80', label: '.80', use: 'Secondary text, emphasised meta' },
  { cls: 'text-white/72', label: '.72', use: 'Inactive navigation' },
  { cls: 'text-white/64', label: '.64', use: 'Body copy on dark' },
  { cls: 'text-white/58', label: '.58', use: 'Labels, meta, captions (minimum)' },
  { cls: 'text-white/50', label: '.50', use: 'Disabled and decorative only' },
]

const borderScale = [
  { cls: 'border-white/8', label: '.08', use: 'Row dividers' },
  { cls: 'border-white/12', label: '.12', use: 'Panels' },
  { cls: 'border-white/14', label: '.14', use: 'Inputs' },
  { cls: 'border-white/20', label: '.20', use: 'Secondary buttons' },
  { cls: 'border-white/32', label: '.32', use: 'Unchecked checkbox or radio' },
  { cls: 'border-white/55', label: '.55', use: 'Input focus' },
]

const typeScale = [
  { role: 'Page H1', spec: '40 / 300 / 1.05 / −.035em', cls: 'text-[40px] font-light leading-[1.05] tracking-[-.035em]', sample: 'Log in to VenNext' },
  { role: 'Section H2', spec: '26 / 300 / 1.2 / −.02em', cls: 'text-[26px] font-light leading-[1.2] tracking-[-.02em]', sample: 'Structure your offer in minutes' },
  { role: 'Form title', spec: '22 / 400 / 1.2 / −.015em', cls: 'text-[22px] leading-[1.2] tracking-[-.015em]', sample: 'Investment offer' },
  { role: 'Large figure', spec: '40 / 300 / 1 / −.03em, tabular', cls: 'tabular text-[40px] font-light leading-none tracking-[-.03em]', sample: '$1,200,000' },
  { role: 'Body', spec: '16 / 400 / 1.55', cls: 'text-base leading-[1.55] text-white/64', sample: 'Every profile follows one structure: problem, model, financials, team and terms.' },
  { role: 'Field label', spec: '14 / 400', cls: 'text-sm', sample: 'Monthly revenue' },
  { role: 'Meta / helper', spec: '13 / 400', cls: 'text-[13px] text-white/58', sample: 'Logistics · Seed · Riyadh' },
  { role: 'Mono ID / time', spec: '12 Geist Mono', cls: 'font-mono text-xs', sample: 'DR-0419 · OF-2291 · 09:42 GST' },
]

const spacing = [4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 96, 120, 140, 160]

const sections = ['Colour', 'Text', 'Type', 'Spacing', 'Radii', 'Buttons', 'Forms', 'Selection', 'Status', 'Elements']
const slug = (s: string) => s.toLowerCase()

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section id={slug(title)} className="scroll-mt-10 border-t border-white/8 py-14 first:border-t-0 first:pt-0">
      <h2 className="mb-8 text-[26px] font-light leading-[1.2] tracking-[-.02em]">{title}</h2>
      {children}
    </section>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[160px_minmax(0,1fr)] items-center gap-6 border-t border-white/8 py-5 first:border-t-0">
      <div className="text-[13px] text-white/58">{label}</div>
      <div className="flex flex-wrap items-center gap-4">{children}</div>
    </div>
  )
}

export default function Specimen() {
  const [notify, setNotify] = useState(true)
  const [off, setOff] = useState(false)
  const [view, setView] = useState<'list' | 'grid' | 'map'>('list')

  return (
    <div className="grid min-h-screen grid-cols-[212px_minmax(0,1fr)]">
      <aside className="sticky top-0 flex h-screen flex-col gap-5 border-r border-white/8 bg-ink-850 py-5">
        <div className="px-5.5">
          <Logo />
          <div className="mt-2 text-[13px] text-white/58">Design system</div>
        </div>
        <nav aria-label="Sections" className="flex flex-col gap-0.5 text-sm">
          {sections.map(s => (
            <a key={s} href={`#${slug(s)}`} className="mx-2.5 flex h-9 items-center rounded-ui px-3 text-white/72 transition-colors duration-200 ease-ui hover:bg-white/6 hover:text-white">
              {s}
            </a>
          ))}
        </nav>
        <p className="mt-auto px-5.5 text-[13px] text-white/58">Live components from <span className="font-mono text-xs">web/src</span></p>
      </aside>

      <main className="max-w-[1120px] px-[4vw] py-14">
        <header className="mb-14">
          <h1 className="text-[40px] font-light leading-[1.05] tracking-[-.035em]">
            Calm capital, <span className="text-white/58">in blue.</span>
          </h1>
          <p className="mt-4 max-w-[60ch] text-base leading-[1.55] text-white/64">
            One hue, used only for status, selection and focus. 10px corners, hairlines, sentence-case labels. Monospace is reserved for IDs, codes and times.
          </p>
        </header>

        <Section title="Colour">
          <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
            {tokens('color').map(c => (
              <div key={c.name} className="overflow-hidden rounded-ui border border-white/12">
                <div className="h-20 border-b border-white/8" style={{ background: c.value }} />
                <div className="flex flex-col gap-1 p-3.5">
                  <span className="text-sm">{c.name}</span>
                  <span className="font-mono text-xs text-white/58">{c.value}</span>
                  <span className="text-[13px] text-white/58">{colourUse[c.name] ?? ''}</span>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Text">
          <div className="grid grid-cols-2 gap-10">
            <div>
              <h3 className="mb-3 text-sm text-white/80">Text opacity</h3>
              {textScale.map(t => (
                <Row key={t.label} label={t.label}>
                  <span className={`text-[15px] ${t.cls}`}>{t.use}</span>
                </Row>
              ))}
            </div>
            <div>
              <h3 className="mb-3 text-sm text-white/80">Border opacity</h3>
              {borderScale.map(b => (
                <Row key={b.label} label={b.label}>
                  <span className={`h-10 w-16 rounded-ui border ${b.cls}`} />
                  <span className="text-[13px] text-white/64">{b.use}</span>
                </Row>
              ))}
            </div>
          </div>
        </Section>

        <Section title="Type">
          {typeScale.map(t => (
            <div key={t.role} className="grid grid-cols-[200px_minmax(0,1fr)] items-baseline gap-6 border-t border-white/8 py-5 first:border-t-0">
              <div className="flex flex-col gap-1">
                <span className="text-sm">{t.role}</span>
                <span className="text-[13px] text-white/58">{t.spec}</span>
              </div>
              <div className={t.cls}>{t.sample}</div>
            </div>
          ))}
        </Section>

        <Section title="Spacing">
          {spacing.map(s => (
            <div key={s} className="flex items-center gap-4 py-1.5">
              <span className="w-10 text-right font-mono text-xs text-white/58">{s}</span>
              <span className="h-3 bg-blue-400/22" style={{ width: s }} />
            </div>
          ))}
        </Section>

        <Section title="Radii">
          <div className="flex flex-wrap gap-6">
            {tokens('radius').map(r => (
              <div key={r.name} className="flex flex-col gap-3">
                <div className="size-24 border border-white/20 bg-ink-800" style={{ borderRadius: r.value }} />
                <span className="text-sm">{r.name}</span>
                <span className="font-mono text-xs text-white/58">{r.value}</span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Buttons">
          <Row label="Primary">
            <Button size="lg">Make an offer</Button>
            <Button size="md">Make an offer</Button>
            <Button size="sm">Make an offer</Button>
          </Row>
          <Row label="Secondary">
            <Button variant="secondary" size="lg">Explore startups</Button>
            <Button variant="secondary" size="md">Explore startups</Button>
            <Button variant="secondary" size="sm">Explore startups</Button>
          </Row>
          <Row label="Link">
            <Button variant="link">Forgot password?</Button>
            <Button variant="link" to="/startups">Browse startups</Button>
          </Row>
          <Row label="Loading">
            <Button loading loadingLabel="Logging in…">Log in</Button>
            <Button size="md" loading loadingLabel="Sending…">Send offer</Button>
          </Row>
          <Row label="Disabled">
            <Button disabled>Accept terms</Button>
            <Button variant="secondary" disabled>Accept terms</Button>
            <Button variant="link" disabled>Accept terms</Button>
          </Row>
        </Section>

        <Section title="Forms">
          <div className="grid max-w-[720px] grid-cols-2 gap-x-8 gap-y-5">
            <Field label="Email" htmlFor="f-email">
              <Input id="f-email" type="email" placeholder="you@company.com" />
            </Field>
            <Field label="Password" htmlFor="f-pass" action={<Button variant="link" className="text-[13px]">Forgot password?</Button>}>
              <Input id="f-pass" type="password" defaultValue="secret123" />
            </Field>
            <Field label="Amount (USD)" htmlFor="f-amount" helper="Minimum ticket is $50K.">
              <Input id="f-amount" defaultValue="250,000" />
            </Field>
            <Field label="Company name" htmlFor="f-company" error="Enter your company name.">
              <Input id="f-company" invalid />
            </Field>
            <Field label="Partnership type" htmlFor="f-type">
              <Select id="f-type" defaultValue="Equity">
                {['Equity', 'Revenue share', 'Buyout', 'Temporary partnership'].map(o => <option key={o}>{o}</option>)}
              </Select>
            </Field>
            <Field label="Stage" htmlFor="f-stage" error="Choose a stage.">
              <Select id="f-stage" invalid defaultValue="">
                <option value="" disabled>Choose a stage</option>
                <option>Seed</option>
              </Select>
            </Field>
            <div className="col-span-2">
              <Field label="Message to founder" htmlFor="f-msg" helper="Visible to the founder only.">
                <Textarea id="f-msg" placeholder="Add context for your offer" />
              </Field>
            </div>
          </div>
        </Section>

        <Section title="Selection">
          <Row label="Checkbox">
            <Checkbox>Remember me</Checkbox>
            <Checkbox defaultChecked>I agree to the terms</Checkbox>
            <Checkbox invalid>Accept the terms to continue</Checkbox>
          </Row>
          <Row label="Radio">
            <Radio name="r-demo" defaultChecked>Founder</Radio>
            <Radio name="r-demo">Investor</Radio>
          </Row>
          <Row label="Radio card">
            <div className="grid w-full max-w-[560px] grid-cols-2 gap-3">
              <RadioCard name="rc-demo" defaultChecked label="Equity" hint="Shares in exchange for capital" />
              <RadioCard name="rc-demo" label="Revenue share" hint="A cut of monthly revenue" />
            </div>
          </Row>
          <Row label="Switch">
            <Switch checked={notify} onChange={setNotify} label="Email notifications" />
            <Switch checked={off} onChange={setOff} label="Weekly digest" />
          </Row>
          <Row label="Segmented">
            <div className="w-72">
              <Segmented label="View" value={view} onChange={setView} options={[{ value: 'list', label: 'List' }, { value: 'grid', label: 'Grid' }, { value: 'map', label: 'Map' }]} />
            </div>
          </Row>
        </Section>

        <Section title="Status">
          <Row label="Tones">
            <Status tone="active">Agreed</Status>
            <Status tone="neutral">Published</Status>
            <Status tone="pending">Awaiting reply</Status>
            <Status tone="danger">Declined</Status>
          </Row>
          <Row label="Verification">
            <VerificationStatus value="verified" />
            <VerificationStatus value="in-review" />
            <VerificationStatus value="changes-requested" />
          </Row>
        </Section>

        <Section title="Elements">
          <Row label="Tag">
            {['Logistics', 'Fintech', 'Health', 'Energy'].map(t => <Tag key={t}>{t}</Tag>)}
          </Row>
          <Row label="Avatar">
            <Avatar initials="LH" />
            <Avatar initials="SA" size={40} />
            <Avatar initials="MK" size={48} />
          </Row>
          <Row label="Count badge">
            <CountBadge n={2} />
            <CountBadge n={12} />
          </Row>
          <Row label="Icon button">
            <IconButton label="Search"><Search size={18} /></IconButton>
            <IconButton label="Messages" badge={3}><MessageSquare size={18} /></IconButton>
            <IconButton label="Notifications" badge={12}><Bell size={18} /></IconButton>
          </Row>
          <Row label="Logo">
            <Logo />
          </Row>
        </Section>
      </main>
    </div>
  )
}
