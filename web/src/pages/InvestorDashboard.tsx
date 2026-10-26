import { Star } from 'lucide-react'
import { Link } from 'react-router'
import { favorites, history, matches, sentOffers, type SentStatus } from '../data/investorDashboard'
import { DotStatus, H2, Kpi, Page, type DotTone } from './dashboard/parts'

const tones: Record<SentStatus, DotTone> = { 'Under negotiation': 'active', Pending: 'outline', Accepted: 'filled', Expired: 'muted', Withdrawn: 'muted', Rejected: 'danger' }
const noteTone = { active: 'text-blue-300', neutral: 'text-white', muted: 'text-white/64' }
const cols = 'grid grid-cols-[90px_minmax(0,1.4fr)_1fr_1fr_.8fr_1.3fr_90px] gap-4 max-[900px]:grid-cols-[90px_minmax(0,1fr)_auto]'
const wide = 'max-[900px]:hidden'
const figure = 'text-[22px] font-light tracking-[-.03em] tabular'

export default function InvestorDashboard() {
  return (
    <Page>
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-6 border-b border-white/20 pb-7">
        <div>
          <div className="text-[13px] text-white/64">Your thesis</div>
          <h1 className="mt-3 max-w-[26ch] text-5xl leading-[1.05] font-light tracking-[-.025em]">Logistics and fintech, Seed to Series A, $500K–$3M tickets across the GCC.</h1>
        </div>
        <Link to="/settings" className="border-b border-white/20 pb-0.75 text-[13px] transition-colors hover:text-link-hover">Edit preferences</Link>
      </header>

      <section aria-label="Key figures" className="grid grid-cols-5 border-b border-white/12 max-[900px]:grid-cols-2">
        <Kpi label="Sent offers" value="5" />
        <Kpi label="In negotiation" value="1" active />
        <Kpi label="Accepted deals" value="2" />
        <Kpi label="Favorites" value="6" />
        <Kpi label="Committed via VenNext" value="$2.1M" />
      </section>

      <section aria-labelledby="matches-h" className="pt-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <H2 id="matches-h">Matching your thesis</H2>
          <span className="text-[13px] text-white/64">Based on your investment preferences</span>
        </div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4">
          {matches.map(m => (
            <Link
              key={m.id}
              to={`/startups/${m.id}`}
              className="flex flex-col gap-3 rounded-panel border border-white/10 bg-white/4 p-6 transition-[background-color,border-color,transform] duration-240 ease-ui hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/7"
            >
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-2xl leading-[1.15] tracking-[-.02em]">{m.name}</span>
                <span className="text-lg font-light tracking-[-.02em] whitespace-nowrap">{m.ask}</span>
              </div>
              <div className="text-[13px] text-white/64">{m.meta}</div>
              <div className="text-sm leading-normal text-pretty text-white/80">{m.line}</div>
              <div className="mt-auto border-t border-white/8 pt-3.5 text-[13px] text-white/64">Matches {m.why}</div>
            </Link>
          ))}
        </div>
      </section>

      <section id="offers" aria-labelledby="offers-h" className="scroll-mt-6 pt-14">
        <H2 id="offers-h" className="mb-4">Sent offers</H2>
        <div role="table" aria-label="Sent offers" className="border-t border-white/20">
          <div role="row" className={`${cols} border-b border-white/12 py-3 text-[13px] text-white/64`}>
            <span role="columnheader">Offer</span>
            <span role="columnheader">Startup</span>
            <span role="columnheader" className="text-right">Amount</span>
            <span role="columnheader" className={wide}>Terms</span>
            <span role="columnheader" className={wide}>Expires</span>
            <span role="columnheader" className={wide}>Status</span>
            <span role="columnheader" className={wide}><span className="sr-only">Action</span></span>
          </div>
          {sentOffers.map(o => {
            const dim = o.status === 'Expired' || o.status === 'Withdrawn'
            return (
              <div role="row" key={o.id} className={`${cols} items-baseline border-b border-white/8 py-4 text-sm ${dim ? 'text-white/64' : 'text-white'}`}>
                <span role="cell" className="font-mono text-[11px] text-white/64">{o.id}</span>
                <span role="cell" className={figure}>{o.name}</span>
                <span role="cell" className={`${figure} text-right`}>{o.amt}</span>
                <span role="cell" className={wide}>{o.terms}</span>
                <span role="cell" className={`font-mono text-[11px] ${wide}`}>{o.exp}</span>
                <span role="cell" className={wide}><DotStatus tone={tones[o.status]}>{o.status}</DotStatus></span>
                <span role="cell" className={`text-right ${wide}`}>
                  {o.href.startsWith('#')
                    ? <a href={o.href} className="text-[13px] text-white transition-colors hover:text-link-hover">{o.cta}</a>
                    : <Link to={o.href} className="text-[13px] text-white transition-colors hover:text-link-hover">{o.cta}</Link>}
                </span>
              </div>
            )
          })}
        </div>
      </section>

      <div className="grid grid-cols-2 gap-12 pt-14 max-[900px]:grid-cols-1">
        <section aria-labelledby="fav-h">
          <H2 id="fav-h" className="mb-4">Favorites</H2>
          <ul className="border-t border-white/20">
            {favorites.map(f => (
              <li key={f.id}>
                <Link to={`/startups/${f.id}`} className="group grid grid-cols-[18px_minmax(0,1fr)_auto] items-baseline gap-3 border-b border-white/8 py-3.25 text-sm">
                  <Star size={14} strokeWidth={1.5} aria-label="Favorite" className="translate-y-0.5 fill-blue-300 text-blue-300" />
                  <span>
                    <span className="text-xl font-light tracking-[-.03em] transition-colors group-hover:text-link-hover">{f.n}</span>{' '}
                    <span className="text-[13px] text-white/64">· {f.m}</span>
                  </span>
                  <span className={`text-[13px] ${noteTone[f.tone]}`}>{f.note}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section id="history" aria-labelledby="history-h" className="scroll-mt-6">
          <H2 id="history-h" className="mb-4">Investment history</H2>
          <ul className="border-t border-white/20">
            {history.map(h => (
              <li key={h.name} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-5 border-b border-white/8 py-4">
                <span>
                  <span className="text-xl font-light tracking-[-.03em]">{h.name}</span>
                  <span className="mt-0.5 block text-[12.5px] text-white/64">{h.meta}</span>
                </span>
                <span className="text-[13px]">{h.terms}</span>
                <span className={figure}>{h.amt}</span>
              </li>
            ))}
          </ul>
          <p className="mt-3.5 text-xs leading-[1.55] text-white/64">Amounts reflect agreements recorded on VenNext. Transfers and legal closing happen outside the platform.</p>
        </section>
      </div>
    </Page>
  )
}
