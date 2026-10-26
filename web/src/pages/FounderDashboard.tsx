import { useState } from 'react'
import { Link } from 'react-router'
import { buttonClass } from '../components/Button'
import { Tag } from '../components/ui'
import { founderNotifications, profileViews, readiness, receivedOffers, type OfferState, type ReceivedOffer } from '../data/founderDashboard'
import { DEAL_ID } from '../layouts/AppLayout'
import { DotStatus, H2, Kpi, Page, type DotTone } from './dashboard/parts'

const COUNTER = '/startups/qafla/offer?stage=counter'
const tones: Record<OfferState, DotTone> = { 'Under negotiation · v3': 'active', Pending: 'outline', 'Changes requested': 'muted', Rejected: 'danger' }
const rows: { k: string; get: (o: ReceivedOffer) => string; cls: string }[] = [
  { k: 'Amount', get: o => o.amount, cls: 'text-2xl font-light tracking-[-.03em] tabular' },
  { k: 'Type', get: o => o.type, cls: 'text-sm' },
  { k: 'Equity / share', get: o => o.share, cls: 'text-sm' },
  { k: 'Implied valuation', get: o => o.valuation, cls: 'text-sm' },
  { k: 'Value added', get: o => o.value, cls: 'text-sm' },
  { k: 'Expires', get: o => o.expires, cls: 'font-mono text-xs' },
]
const viewsMax = Math.max(...profileViews)
const small = buttonClass('secondary', 'sm', 'h-9.5 px-3.5 text-[13px] font-normal')

export default function FounderDashboard() {
  const [offers, setOffers] = useState(receivedOffers)
  const reject = (i: number) => setOffers(os => os.map((o, j) => (j === i ? { ...o, status: 'Rejected' } : o)))
  const cell = (i: number) => `border-l border-white/12 px-5 ${i === 0 ? 'bg-ink-800' : ''}`

  const actions = (o: ReceivedOffer, i: number) => {
    if (o.status === 'Rejected') return <p role="status" className="text-[13px] text-white/64">Offer rejected. The investor has been notified.</p>
    const rejectBtn = <button type="button" onClick={() => reject(i)} className="h-9.5 rounded-ui px-3.5 text-[13px] text-danger transition-colors hover:bg-white/6">Reject</button>
    if (i === 0) return <Link to={`/deals/${DEAL_ID}`} className={buttonClass('primary', 'sm', 'h-9.5 px-3.5 text-[13px] font-normal')}>Open Deal Room</Link>
    if (o.status === 'Pending') return <><Link to={COUNTER} className={small}>Accept</Link><Link to={COUNTER} className={small}>Counter</Link>{rejectBtn}</>
    return <><Link to={COUNTER} className={small}>Request changes</Link>{rejectBtn}</>
  }

  return (
    <Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-7">
        <div>
          <div className="text-[13px] text-white/64">Sat 3 Oct 2026 · Riyadh</div>
          <h1 className="mt-3 text-[56px] leading-none font-light tracking-[-.03em]">Qafla is raising $1.2M.</h1>
        </div>
        <div className="flex gap-2">
          {['Published', 'Verified startup'].map(t => (
            <Tag key={t} className="h-8"><span aria-hidden className="size-1.5 rounded-full bg-white" />{t}</Tag>
          ))}
        </div>
      </header>

      <section aria-label="Key figures" className="grid grid-cols-[1.6fr_repeat(4,1fr)] border-b border-white/12 max-[900px]:grid-cols-2">
        <div className="py-6 pr-6">
          <div className="text-[13px] text-white/64">Profile views · 30 days</div>
          <div className="mt-2 flex items-end gap-5">
            <div className="tabular text-[52px] leading-none font-light tracking-[-.02em]">2,418</div>
            <div aria-hidden className="flex h-10 min-w-15 flex-1 items-end gap-px">
              {profileViews.map((v, i) => (
                <div key={i} className={`flex-1 ${i === profileViews.length - 1 ? 'bg-blue-300' : 'bg-white/58'}`} style={{ height: `${(v / viewsMax) * 100}%` }} />
              ))}
            </div>
          </div>
          <div className="mt-2 text-xs text-white/64">+18% vs previous 30 days · 41 by verified investors</div>
        </div>
        <Kpi label="Received offers" value="3" />
        <Kpi label="Pending" value={String(offers.filter(o => o.status === 'Pending').length)} />
        <Kpi label="In negotiation" value={String(offers.filter(o => o.status.startsWith('Under negotiation')).length)} active />
        <Kpi label="Accepted deals" value="0" />
      </section>

      <section id="offers" className="scroll-mt-6 pt-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <H2>Compare offers</H2>
          <span className="text-[13px] text-white/64">Your ask: $1.2M · Equity · 10–12%</span>
        </div>
        <div className="overflow-x-auto">
          <div role="table" aria-label="Received offers" className="grid min-w-[760px] grid-cols-[200px_repeat(3,minmax(0,1fr))] border-t border-white/20">
            <div role="row" className="contents">
              <div role="columnheader" />
              {offers.map((o, i) => (
                <div role="columnheader" key={o.who} className={`${cell(i)} py-4.5`}>
                  <DotStatus tone={tones[o.status]}>{o.status}</DotStatus>
                  <div className="mt-2 text-2xl font-light tracking-[-.03em]">{o.who}</div>
                  <div className="text-xs text-white/64">{o.kind}</div>
                </div>
              ))}
            </div>
            {rows.map(r => (
              <div role="row" key={r.k} className="contents">
                <div role="rowheader" className="border-t border-white/8 py-3.5 text-[13px] text-white/64">{r.k}</div>
                {offers.map((o, i) => (
                  <div role="cell" key={o.who} className={`${cell(i)} border-t border-t-white/8 py-3.5 ${r.cls}`}>{r.get(o)}</div>
                ))}
              </div>
            ))}
            <div role="row" className="contents">
              <div role="cell" className="border-t border-white/20" />
              {offers.map((o, i) => (
                <div role="cell" key={o.who} className={`${cell(i)} flex flex-wrap items-center gap-1.5 border-t border-t-white/20 py-4`}>{actions(o, i)}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-12 pt-14 max-[900px]:grid-cols-1">
        <section id="ready" aria-labelledby="ready-h">
          <div className="mb-4 flex items-baseline justify-between">
            <H2 id="ready-h">Investment readiness</H2>
            <span className="tabular text-[13px]">94%</span>
          </div>
          <ul className="border-t border-white/20">
            {readiness.map(([k, p]) => (
              <li key={k} className="grid grid-cols-[minmax(0,1fr)_160px_70px] items-center gap-5 border-b border-white/8 py-3.25 text-sm max-[900px]:grid-cols-[minmax(0,1fr)_auto]">
                <span>{k}</span>
                <span aria-hidden className="block h-0.5 bg-white/12 max-[900px]:hidden">
                  <span className={`block h-0.5 transition-[width] duration-400 ${p === 100 ? 'bg-white' : 'bg-blue-300'}`} style={{ width: `${p}%` }} />
                </span>
                <span className={`tabular text-right text-[13px] ${p === 100 ? 'text-white/64' : 'text-blue-300'}`}>{p === 100 ? 'Done' : `${p}%`}</span>
              </li>
            ))}
          </ul>
          <div className="mt-7 grid grid-cols-3 rounded-panel border border-white/12 bg-ink-800 max-[900px]:grid-cols-2">
            {['Identity', 'Business', 'Documents'].map(k => (
              <div key={k} className="border-l border-white/12 p-4 first:border-l-0">
                <div className="text-[13px] text-white/64">{k}</div>
                <div className="mt-1.5 flex items-center gap-1.75 text-sm"><span aria-hidden className="size-1.5 rounded-full bg-white" />Verified</div>
              </div>
            ))}
          </div>
        </section>

        <section id="notifications" aria-labelledby="notif-h" className="scroll-mt-6">
          <H2 id="notif-h" className="mb-4">Notifications</H2>
          <ul className="border-t border-white/20">
            {founderNotifications.map(n => (
              <li key={n.t} className="grid grid-cols-[10px_1fr_auto] gap-3 border-b border-white/8 py-3.25 text-[13.5px] leading-[1.45]">
                <span aria-hidden className={`mt-1.5 size-1.5 rounded-full ${n.unread ? 'bg-blue-300' : 'bg-white/28'}`} />
                <span className={n.unread ? 'text-white' : 'text-white/80'}>
                  {n.unread && <span className="sr-only">Unread: </span>}
                  {n.t}
                </span>
                <span className="font-mono text-[11px] text-white/64">{n.when}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </Page>
  )
}
