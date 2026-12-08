import { Star } from 'lucide-react';
import { Link } from 'react-router';
import { getInvestorDashboard } from '../api/dashboards';
import type { SentStatus } from '../data/investorDashboard';
import { money } from '../lib/format';
import { useApiState } from '../lib/useApi';
import { DotStatus, H2, Kpi, Page, type DotTone } from './dashboard/parts';
const tones: Record<SentStatus, DotTone> = { 'Under negotiation': 'active', 'Changes requested': 'muted', Pending: 'outline', Accepted: 'filled', Expired: 'muted', Withdrawn: 'muted', Rejected: 'danger' };
const cols = 'grid grid-cols-[90px_minmax(0,1.4fr)_1fr_1fr_.8fr_1.3fr_90px] gap-4 max-[900px]:grid-cols-[90px_minmax(0,1fr)_auto] max-[900px]:gap-y-1.5 max-[640px]:grid-cols-[56px_minmax(0,1fr)_auto] max-[640px]:gap-x-3';
const under = (col: 2 | 3, row: 2 | 3) => `${col === 2 ? 'max-[900px]:col-start-2' : 'max-[900px]:col-start-3 max-[900px]:text-right'} ${row === 2 ? 'max-[900px]:row-start-2' : 'max-[900px]:row-start-3'}`;
const wide = 'max-[900px]:hidden';
const figure = 'text-[22px] font-light tracking-[-.03em] tabular';
const empty = 'border-b border-white/8 py-3.25 text-[13.5px] text-white/64';
export default function InvestorDashboard() {
    const { data, error, loading } = useApiState(getInvestorDashboard, []);
    if (error)
        return <Page><p role="alert" className="text-sm text-danger">{error.message}</p></Page>;
    if (loading || !data)
        return <Page />;
    const { thesis, matches, sentOffers, favorites, history, committed } = data;
    return (<Page>
      <header className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-6 border-b border-white/20 pb-7 max-[640px]:grid-cols-1 max-[640px]:justify-items-start max-[640px]:gap-4">
        <div>
          <div className="text-[13px] text-white/64">Your thesis</div>
          <h1 className="mt-3 max-w-[26ch] text-5xl leading-[1.05] font-light tracking-[-.025em] max-[640px]:text-[34px]">{thesis || 'Complete your investor profile to show your investment preferences.'}</h1>
        </div>
        <Link to="/investor/profile#thesis" className="border-b border-white/20 pb-0.75 text-[13px] transition-colors duration-200 ease-ui hover:text-link-hover">Edit thesis</Link>
      </header>

      <section aria-label="Key figures" className="grid grid-cols-5 border-b border-white/12 max-[900px]:grid-cols-2">
        <Kpi label="Sent offers" value={String(sentOffers.length)}/>
        <Kpi label="In negotiation" value={String(sentOffers.filter(o => o.status === 'Under negotiation').length)} active/>
        <Kpi label="Accepted deals" value={String(sentOffers.filter(o => o.status === 'Accepted').length)}/>
        <Kpi label="Favorites" value={favorites === null ? '—' : String(favorites.length)}/>
        <Kpi label="Committed via VenNext" value={committed === null ? '—' : money(committed)}/>
      </section>

      <section aria-labelledby="matches-h" className="pt-12">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <H2 id="matches-h">Matching your thesis</H2>
          <span className="text-[13px] text-white/64">{matches === null ? 'Matching is not available yet.' : 'Based on your investment preferences'}</span>
        </div>
        {matches === null
            ? <p className={`border-t border-white/20 ${empty}`}>Startup matching is not available yet.</p>
            : matches.length === 0 && <p className={`border-t border-white/20 ${empty}`}>No matches yet. Startups that fit your thesis appear here once they're published.</p>}
        <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))] gap-4">
          {matches?.map(m => (<Link key={m.id} to={`/startups/${m.id}`} className="flex flex-col gap-3 rounded-panel border border-white/10 bg-white/4 p-6 transition-[background-color,border-color,translate,scale] duration-240 ease-ui hover:-translate-y-0.5 hover:border-white/20 hover:bg-white/7">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-2xl leading-[1.15] tracking-[-.02em]">{m.name}</span>
                <span className="text-lg font-light tracking-[-.02em] whitespace-nowrap">{m.ask}</span>
              </div>
              <div className="text-[13px] text-white/64">{m.meta}</div>
              <div className="text-sm leading-normal text-pretty text-white/80">{m.line}</div>
              <div className="mt-auto border-t border-white/8 pt-3.5 text-[13px] text-white/64">Matches {m.why}</div>
            </Link>))}
        </div>
      </section>

      <section id="offers" aria-labelledby="offers-h" className="scroll-mt-6 pt-14">
        <H2 id="offers-h" className="mb-4">Sent offers</H2>
        {sentOffers.length === 0 ? <p className={`border-t border-white/20 ${empty}`}>No offers sent yet.</p> : (<div role="table" aria-label="Sent offers" className="border-t border-white/20">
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
                const dim = o.status === 'Expired' || o.status === 'Withdrawn';
                return (<div role="row" key={o.id} className={`${cols} items-baseline border-b border-white/8 py-4 text-sm ${dim ? 'text-white/64' : 'text-white'}`}>
                <span role="cell" className="font-mono text-[11px] text-white/64">{o.id}</span>
                <span role="cell" className={figure}>{o.name}</span>
                <span role="cell" className={`${figure} text-right`}>{o.amt}</span>
                <span role="cell" className={under(2, 2)}>{o.terms}</span>
                <span role="cell" className={`font-mono text-[11px] ${under(2, 3)}`}><span className="hidden font-sans text-[13px] text-white/64 max-[900px]:inline">Expires </span>{o.exp}</span>
                <span role="cell" className={under(3, 2)}><DotStatus tone={tones[o.status]}>{o.status}</DotStatus></span>
                <span role="cell" className={`text-right ${under(3, 3)}`}>
                  {o.href.startsWith('#')
                        ? <a href={o.href} className="text-[13px] text-white transition-colors duration-200 ease-ui hover:text-link-hover">{o.cta}</a>
                        : <Link to={o.href} className="text-[13px] text-white transition-colors duration-200 ease-ui hover:text-link-hover">{o.cta}</Link>}
                </span>
              </div>);
            })}
        </div>)}
      </section>

      <div className="grid grid-cols-2 gap-12 pt-14 max-[900px]:grid-cols-1">
        <section aria-labelledby="fav-h">
          <H2 id="fav-h" className="mb-4">Favorites</H2>
          <ul className="border-t border-white/20">
            {favorites === null
                ? <li className={empty}>Favorites are not available right now.</li>
                : favorites.length === 0 && <li className={empty}>No favorites yet. Star a startup while browsing to keep it here.</li>}
            {favorites?.map(f => (<li key={f.id}>
                <Link to={`/startups/${f.id}`} className="group grid grid-cols-[18px_minmax(0,1fr)] items-baseline gap-3 border-b border-white/8 py-3.25 text-sm">
                  <Star size={14} strokeWidth={1.5} aria-label="Favorite" className="translate-y-0.5 fill-blue-300 text-blue-300"/>
                  <span>
                    <span className="text-xl font-light tracking-[-.03em] transition-colors duration-200 ease-ui group-hover:text-link-hover">{f.n}</span>{' '}
                    {f.m && <span className="text-[13px] text-white/64">· {f.m}</span>}
                  </span>
                </Link>
              </li>))}
          </ul>
        </section>

        <section id="history" aria-labelledby="history-h" className="scroll-mt-6">
          <H2 id="history-h" className="mb-4">Investment history</H2>
          <ul className="border-t border-white/20">
            {history === null
                ? <li className={empty}>Investment history is not available yet.</li>
                : history.length === 0 && <li className={empty}>No agreements recorded yet.</li>}
            {history?.map(h => (<li key={h.name} className="grid grid-cols-[minmax(0,1fr)_auto_auto] items-baseline gap-5 border-b border-white/8 py-4 max-[640px]:grid-cols-[minmax(0,1fr)_auto] max-[640px]:gap-y-1">
                <span>
                  <span className="text-xl font-light tracking-[-.03em]">{h.name}</span>
                  <span className="mt-0.5 block text-[12.5px] text-white/64">{h.meta}</span>
                </span>
                <span className="text-[13px] max-[640px]:col-start-1 max-[640px]:row-start-2 max-[640px]:text-white/80">{h.terms}</span>
                <span className={figure}>{h.amt}</span>
              </li>))}
          </ul>
          <p className="mt-3.5 text-xs leading-[1.55] text-white/64">Amounts reflect agreements recorded on VenNext. Transfers and legal closing happen outside the platform.</p>
        </section>
      </div>
    </Page>);
}
