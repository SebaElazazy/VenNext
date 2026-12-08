import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { buttonClass } from '../components/Button';
import { Tag } from '../components/ui';
import { getFounderDashboard } from '../api/dashboards';
import { getNotifications } from '../api/notifications';
import { respondOffer } from '../api/offersLive';
import { checkLabels, checkStatus } from '../data/admin';
import type { FounderDashboardData, OfferState, ReceivedOffer } from '../data/founderDashboard';
import { money } from '../lib/format';
import { formSteps } from '../lib/startupDraft';
import { useApiState } from '../lib/useApi';
import { DotStatus, H2, Kpi, Page, type DotTone } from './dashboard/parts';
const tones: Record<Exclude<OfferState, `Under negotiation${string}`>, DotTone> = { Pending: 'outline', 'Changes requested': 'muted', Accepted: 'filled', Rejected: 'danger', Withdrawn: 'muted', Expired: 'muted' };
const tone = (s: OfferState) => s.startsWith('Under negotiation') ? 'active' : tones[s as keyof typeof tones];
const rows: {
    k: string;
    get: (o: ReceivedOffer) => string;
    cls: string;
}[] = [
    { k: 'Amount', get: o => o.amount, cls: 'text-2xl font-light tracking-[-.03em] tabular' },
    { k: 'Type', get: o => o.type, cls: 'text-sm' },
    { k: 'Equity / share', get: o => o.share, cls: 'text-sm' },
    { k: 'Implied valuation', get: o => o.valuation, cls: 'text-sm' },
    { k: 'Value added', get: o => o.value, cls: 'text-sm' },
    { k: 'Expires', get: o => o.expires, cls: 'font-mono text-xs' },
];
const small = buttonClass('secondary', 'sm', 'h-9.5 px-3.5 text-[13px] font-normal');
const today = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const empty = 'border-b border-white/8 py-3.25 text-[13.5px] text-white/64';
export default function FounderDashboard() {
    const { data, error, loading } = useApiState(getFounderDashboard, []);
    if (error)
        return <Page><p role="alert" className="text-sm text-danger">{error.message}</p></Page>;
    return loading || !data ? <Page /> : <Dashboard data={data}/>;
}
function Dashboard({ data: { startup, views, readiness, checks, ...data } }: {
    data: FounderDashboardData;
}) {
    const { data: notifications, error: notificationError } = useApiState(() => getNotifications(), []);
    const [offers, setOffers] = useState(data.offers);
    const [confirming, setConfirming] = useState<number | null>(null);
    const [savingOfferId, setSavingOfferId] = useState<string | null>(null);
    const [actionError, setActionError] = useState('');
    const focusNext = useRef<string | null>(null);
    useEffect(() => {
        if (focusNext.current)
            document.getElementById(focusNext.current)?.focus();
        focusNext.current = null;
    });
    const step = (next: number | null, focus: string) => { focusNext.current = focus; setConfirming(next); };
    const respond = async (offer: ReceivedOffer, index: number, status: 3 | 4) => {
        setSavingOfferId(offer.id);
        setActionError('');
        try {
            const result = await respondOffer(offer.id, { status });
            const expected = status === 3 ? 3 : 4;
            if (result.status !== expected || (status === 3 && !result.dealId))
                throw new Error('The server did not confirm the requested offer response.');
            setOffers(current => current.map(item => item.id === offer.id
                ? { ...item, status: status === 3 ? 'Accepted' : 'Rejected', deal: result.dealId ?? undefined }
                : item));
            if (status === 4)
                step(null, `offer-${index}-status`);
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to update the offer.');
        } finally {
            setSavingOfferId(null);
        }
    };
    const counter = (offer: ReceivedOffer) => `/startups/${startup?.id}/offer?stage=counter&offerId=${offer.id}`;
    const viewsMax = Math.max(1, ...views);
    const ready = formSteps.map((s, i) => [s.label, readiness[i] ?? 0] as const);
    const readyAvg = Math.round(ready.reduce((n, [, p]) => n + p, 0) / ready.length);
    const cell = (i: number) => `border-l border-white/12 px-5 max-[900px]:order-(--o) max-[900px]:border-l-0 max-[900px]:px-4 ${i === 0 ? 'bg-ink-800' : ''}`;
    const at = (i: number, n: number) => ({ '--o': i * 10 + n }) as CSSProperties;
    const label = (k: string) => <span aria-hidden className="hidden shrink-0 text-[13px] font-normal tracking-normal text-white/64 max-[900px]:inline">{k}</span>;
    const actions = (o: ReceivedOffer, i: number) => {
        if (o.status === 'Rejected')
            return <p id={`offer-${i}-status`} tabIndex={-1} role="status" className="text-[13px] text-white/64 transition-opacity duration-200 ease-ui starting:opacity-0">Offer rejected. The investor has been notified.</p>;
        if (confirming === i)
            return (<div role="group" aria-labelledby={`offer-${i}-q`} onKeyDown={e => { if (e.key === 'Escape')
                step(null, `offer-${i}-reject`); }} className="flex w-full flex-col gap-2 text-[13px] text-white/80 transition-[opacity,translate,scale] duration-200 ease-ui starting:translate-y-1 starting:opacity-0">
        <p id={`offer-${i}-q`}>Reject this offer? {o.who} will be notified.</p>
        <div className="flex gap-1.5">
          <button type="button" disabled={savingOfferId === o.id} onClick={() => void respond(o, i, 4)} className="h-9.5 flex-1 rounded-ui border border-danger/60 text-danger transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-danger/10 active:scale-[.97] disabled:opacity-58">Reject offer</button>
          <button id={`offer-${i}-keep`} type="button" onClick={() => step(null, `offer-${i}-reject`)} className="h-9.5 flex-1 rounded-ui border border-white/20 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-white/6 active:scale-[.97]">Keep</button>
        </div>
      </div>);
        const rejectBtn = <button id={`offer-${i}-reject`} type="button" onClick={() => step(i, `offer-${i}-keep`)} className="h-9.5 rounded-ui px-3.5 text-[13px] text-danger transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-white/6 active:scale-[.97]">Reject</button>;
        if (o.deal && o.status === 'Accepted')
            return <Link to={`/deals/${o.deal}`} className={buttonClass('primary', 'sm', 'h-9.5 px-3.5 text-[13px] font-normal')}>Open Deal Room</Link>;
        if (o.awaitingParty !== 'Founder')
            return <span className="text-[13px] text-white/64">Waiting for investor</span>;
        if (o.status === 'Pending' || o.status.startsWith('Under negotiation') || o.status === 'Changes requested')
            return <><button type="button" disabled={savingOfferId === o.id} onClick={() => void respond(o, i, 3)} className={small}>Accept</button><Link to={counter(o)} className={small}>Counter</Link>{rejectBtn}</>;
        return <span className="text-[13px] text-white/64">{o.status}</span>;
    };
    return (<Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-7">
        <div>
          <div className="text-[13px] text-white/64">{today}</div>
          <h1 className="mt-3 text-[56px] leading-none font-light tracking-[-.03em] max-[640px]:text-[38px]">{startup ? `${startup.name} is raising ${money(startup.ask)}.` : 'Set up your startup profile.'}</h1>
        </div>
        <div className="flex gap-2">
          {!startup && <Link to="/founder/startup/new" className={buttonClass('primary', 'sm')}>Create startup profile</Link>}
          {startup?.tags.map(t => (<Tag key={t} className="h-8"><span aria-hidden className="size-1.5 rounded-full bg-white"/>{t}</Tag>))}
        </div>
      </header>

      <section aria-label="Key figures" className="grid grid-cols-[1.6fr_repeat(4,1fr)] border-b border-white/12 max-[900px]:grid-cols-2">
        <div className="py-6 pr-6">
          <div className="text-[13px] text-white/64">Profile views · 30 days</div>
          <div className="mt-2 flex items-end gap-5 max-[900px]:flex-col max-[900px]:items-stretch max-[900px]:gap-3">
            <div className="tabular text-[52px] leading-none font-light tracking-[-.02em]">{views.reduce((n, v) => n + v, 0).toLocaleString('en-US')}</div>
            <div aria-hidden className="flex h-10 min-w-15 flex-1 items-end gap-px max-[900px]:flex-none">
              {views.map((v, i) => (<div key={i} className={`flex-1 ${i === views.length - 1 ? 'bg-blue-300' : 'bg-white/58'}`} style={{ height: `${(v / viewsMax) * 100}%` }}/>))}
            </div>
          </div>
        </div>
        <Kpi label="Received offers" value={String(offers.length)}/>
        <Kpi label="Pending" value={String(offers.filter(o => o.status === 'Pending').length)}/>
        <Kpi label="In negotiation" value={String(offers.filter(o => o.status.startsWith('Under negotiation')).length)} active/>
        <Kpi label="Accepted deals" value={String(offers.filter(o => o.status === 'Accepted').length)}/>
      </section>

      <section id="offers" className="scroll-mt-6 pt-12">
        {actionError && <p role="alert" className="mb-4 text-sm text-danger">{actionError}</p>}
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
          <H2>Compare offers</H2>
          {startup && <span className="text-[13px] text-white/64">Your ask: {money(startup.ask)} · {startup.askTerms}</span>}
        </div>
        {offers.length === 0 ? <p className={`border-t border-white/20 ${empty}`}>No offers yet. Offers from investors appear here once your profile is published.</p> : (<div className="overflow-x-auto">
          <div role="table" aria-label="Received offers" className="grid min-w-[760px] grid-cols-[200px_repeat(3,minmax(0,1fr))] border-t border-white/20 max-[900px]:min-w-0 max-[900px]:grid-cols-1">
            <div role="row" className="contents">
              <div role="columnheader" className="max-[900px]:hidden"/>
              {offers.map((o, i) => (<div role="columnheader" key={o.who} style={at(i, 0)} className={`${cell(i)} py-4.5 ${i ? 'max-[900px]:mt-8 max-[900px]:border-t max-[900px]:border-white/20' : ''}`}>
                  <DotStatus tone={tone(o.status)}>{o.status}</DotStatus>
                  <div className="mt-2 text-2xl font-light tracking-[-.03em]">{o.who}</div>
                  <div className="text-xs text-white/64">{o.kind}</div>
                </div>))}
            </div>
            {rows.map((r, n) => (<div role="row" key={r.k} className="contents">
                <div role="rowheader" className="border-t border-white/8 py-3.5 text-[13px] text-white/64 max-[900px]:hidden">{r.k}</div>
                {offers.map((o, i) => (<div role="cell" key={o.who} style={at(i, 1 + n)} className={`${cell(i)} border-t border-t-white/8 py-3.5 max-[900px]:flex max-[900px]:items-baseline max-[900px]:justify-between max-[900px]:gap-4 max-[900px]:text-right ${r.cls}`}>{label(r.k)}{r.get(o)}</div>))}
              </div>))}
            <div role="row" className="contents">
              <div role="cell" className="border-t border-white/20 max-[900px]:hidden"/>
              {offers.map((o, i) => (<div role="cell" key={o.who} style={at(i, 9)} className={`${cell(i)} flex flex-wrap items-center gap-1.5 border-t border-t-white/20 py-4`}>{actions(o, i)}</div>))}
            </div>
          </div>
        </div>)}
      </section>

      <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] gap-12 pt-14 max-[900px]:grid-cols-1">
        <section id="ready" aria-labelledby="ready-h">
          <div className="mb-4 flex items-baseline justify-between">
            <H2 id="ready-h">Investment readiness</H2>
            <span className="tabular text-[13px]">{readyAvg}%</span>
          </div>
          <ul className="border-t border-white/20">
            {ready.map(([k, p], i) => (<li key={k} className="grid grid-cols-[minmax(0,1fr)_160px_70px] items-center gap-5 border-b border-white/8 py-3.25 text-sm max-[900px]:grid-cols-[minmax(0,1fr)_auto]">
                <Link to={`/founder/startup?step=${formSteps[i].id}`} className="underline-offset-3 hover:text-link-hover hover:underline">{k}</Link>
                <span aria-hidden className="block h-0.5 bg-white/12 max-[900px]:hidden">
                  <span className={`block h-0.5 origin-left transition-transform duration-300 ease-ui ${p === 100 ? 'bg-white' : 'bg-blue-300'}`} style={{ transform: `scaleX(${p / 100})` }}/>
                </span>
                <span className={`tabular text-right text-[13px] ${p === 100 ? 'text-white/64' : 'text-blue-300'}`}>{p === 100 ? 'Done' : `${p}%`}</span>
              </li>))}
          </ul>
          <div className="mt-7 grid grid-cols-3 rounded-panel border border-white/12 bg-ink-800 max-[900px]:grid-cols-2">
            {checks.map((c, i) => (<div key={checkLabels[i]} className="border-l border-white/12 p-4 first:border-l-0 max-[900px]:odd:border-l-0 max-[900px]:nth-3:col-span-2 max-[900px]:nth-3:border-t">
                <div className="text-[13px] text-white/64">{checkLabels[i]}</div>
                <div className="mt-1.5 flex items-center gap-1.75 text-sm"><span aria-hidden className={`size-1.5 rounded-full ${c === 'v' ? 'bg-white' : 'border border-white/58'}`}/>{checkStatus[c]}</div>
              </div>))}
          </div>
        </section>

        <section id="notifications" aria-labelledby="notif-h" className="scroll-mt-6">
          <H2 id="notif-h" className="mb-4">Notifications</H2>
          <ul className="border-t border-white/20">
            {notificationError && <li role="alert" className={empty}>{notificationError.message}</li>}
            {notifications?.length === 0 && <li className={empty}>No notifications yet.</li>}
            {notifications?.map(n => (<li key={n.text} className="grid grid-cols-[10px_1fr_auto] gap-3 border-b border-white/8 py-3.25 text-[13.5px] leading-[1.45]">
                <span aria-hidden className={`mt-1.5 size-1.5 rounded-full ${n.unread ? 'bg-blue-300' : 'bg-white/28'}`}/>
                <span className={n.unread ? 'text-white' : 'text-white/80'}>
                  {n.unread && <span className="sr-only">Unread: </span>}
                  {n.text}
                </span>
                <span className="font-mono text-[11px] text-white/64">{n.when}</span>
              </li>))}
          </ul>
        </section>
      </div>
    </Page>);
}
