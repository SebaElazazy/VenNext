import { Bell, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { getDeal } from '../api/deals';
import { getNotifications, type AppNotification } from '../api/notifications';
import { Button } from '../components/Button';
import { Status } from '../components/Status';
import { IconButton } from '../components/ui';
import type { Deal, TimelineEvent } from '../data/deal';
import { useApi } from '../lib/useApi';
import { useSession } from '../session';
type Tab = 'timeline' | 'messages' | 'files' | 'meetings';
const TABS: Tab[] = ['timeline', 'messages', 'files', 'meetings'];
export default function DealRoom() {
    const { id = '' } = useParams();
    const deal = useApi(() => getDeal(id).then(d => d ?? null), [id]);
    if (deal === undefined)
        return null;
    if (!deal) {
        return (<div className="px-10 pt-9 pb-25">
        <h1 className="m-0 text-5xl leading-none font-light tracking-[-.025em]">Deal room not found</h1>
        <p className="mt-4 text-[15px] text-white/64">
          There's no deal room <span className="font-mono">{id}</span>, or you're not a participant.
        </p>
      </div>);
    }
    return <Room deal={deal}/>;
}
function Room({ deal }: {
    deal: Deal;
}) {
    const [params, setParams] = useSearchParams();
    const raw = params.get('tab') as Tab | null;
    const tab: Tab = raw && TABS.includes(raw) ? raw : 'timeline';
    const [sent, setSent] = useState<string[]>([]);
    const pick = (t: Tab) => setParams(t === 'timeline' ? {} : { tab: t });
    const labels: Record<Tab, [
        string,
        number
    ]> = {
        timeline: ['Timeline', deal.timeline.length],
        messages: ['Messages', deal.messages.length + sent.length],
        files: ['Shared files', deal.files.length],
        meetings: ['Meetings', (deal.nextMeeting ? 1 : 0) + deal.pastMeetings.length],
    };
    return (<>
      <header className="sticky top-0 z-10 border-b border-white/12 bg-ink-900 px-10 pt-5.5 max-[900px]:static max-[640px]:px-5">
        <div className="relative flex items-center justify-between gap-5 max-[640px]:flex-wrap max-[640px]:gap-3">
          <nav aria-label="Breadcrumb" className="min-w-0 text-[13px] text-white/64 max-[640px]:basis-full">
            <Link to={`/deals/${deal.id}`} className="hover:text-link-hover">Deal rooms</Link> /{' '}
            <span aria-current="page" className="font-mono text-white">{deal.id}</span> · Opened {deal.opened}
          </nav>
          <div className="flex items-center gap-2.5">
            <Notifications />
            <button type="button" onClick={() => pick('meetings')} className="h-9 rounded-ui bg-white px-4 text-[13px] whitespace-nowrap text-ink-900 max-[640px]:h-10 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-blue-100 active:scale-[.97]">
              Schedule meeting
            </button>
          </div>
        </div>

        <div className="mt-4.5 mb-5.5 flex flex-wrap items-end justify-between gap-6">
          <h1 className="m-0 text-5xl leading-none font-light tracking-[-.025em] max-[640px]:text-[34px] max-[640px]:leading-[1.05]">
            {deal.startup.name} <span className="text-white/58">×</span> {deal.investor.name}
          </h1>
          <div className="flex flex-wrap gap-2 text-[13px]">
            <span className="flex items-center gap-2 rounded-ui border border-white/16 bg-ink-800 px-2.5 py-1.75">
              <span aria-hidden className="size-1.5 rounded-full bg-white"/>{deal.status}
            </span>
            {deal.startup.verified && (<span className="flex items-center gap-2 rounded-ui border border-white/16 bg-ink-800 px-2.5 py-1.75">
                <span aria-hidden className="size-1.5 rounded-full bg-blue-300"/>Verified startup
              </span>)}
            {deal.investor.idVerified && (<span className="flex items-center gap-1 rounded-ui border border-white/28 px-2.5 py-1.75 text-white/80">
                Investor ID <Check size={14} strokeWidth={1.5} role="img" aria-label="verified"/>
              </span>)}
          </div>
        </div>

        <ol aria-label="Deal stage" className="mb-4.5 grid grid-cols-4 gap-1 max-[900px]:grid-cols-2">
          {deal.pipeline.map(p => (<li key={p.label} aria-current={p.state === 'current' ? 'step' : undefined}>
              <div className={`h-0.5 ${p.state === 'done' ? 'bg-white' : p.state === 'current' ? 'bg-blue-300' : 'bg-white/12'}`}/>
              <div className={`mt-2.5 text-[13px] ${p.state === 'done' ? 'text-white/80' : p.state === 'current' ? 'text-blue-300' : 'text-white/58'}`}>{p.label}</div>
            </li>))}
        </ol>

        <div role="tablist" aria-label="Deal room" className="flex gap-7 text-sm max-[640px]:-mx-5 max-[640px]:gap-5 max-[640px]:overflow-x-auto max-[640px]:px-5 max-[640px]:[scrollbar-width:none]" onKeyDown={e => {
            const i = TABS.indexOf(tab);
            const keys: Record<string, number> = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: TABS.length - 1 };
            const next = keys[e.key];
            if (next === undefined)
                return;
            e.preventDefault();
            const t = TABS[(next + TABS.length) % TABS.length];
            pick(t);
            document.getElementById(`tab-${t}`)?.focus();
        }}>
          {TABS.map(t => (<button key={t} type="button" role="tab" id={`tab-${t}`} aria-selected={tab === t} tabIndex={tab === t ? 0 : -1} aria-controls="deal-panel" onClick={() => pick(t)} className={`flex shrink-0 gap-2 border-b-2 py-3 whitespace-nowrap transition-colors duration-200 ease-ui ${tab === t ? 'border-white text-white' : 'border-transparent text-white/64 hover:text-white'}`}>
              {labels[t][0]}
              <span className="font-mono text-[11px] text-white/58">{labels[t][1]}</span>
            </button>))}
        </div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)_340px] items-start max-[1200px]:grid-cols-1">
        <section id="deal-panel" role="tabpanel" aria-labelledby={`tab-${tab}`} className="min-w-0 px-10 pt-8 pb-20 max-[640px]:px-5 max-[640px]:pt-6 max-[640px]:pb-12">
          {tab === 'timeline' && <Timeline deal={deal}/>}
          {tab === 'messages' && <Messages deal={deal} sent={sent} onSend={t => setSent(s => [...s, t])}/>}
          {tab === 'files' && <Files deal={deal}/>}
          {tab === 'meetings' && <Meetings deal={deal}/>}
        </section>
        <Rail deal={deal}/>
      </div>
    </>);
}
function Notifications() {
    const { viewRole } = useSession();
    const [open, setOpen] = useState(false);
    const loaded = useApi(() => getNotifications(viewRole), [viewRole]);
    const [read, setRead] = useState<Set<AppNotification>>(() => new Set());
    const items = (loaded ?? []).map(n => ({ ...n, unread: n.unread && !read.has(n) }));
    const box = useRef<HTMLDivElement>(null);
    const unread = items.filter(n => n.unread).length;
    useEffect(() => {
        if (!open)
            return;
        const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node))
            setOpen(false); };
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') {
            setOpen(false);
            box.current?.querySelector('button')?.focus();
        } };
        document.addEventListener('mousedown', onDown);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('mousedown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);
    return (<div ref={box} className="relative max-[640px]:static" onBlur={e => { if (!box.current?.contains(e.relatedTarget as Node))
        setOpen(false); }}>
      <IconButton label="Notifications" badge={unread} title="Notifications" aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(o => !o)} className={open ? 'bg-white/8' : ''}>
        <Bell size={18} strokeWidth={1.5} aria-hidden/>
      </IconButton>
      {open && (<div role="dialog" aria-label="Notifications" className="absolute top-11 right-0 z-30 w-95 origin-top-right max-[640px]:top-full max-[640px]:left-0 max-[640px]:mt-2 max-[640px]:w-auto overflow-hidden rounded-ui border border-white/28 bg-ink-800 shadow-[0_24px_48px_-24px_rgba(0,0,0,.6)] transition-[opacity,translate,scale] duration-150 ease-ui starting:scale-[.97] starting:opacity-0">
          <div className="flex justify-between border-b border-white/12 px-4.5 py-3.5 text-[13px] text-white/64">
            <span>Notifications</span>
            <button type="button" onClick={() => setRead(new Set(loaded))} className="hover:text-white max-[640px]:-my-2.5 max-[640px]:py-2.5">Mark all read</button>
          </div>
          {!items.length && <p className="px-4.5 py-3.5 text-[13px] text-white/64">No notifications yet.</p>}
          <ul>
            {items.map(n => (<li key={n.text} className="grid grid-cols-[10px_1fr_auto] gap-3 border-b border-white/8 px-4.5 py-3.5 text-[13px] leading-[1.45] last:border-b-0">
                <span className={`mt-1.5 size-1.5 rounded-full ${n.unread ? 'bg-blue-300' : 'bg-white/28'}`}/>
                <span>{n.unread && <span className="sr-only">Unread: </span>}{n.text}</span>
                <span className="font-mono text-[11px] text-white/64">{n.when}</span>
              </li>))}
          </ul>
        </div>)}
    </div>);
}
function marker(e: TimelineEvent) {
    switch (e.marker) {
        case 'ring': return 'rounded-full border-white';
        case 'circle': return 'rounded-full border-white bg-white';
        case 'outline': return 'border-white/58';
        case 'square': return e.terms ? 'border-blue-300 bg-blue-300' : 'border-white bg-white';
    }
}
function Timeline({ deal }: {
    deal: Deal;
}) {
    return (<ol>
      {deal.timeline.map(e => (<li key={e.when} className="grid grid-cols-[110px_22px_minmax(0,1fr)] gap-4 pb-7 max-[640px]:grid-cols-[14px_minmax(0,1fr)] max-[640px]:gap-x-3 max-[640px]:gap-y-1.5">
          <div className="pt-0.75 text-right font-mono max-[640px]:col-start-2 max-[640px]:row-start-1 max-[640px]:pt-0 max-[640px]:text-left text-[11px] tracking-[.08em] text-white/64">{e.when}</div>
          <div aria-hidden className="flex flex-col items-center max-[640px]:col-start-1 max-[640px]:row-span-2 max-[640px]:row-start-1">
            <span className={`mt-1 size-2.25 border ${marker(e)}`}/>
            <span className="mt-1.5 w-px flex-1 bg-white/12"/>
          </div>
          <div className="max-[640px]:col-start-2">
            <div className={`text-[13px] ${e.terms ? 'text-blue-300' : 'text-white/64'}`}>{e.kind}</div>
            <h2 className="mt-1 mb-1.5 text-[22px] leading-tight font-light tracking-[-.03em]">{e.title}</h2>
            <p className="max-w-[60ch] text-sm leading-[1.55] text-white/80">{e.body}</p>
          </div>
        </li>))}
    </ol>);
}
function Initials({ initials, mine, size = 32 }: {
    initials: string;
    mine: boolean;
    size?: number;
}) {
    return (<span aria-hidden style={{ width: size, height: size }} className={`grid shrink-0 place-items-center rounded-full text-[11px] ${mine ? 'bg-white text-ink-900' : 'border border-white/20'}`}>
      {initials}
    </span>);
}
function Messages({ deal, sent, onSend }: {
    deal: Deal;
    sent: string[];
    onSend: (t: string) => void;
}) {
    const { user } = useSession();
    const [draft, setDraft] = useState('');
    const me = { initials: user?.initials ?? '', who: user?.name ?? 'You', org: user?.org ?? '' };
    const all = [...deal.messages, ...sent.map(text => ({ ...me, when: 'Just now', text, mine: true }))];
    const send = () => {
        if (!draft.trim())
            return;
        onSend(draft.trim());
        setDraft('');
    };
    return (<div className="border-t border-white/12">
      <ul aria-live="polite">
        {all.map((m, i) => (<li key={i} className={`grid grid-cols-[40px_minmax(0,1fr)_auto] gap-4 border-b border-white/8 py-5 max-[640px]:grid-cols-[32px_minmax(0,1fr)] max-[640px]:gap-x-3 max-[640px]:gap-y-1.5 ${i >= deal.messages.length ? 'transition-[opacity,translate,scale] duration-200 ease-ui starting:translate-y-1 starting:opacity-0' : ''}`}>
            <Initials initials={m.initials} mine={m.mine}/>
            <div>
              <div className="text-sm font-medium">{m.who} {m.org && <span className="font-normal text-white/64">· {m.org}</span>}</div>
              <p className="mt-1.5 max-w-[64ch] text-[15px] leading-[1.6] text-white/90">{m.text}</p>
            </div>
            <span className="font-mono text-[11px] text-white/64 max-[640px]:col-start-2">{m.when}</span>
          </li>))}
      </ul>
      <form onSubmit={e => { e.preventDefault(); send(); }} className="mt-5 overflow-hidden rounded-ui border border-white/20 bg-ink-800 focus-within:border-white/55">
        <textarea rows={3} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey))
        send(); }} aria-label={`Message to ${deal.counterpart.name}`} placeholder={`Write to ${deal.counterpart.name}…`} className="block w-full resize-none bg-transparent p-4 text-[15px] leading-normal outline-none"/>
        <div className="flex items-center justify-between gap-3 border-t border-white/12 py-2.5 pr-3 pl-4 text-xs text-white/64">
          <span>Messages are kept on the deal record · Attach file</span>
          <button type="submit" className="shrink-0 rounded-ui bg-white px-4.5 py-2.5 text-[13px] max-[640px]:h-10 max-[640px]:py-0 text-ink-900 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-blue-100 active:scale-[.97]">Send</button>
        </div>
      </form>
    </div>);
}
const fileCols = 'grid grid-cols-[56px_minmax(0,1fr)_150px_160px_90px] gap-4 max-[900px]:grid-cols-[56px_minmax(0,1fr)_auto] max-[900px]:gap-y-0.5';
// Below 900px "Shared by" and "Access" sit under the file name instead of in their own columns.
const fileMeta = 'max-[900px]:col-start-2 max-[900px]:text-[13px] max-[900px]:text-white/64';
function Files({ deal }: {
    deal: Deal;
}) {
    return (<div className="border-t border-white/20">
      <div className={`${fileCols} border-b border-white/12 py-3 text-[13px] text-white/64`}>
        <span /><span>File</span><span className="max-[900px]:hidden">Shared by</span><span className="max-[900px]:hidden">Access</span><span className="text-right">Date</span>
      </div>
      <ul>
        {deal.files.map(f => (<li key={f.name} className={`${fileCols} items-center border-b border-white/8 py-4 text-sm`}>
            <span className="rounded-badge border border-white/28 py-1 text-center font-mono max-[900px]:row-span-3 max-[900px]:self-start text-[11px] tracking-[.08em] text-white/80">{f.ext}</span>
            <span>{f.name}<span className="mt-0.5 block text-xs text-white/64">{f.size}</span></span>
            <span className={`text-white/80 ${fileMeta} max-[900px]:row-start-2`}>{f.by}</span>
            <span className={`text-[13px] text-white/80 ${fileMeta} max-[900px]:row-start-3`}>{f.access}</span>
            <span className="text-right font-mono text-[11px] text-white/64 max-[900px]:col-start-3 max-[900px]:row-start-1">{f.date}</span>
          </li>))}
      </ul>
      <div className="mt-5 rounded-ui border border-dashed border-white/44 p-7 text-center text-[13px] text-white/64">
        Drop files to share with both parties · PDF, XLSX, DOCX up to 50 MB
      </div>
    </div>);
}
function Meetings({ deal }: {
    deal: Deal;
}) {
    const { first, zone, zoneNote } = deal.counterpart;
    const [slots, setSlots] = useState(() => new Set(deal.initialSlots));
    const [proposed, setProposed] = useState(false);
    const n = slots.size;
    const times = `${n} ${n === 1 ? 'time' : 'times'}`;
    const note = proposed
        ? `Sent. ${first} will confirm one of these in ${zone} time.`
        : n ? `${times} selected. ${first} sees them in ${zone} time${zoneNote ? ` (${zoneNote})` : ''}.` : 'No times selected yet.';
    const toggle = (k: number) => {
        setProposed(false);
        setSlots(s => {
            const next = new Set(s);
            if (!next.delete(k))
                next.add(k);
            return next;
        });
    };
    return (<div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-10">
      <div>
        <h2 className="mb-3 text-[15px] font-normal">Next meeting</h2>
        {deal.nextMeeting ? (<div className="rounded-ui border border-white/12 bg-white/4 p-6">
            <Status tone="active">Confirmed</Status>
            <div className="mt-3 text-[28px] leading-[1.1] font-light tracking-[-.025em]">{deal.nextMeeting.date}</div>
            <div className="mt-1.5 text-[15px] text-white/80">{deal.nextMeeting.time}</div>
            <div className="mt-4 border-t border-white/8 pt-4 text-sm leading-normal text-white/64">{deal.nextMeeting.agenda}</div>
            <div className="mt-5 flex flex-wrap gap-2">
              <Button size="sm" className="px-4.5 font-normal">Join video call</Button>
              <Button size="sm" variant="secondary" className="px-4.5 font-normal">Add to calendar</Button>
            </div>
            <p className="mt-3.5 text-[13px] text-white/58">You'll get a reminder 1 hour before.</p>
          </div>) : (<p className="text-sm text-white/64">No meeting scheduled yet.</p>)}

        {deal.pastMeetings.length > 0 && (<>
            <h2 className="mt-8 mb-1 text-[15px] font-normal">Past meetings</h2>

            {deal.pastMeetings.map(m => (<div key={m.title + m.date} className="flex items-center justify-between gap-4 border-b border-white/10 py-3.5 text-sm">
                <span>{m.title}<span className="mt-0.5 block text-[13px] text-white/58">{m.date}</span></span>
                <span className="text-[13px] whitespace-nowrap text-white/58">Notes coming soon</span>
              </div>))}
          </>)}
      </div>

      <div>
        <h2 className="mb-1 text-[15px] font-normal">Suggest new times</h2>
        <p className="mb-4.5 text-[13px] text-white/58">Pick one or more. Times are in your time zone.</p>
        <div className="flex flex-col gap-3.5">
          {deal.slotDays.map((day, di) => (<div key={day} role="group" aria-label={day} className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <span className="w-24 shrink-0 text-sm text-white/80">{day}</span>
              <div className="flex flex-wrap gap-2">
                {deal.slotTimes.map((t, ti) => {
                const k = di * deal.slotTimes.length + ti;
                const on = slots.has(k);
                return (<button key={t} type="button" aria-pressed={on} onClick={() => toggle(k)} className={`tabular h-10 min-w-19 rounded-ui border px-4 text-sm transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui active:scale-[.97] ${on ? 'border-blue-300 bg-blue-400/22' : 'border-white/16 hover:border-white/40'}`}>
                      {t}
                    </button>);
            })}
              </div>
            </div>))}
        </div>
        <div className="mt-5.5 flex flex-wrap items-center justify-between gap-x-5 gap-y-3 border-t border-white/10 pt-4.5">
          <span aria-live="polite" className="max-w-70 text-[13px] leading-normal text-white/64">{note}</span>
          <button type="button" disabled={n === 0 || proposed} onClick={() => setProposed(true)} className="h-11 rounded-ui bg-white px-5.5 text-sm text-ink-900 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui active:scale-[.97] enabled:hover:bg-blue-100 disabled:cursor-not-allowed disabled:bg-white/12 disabled:text-white/50">
            {proposed ? 'Times sent' : n ? `Send ${times}` : 'Send times'}
          </button>
        </div>
      </div>
    </div>);
}
function Rail({ deal }: {
    deal: Deal;
}) {
    const offer = `/startups/${deal.startup.id}/offer`;
    return (<aside aria-label="Deal summary" className="min-h-[calc(100vh-246px)] border-l border-white/12 bg-ink-800 px-7 pt-7 pb-10 max-[1200px]:static max-[1200px]:min-h-0 max-[1200px]:border-t max-[1200px]:border-l-0 max-[640px]:px-5">
      <div className="flex justify-between text-[13px] text-white/64"><span>Current terms · {deal.terms.version}</span><span>Proposed by {deal.terms.proposedBy}</span></div>
      <div className="mt-3.5 mb-4.5 text-[42px] leading-none font-light tracking-[-.03em]">{deal.terms.amount}</div>
      <dl className="tabular border-t border-white/12 text-[13px]">
        {deal.terms.rows.map(t => (<div key={t.label} className="flex justify-between border-b border-white/8 py-2.5">
            <dt className="text-white/64">{t.label}</dt>
            <dd>{t.value}{t.prev && <span className="text-white/58"> {t.prev}</span>}</dd>
          </div>))}
        <div className="flex justify-between py-2.5">
          <dt className="text-white/64">Awaiting</dt>
          <dd className="text-blue-300">{deal.terms.awaiting}</dd>
        </div>
      </dl>
      <div className="mt-4.5 mb-7.5 flex gap-1.5">
        <Link to={offer} className="flex-1 rounded-ui border border-white/20 py-2.75 text-center text-[13px] transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-white/6 active:scale-[.97]">Revise terms</Link>
        <Link to={offer} className="flex-1 rounded-ui border border-white/28 py-2.75 text-center text-[13px] text-danger transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-white/6 active:scale-[.97]">Withdraw</Link>
      </div>

      <h2 className="mb-2.5 text-[13px] font-normal text-white/64">Important dates</h2>
      <dl className="mb-7.5 border-t border-white/12 text-[13.5px]">
        {deal.keyDates.map(d => (<div key={d.label} className="flex justify-between border-b border-white/8 py-2.5 last:border-b-0">
            <dt>{d.label}</dt>
            <dd className="font-mono text-[13px]">{d.date}</dd>
          </div>))}
      </dl>

      <h2 className="mb-2.5 text-[13px] font-normal text-white/64">Participants</h2>
      <ul className="flex flex-col gap-2.5 text-[13.5px]">
        {deal.participants.map(p => (<li key={p.name} className="flex items-center gap-2.5">
            <Initials initials={p.initials} mine={p.mine} size={28}/>
            {p.name} <span className="text-white/64">· {p.org}</span>
          </li>))}
      </ul>
      <p className="mt-7 text-xs leading-[1.55] text-white/64">Agreement in the Deal Room records intent. Legal documentation and fund transfer happen outside VenNext.</p>
    </aside>);
}
