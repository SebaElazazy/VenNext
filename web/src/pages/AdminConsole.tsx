import { useState } from 'react'
import { ADMIN_NOW, adminStats, checkDescriptions, checkLabels, industries, offerMonitoring, reports, reviewQueue, type Check } from '../data/admin'
import { relativeTime } from '../lib/format'
import { DotStatus, Kpi, Page, type DotTone } from './dashboard/parts'

type Decision = 'approved' | 'changes' | 'rejected'

const glyphs: Record<Check, { g: string; label: string; cls: string }> = {
  v: { g: '■', label: 'Verified', cls: 'border-white bg-white text-ink-900' },
  p: { g: '◌', label: 'Pending', cls: 'border-white/58 text-white' },
  c: { g: '!', label: 'Requires changes', cls: 'border-blue-300 text-blue-300' },
  r: { g: '×', label: 'Rejected', cls: 'border-danger text-danger' },
  n: { g: '–', label: 'Not submitted', cls: 'border-white/28 text-white/58' },
}
const decisions: Record<Decision, { label: string; tone: DotTone }> = {
  approved: { label: 'Published', tone: 'filled' },
  changes: { label: 'Changes requested', tone: 'active' },
  rejected: { label: 'Rejected', tone: 'danger' },
}
const monitorTone: Record<string, DotTone> = { Negotiation: 'active', Pending: 'outline', Accepted: 'filled', Expired: 'muted' }
const topOffers = Math.max(...industries.map(i => i[1]))
const h2 = 'm-0 font-light tracking-[-.02em]'

function Glyph({ c, title }: { c: Check; title?: string }) {
  const g = glyphs[c]
  return (
    <span role="img" aria-label={`${title ? title + ': ' : ''}${g.label}`} title={title ? `${title}: ${g.label}` : g.label} className={`flex size-5.5 shrink-0 items-center justify-center rounded-badge border font-mono text-[11px] ${g.cls}`}>
      <span aria-hidden>{g.g}</span>
    </span>
  )
}

export default function AdminConsole() {
  const [sel, setSel] = useState(0)
  const [decided, setDecided] = useState<Record<number, Decision>>({})
  const [note, setNote] = useState('')
  const [error, setError] = useState<string | null>(null)

  const q = reviewQueue[sel]
  const d = decided[sel]
  const age = (date: Date) => relativeTime(date, ADMIN_NOW)
  const pending = reviewQueue.length - Object.keys(decided).length

  const pick = (i: number) => {
    if (i === sel) return // keep a draft note when the selected row is clicked again
    setSel(i)
    setNote('')
    setError(null)
  }
  const decide = (k: Decision) => {
    if (k !== 'approved' && !note.trim()) {
      setError(`Add a note to the representative before ${k === 'changes' ? 'requesting changes' : 'rejecting'}.`)
      return
    }
    setDecided(p => ({ ...p, [sel]: k }))
    setError(null)
  }

  return (
    <Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-6">
        <div>
          <div className="text-[13px] text-white/64">Platform operations · Sat 3 Oct 2026</div>
          <h1 className="mt-3 text-[52px] leading-none font-light tracking-[-.03em]">{pending} startups awaiting review.</h1>
        </div>
        <span className="text-[13px] text-white/64">Median review time · 2.4 days</span>
      </header>

      <section aria-label="Platform figures" className="grid grid-cols-[repeat(5,1fr)_1.6fr] border-b border-white/12 max-[1200px]:grid-cols-3 min-[900px]:max-[1200px]:[&>*:nth-child(3n+1)]:border-l-0 min-[900px]:max-[1200px]:[&>*:nth-child(3n+1)]:pl-0 max-[900px]:grid-cols-2">
        {adminStats.map(s => <Kpi key={s.label} label={s.label} value={s.value} active={s.active} size="text-[44px]" />)}
        <div className="border-l border-white/12 py-4.5 pl-6">
          <div className="mb-2 text-[13px] text-white/64">Most active industries · offers</div>
          <ul aria-label="Offers by industry">
            {industries.map(([k, n]) => (
              <li key={k} className="mb-1 grid grid-cols-[72px_1fr_28px] items-center gap-2.5 text-[11.5px]">
                <span>{k}</span>
                <span aria-hidden className="block h-1.5 bg-white/8">
                  <span className={`block h-1.5 ${k === 'Logistics' ? 'bg-blue-300' : 'bg-white'}`} style={{ width: `${(n / topOffers) * 100}%` }} />
                </span>
                <span className="tabular text-right">{n}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="queue" className="grid grid-cols-[minmax(0,1fr)_400px] items-start gap-8 pt-11 max-[1200px]:grid-cols-1">
        <div>
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className={`${h2} text-[34px]`}>Review queue</h2>
            <span className="text-[13px] text-white/64">ID · business · documents</span>
          </div>
          <ul aria-label="Startups awaiting review" className="border-t border-white/20">
            {reviewQueue.map((item, i) => {
              const dec = decided[i]
              return (
                <li key={item.code}>
                  <button
                    type="button"
                    aria-current={sel === i || undefined}
                    onClick={() => pick(i)}
                    className={`grid w-full grid-cols-[minmax(0,1.5fr)_1fr_90px_160px] items-center gap-4 border-b border-white/8 px-3 py-3.75 text-left transition-colors duration-200 ease-ui max-[900px]:grid-cols-[minmax(0,1fr)_auto] ${sel === i ? 'bg-white/8' : 'hover:bg-white/4'}`}
                  >
                    <span>
                      <span className="text-[21px] font-light tracking-[-.03em]">{item.name}</span>
                      <span className="mt-0.5 block text-xs text-white/64">{item.meta}</span>
                    </span>
                    <span className="flex gap-1.5 max-[900px]:hidden">
                      {item.checks.map((c, j) => <Glyph key={j} c={c} title={checkLabels[j]} />)}
                    </span>
                    <span className="font-mono text-[11px] text-white/64 max-[900px]:hidden">{age(item.submitted)}</span>
                    <span className="text-right whitespace-nowrap">
                      {dec ? <DotStatus tone={decisions[dec].tone}>{decisions[dec].label}</DotStatus> : <DotStatus tone="muted">In review</DotStatus>}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
          <ul aria-label="Legend" className="mt-3 flex flex-wrap gap-x-4.5 gap-y-2 text-[13px] text-white/64">
            {(Object.keys(glyphs) as Check[]).map(c => (
              <li key={c} className="flex items-center gap-2"><Glyph c={c} />{glyphs[c].label}</li>
            ))}
          </ul>
        </div>

        <aside aria-label={`Review ${q.name}`} className="sticky top-6 rounded-panel border border-white/20 bg-ink-800 max-[1200px]:static">
          <div className="border-b border-white/12 px-5.5 py-5">
            <div className="text-[13px] text-white/64"><span className="font-mono text-xs">{q.code}</span> · submitted {age(q.submitted)}</div>
            <div className="mt-1.5 text-[34px] font-light tracking-[-.01em]">{q.name}</div>
            <div className="text-[13px] text-white/80">{q.meta} · Rep: {q.rep}</div>
          </div>
          <div className="px-5.5 py-1.5">
            <ul>
              {q.checks.map((c, j) => (
                <li key={j} className="grid grid-cols-[22px_1fr_auto] items-center gap-3 border-b border-white/8 py-3 text-sm">
                  <Glyph c={c} />
                  <span>{checkLabels[j]}<span className="block text-xs text-white/64">{checkDescriptions[j]}</span></span>
                  <span className="text-[13px] text-white/64">{glyphs[c].label}</span>
                </li>
              ))}
            </ul>
            <div className="py-3 text-[13px] leading-normal text-white/80">Profile: 7 of 7 sections complete · Pitch deck attached</div>
          </div>
          <div className="border-t border-white/12 px-5.5 pt-4 pb-5">
            <label htmlFor="review-note" className="sr-only">Note to representative</label>
            <textarea
              id="review-note"
              rows={2}
              value={note}
              disabled={!!d}
              onChange={e => { setNote(e.target.value); if (error) setError(null) }}
              aria-invalid={!!error || undefined}
              aria-describedby={error ? 'review-note-error' : undefined}
              placeholder="Note to representative (required for changes or rejection)"
              className={`block w-full resize-none rounded-ui border bg-ink-900 p-2.5 text-[13px] outline-none transition-colors duration-200 ease-ui focus:border-white/55 disabled:opacity-50 ${error ? 'border-danger focus:border-danger' : 'border-white/12'}`}
            />
            {error && <p id="review-note-error" role="alert" className="mt-2 text-[13px] text-danger">{error}</p>}
            <div className="mt-2.5 grid grid-cols-[1.2fr_1fr_.8fr] gap-1.5 max-[900px]:grid-cols-1">
              <button type="button" disabled={!!d} onClick={() => decide('approved')} className="h-10 rounded-ui bg-white text-[13px] font-medium text-ink-900 transition-colors duration-200 ease-ui hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50">Approve &amp; publish</button>
              <button type="button" disabled={!!d} onClick={() => decide('changes')} className="h-10 rounded-ui border border-white/20 text-[13px] transition-colors duration-200 ease-ui hover:bg-white/6 disabled:cursor-not-allowed disabled:opacity-50">Request changes</button>
              <button type="button" disabled={!!d} onClick={() => decide('rejected')} className="h-10 rounded-ui border border-white/28 text-[13px] text-danger transition-colors duration-200 ease-ui hover:bg-white/6 disabled:cursor-not-allowed disabled:opacity-50">Reject</button>
            </div>
            <p role="status" className={`mt-2.5 text-xs ${d ? 'text-white' : 'text-white/64'}`}>
              {d
                ? `Decision recorded: ${decisions[d].label.toLowerCase()}. Representative notified.`
                : 'Approving publishes the profile to investors. Verified badge appears when all three checks are verified.'}
            </p>
          </div>
        </aside>
      </section>

      <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,.8fr)] gap-10 pt-14 max-[900px]:grid-cols-1">
        <section id="offers" aria-labelledby="monitor-h" className="scroll-mt-6">
          <h2 id="monitor-h" className={`${h2} mb-3.5 text-[30px]`}>Offer monitoring</h2>
          <ul className="border-t border-white/20 text-[13.5px]">
            {offerMonitoring.map(o => (
              <li key={o.pair} className="grid grid-cols-[1fr_auto_auto] items-center gap-3.5 border-b border-white/8 py-3">
                <span>{o.pair}</span>
                <span className="tabular text-[13px]">{o.amt}</span>
                <DotStatus tone={monitorTone[o.status]}>{o.status}</DotStatus>
              </li>
            ))}
          </ul>
        </section>
        <section id="reports" aria-labelledby="reports-h" className="scroll-mt-6">
          <h2 id="reports-h" className={`${h2} mb-3.5 text-[30px]`}>Reports</h2>
          <ul className="border-t border-white/20 text-[13.5px] leading-[1.45]">
            {reports.map(r => (
              <li key={r.t} className={`border-b border-white/8 py-3 ${r.open ? '' : 'text-white/64'}`}>
                <DotStatus tone={r.open ? 'danger' : 'muted'} className="mb-1">{r.open ? 'Open' : 'Resolved'} · {r.when}</DotStatus>
                <div>{r.t}</div>
              </li>
            ))}
          </ul>
        </section>
        <section id="categories" aria-labelledby="cats-h" className="scroll-mt-6">
          <h2 id="cats-h" className={`${h2} mb-3.5 text-[30px]`}>Categories</h2>
          <ul className="border-t border-white/20 text-[13.5px]">
            {industries.map(([k, , st]) => (
              <li key={k} className="flex justify-between border-b border-white/8 py-2.5"><span>{k}</span><span className="text-[13px] text-white/64">{st} startups</span></li>
            ))}
          </ul>
          {/* ponytail: no-op until categories are editable (backend phase) */}
          <button type="button" disabled title="Available once categories are editable" className="mt-3 border-b border-white/20 text-[13px] transition-colors enabled:hover:text-link-hover disabled:cursor-not-allowed disabled:text-white/58">+ Add category</button>
        </section>
      </div>
    </Page>
  )
}
