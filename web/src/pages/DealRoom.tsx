import { Bell, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { addDealFile, addDealMessage, confirmDealMeeting, createDealMeeting, getDeal, getDealFileDownloadUrl } from '../api/dealsLive';
import { getNotifications, markAllNotificationsRead, markNotificationRead } from '../api/notificationsLive';
import { registerFileAsset } from '../api/profiles';
import { Button } from '../components/Button';
import { Status } from '../components/Status';
import { IconButton } from '../components/ui';
import type { Deal, DealFile, TimelineEvent } from '../data/deal';
import { validatePrivateFile, uploadPrivateFile } from '../lib/privateStorage';
import { useApiState } from '../lib/useApi';
import { useSession } from '../session';
type Tab = 'timeline' | 'messages' | 'files' | 'meetings';
const TABS: Tab[] = ['timeline', 'messages', 'files', 'meetings'];
export default function DealRoom() {
    const { id = '' } = useParams();
    const { data: deal, error, loading } = useApiState(() => getDeal(id), [id]);
    if (loading)
        return null;
    if (error || !deal) {
        return (<div className="px-10 pt-9 pb-25">
        <h1 className="m-0 text-5xl leading-none font-light tracking-[-.025em]">Deal room not found</h1>
        <p className="mt-4 text-[15px] text-white/64">
          <span role={error ? 'alert' : undefined}>{error?.message ?? `There's no deal room ${id}, or you're not a participant.`}</span>
        </p>
      </div>);
    }
    return <Room deal={deal}/>;
}
function Room({ deal }: {
    deal: Deal;
}) {
    const [currentDeal, setCurrentDeal] = useState(deal);
    const [actionError, setActionError] = useState('');
    const [uploadingFile, setUploadingFile] = useState(false);
    const [params, setParams] = useSearchParams();
    const raw = params.get('tab') as Tab | null;
    const tab: Tab = raw && TABS.includes(raw) ? raw : 'timeline';
    const pick = (t: Tab) => setParams(t === 'timeline' ? {} : { tab: t });
    const labels: Record<Tab, [
        string,
        number
    ]> = {
        timeline: ['Timeline', currentDeal.timeline.length],
        messages: ['Messages', currentDeal.messages.length],
        files: ['Shared files', currentDeal.files.length],
        meetings: ['Meetings', (currentDeal.nextMeeting ? 1 : 0) + currentDeal.pastMeetings.length + currentDeal.pendingMeetings.length],
    };
    const reload = async () => setCurrentDeal(await getDeal(currentDeal.id));
    const sendMessage = async (text: string) => {
        setActionError('');
        try {
            await addDealMessage(currentDeal.id, text);
            await reload();
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to send the message.');
            throw error;
        }
    };
    const proposeMeeting = async (timestamps: string[]) => {
        setActionError('');
        try {
            await createDealMeeting(currentDeal.id, {
                title: 'Deal room meeting',
                agenda: '',
                durationMinutes: 30,
                proposedSlots: timestamps,
            });
            await reload();
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to propose meeting times.');
            throw error;
        }
    };
    const confirmMeeting = async (meetingId: string, slotId: string) => {
        setActionError('');
        try {
            await confirmDealMeeting(meetingId, slotId);
            await reload();
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to confirm the meeting.');
        }
    };
    const shareFile = async (file: File) => {
        setActionError('');
        try {
            validatePrivateFile(file, 'deals');
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Choose a PDF file up to 20 MB.');
            return;
        }
        setUploadingFile(true);
        try {
            const upload = await uploadPrivateFile(file, 'deals');
            const asset = await registerFileAsset(upload) as { id?: string; path?: string };
            if (!asset || typeof asset.id !== 'string' || asset.path !== upload.path)
                throw new Error('The server did not confirm file metadata registration.');
            await addDealFile(currentDeal.id, asset.id);
            await reload();
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to share the file.');
        } finally {
            setUploadingFile(false);
        }
    };
    const downloadFile = async (file: DealFile) => {
        setActionError('');
        try {
            window.location.assign(await getDealFileDownloadUrl(currentDeal.id, file.fileId));
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to download the file.');
        }
    };
    return (<>
      <header className="sticky top-0 z-10 border-b border-white/12 bg-ink-900 px-10 pt-5.5 max-[900px]:static max-[640px]:px-5">
        <div className="relative flex items-center justify-between gap-5 max-[640px]:flex-wrap max-[640px]:gap-3">
          <nav aria-label="Breadcrumb" className="min-w-0 text-[13px] text-white/64 max-[640px]:basis-full">
            <Link to={`/deals/${currentDeal.id}`} className="hover:text-link-hover">Deal rooms</Link> /{' '}
            <span aria-current="page" className="font-mono text-white">{currentDeal.id}</span> · Opened {currentDeal.opened}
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
            {currentDeal.startup.name} <span className="text-white/58">×</span> {currentDeal.investor.name}
          </h1>
          <div className="flex flex-wrap gap-2 text-[13px]">
            <span className="flex items-center gap-2 rounded-ui border border-white/16 bg-ink-800 px-2.5 py-1.75">
              <span aria-hidden className="size-1.5 rounded-full bg-white"/>{currentDeal.status}
            </span>
            {currentDeal.startup.verified && (<span className="flex items-center gap-2 rounded-ui border border-white/16 bg-ink-800 px-2.5 py-1.75">
                <span aria-hidden className="size-1.5 rounded-full bg-blue-300"/>Verified startup
              </span>)}
            {currentDeal.investor.idVerified && (<span className="flex items-center gap-1 rounded-ui border border-white/28 px-2.5 py-1.75 text-white/80">
                Investor ID <Check size={14} strokeWidth={1.5} role="img" aria-label="verified"/>
              </span>)}
          </div>
        </div>

        <ol aria-label="Deal stage" className="mb-4.5 grid grid-cols-4 gap-1 max-[900px]:grid-cols-2">
          {currentDeal.pipeline.map(p => (<li key={p.label} aria-current={p.state === 'current' ? 'step' : undefined}>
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
          {actionError && <p role="alert" className="mb-5 text-sm text-danger">{actionError}</p>}
          {tab === 'timeline' && <Timeline deal={currentDeal}/>}
          {tab === 'messages' && <Messages deal={currentDeal} onSend={sendMessage}/>}
          {tab === 'files' && <Files deal={currentDeal} uploading={uploadingFile} onUpload={shareFile} onDownload={downloadFile}/>}
          {tab === 'meetings' && <Meetings deal={currentDeal} onPropose={proposeMeeting} onConfirm={confirmMeeting}/>}
        </section>
        <Rail deal={currentDeal}/>
      </div>
    </>);
}
function Notifications() {
    const { viewRole } = useSession();
    const [open, setOpen] = useState(false);
    const { data: loaded, error: loadError } = useApiState(() => getNotifications(), [viewRole]);
    const [read, setRead] = useState<Set<string>>(() => new Set());
    const [actionError, setActionError] = useState('');
    const items = (loaded ?? []).map(n => ({ ...n, unread: n.unread && !read.has(n.id) }));
    const box = useRef<HTMLDivElement>(null);
    const unread = items.filter(n => n.unread).length;
    const markRead = async (id: string) => {
        setActionError('');
        try {
            await markNotificationRead(id);
            setRead(ids => new Set(ids).add(id));
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to mark the notification as read.');
        }
    };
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
            <button type="button" onClick={() => {
                void markAllNotificationsRead()
                    .then(() => setRead(new Set((loaded ?? []).map(n => n.id))))
                    .catch(error => setActionError(error instanceof Error ? error.message : 'Unable to mark notifications read.'));
            }} className="hover:text-white max-[640px]:-my-2.5 max-[640px]:py-2.5">Mark all read</button>
          </div>
          {(loadError || actionError) && <p role="alert" className="px-4.5 py-3.5 text-[13px] text-danger">{actionError || `Unable to load notifications: ${loadError?.message}`}</p>}
          {!items.length && !loadError && <p className="px-4.5 py-3.5 text-[13px] text-white/64">No notifications yet.</p>}
          <ul>
            {items.map(n => (<li key={n.id} className="grid grid-cols-[10px_1fr_auto] gap-3 border-b border-white/8 px-4.5 py-3.5 text-[13px] leading-[1.45] last:border-b-0">
                <span className={`mt-1.5 size-1.5 rounded-full ${n.unread ? 'bg-blue-300' : 'bg-white/28'}`}/>
                <button type="button" disabled={!n.unread} onClick={() => void markRead(n.id)} className={`text-left disabled:cursor-default ${n.unread ? 'text-white' : 'text-white/80'}`} aria-label={n.unread ? `Mark as read: ${n.text}` : n.text}>
                  {n.unread && <span className="sr-only">Unread: </span>}{n.text}
                </button>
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
function Messages({ deal, onSend }: {
    deal: Deal;
    onSend: (text: string) => Promise<void>;
}) {
    const [draft, setDraft] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const send = async () => {
        if (!draft.trim())
            return;
        setSaving(true);
        setError('');
        try {
            await onSend(draft.trim());
            setDraft('');
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'Unable to send the message.');
        } finally {
            setSaving(false);
        }
    };
    return (<div className="border-t border-white/12">
      <ul aria-live="polite">
        {deal.messages.map((m, i) => (<li key={`${m.when}-${i}`} className="grid grid-cols-[40px_minmax(0,1fr)_auto] gap-4 border-b border-white/8 py-5 max-[640px]:grid-cols-[32px_minmax(0,1fr)] max-[640px]:gap-x-3 max-[640px]:gap-y-1.5">
            <Initials initials={m.initials} mine={m.mine}/>
            <div>
              <div className="text-sm font-medium">{m.who} {m.org && <span className="font-normal text-white/64">· {m.org}</span>}</div>
              <p className="mt-1.5 max-w-[64ch] text-[15px] leading-[1.6] text-white/90">{m.text}</p>
            </div>
            <span className="font-mono text-[11px] text-white/64 max-[640px]:col-start-2">{m.when}</span>
          </li>))}
      </ul>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      <form onSubmit={e => { e.preventDefault(); void send(); }} className="mt-5 overflow-hidden rounded-ui border border-white/20 bg-ink-800 focus-within:border-white/55">
        <textarea rows={3} value={draft} onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey))
        void send(); }} aria-label={`Message to ${deal.counterpart.name}`} placeholder={`Write to ${deal.counterpart.name}…`} className="block w-full resize-none bg-transparent p-4 text-[15px] leading-normal outline-none"/>
        <div className="flex items-center justify-between gap-3 border-t border-white/12 py-2.5 pr-3 pl-4 text-xs text-white/64">
          <span>Messages are kept on the deal record · Attach file</span>
          <button type="submit" disabled={saving || !draft.trim()} className="shrink-0 rounded-ui bg-white px-4.5 py-2.5 text-[13px] max-[640px]:h-10 max-[640px]:py-0 text-ink-900 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-blue-100 active:scale-[.97] disabled:cursor-not-allowed disabled:opacity-50">{saving ? 'Sending…' : 'Send'}</button>
        </div>
      </form>
    </div>);
}
const fileCols = 'grid grid-cols-[56px_minmax(0,1fr)_150px_160px_90px] gap-4 max-[900px]:grid-cols-[56px_minmax(0,1fr)_auto] max-[900px]:gap-y-0.5';
// Below 900px "Shared by" and "Access" sit under the file name instead of in their own columns.
const fileMeta = 'max-[900px]:col-start-2 max-[900px]:text-[13px] max-[900px]:text-white/64';
function Files({ deal, uploading, onUpload, onDownload }: {
    deal: Deal;
    uploading: boolean;
    onUpload: (file: File) => void;
    onDownload: (file: DealFile) => void;
}) {
    return (<div className="border-t border-white/20">
      <div className={`${fileCols} border-b border-white/12 py-3 text-[13px] text-white/64`}>
        <span /><span>File</span><span className="max-[900px]:hidden">Shared by</span><span className="max-[900px]:hidden">Access</span><span className="text-right">Date</span>
      </div>
      <ul>
        {deal.files.map(f => (<li key={f.id} className={`${fileCols} items-center border-b border-white/8 py-4 text-sm`}>
            <span className="rounded-badge border border-white/28 py-1 text-center font-mono max-[900px]:row-span-3 max-[900px]:self-start text-[11px] tracking-[.08em] text-white/80">{f.ext}</span>
            <span><button type="button" onClick={() => onDownload(f)} className="text-left underline-offset-3 hover:underline">{f.name}</button><span className="mt-0.5 block text-xs text-white/64">{f.size}</span></span>
            <span className={`text-white/80 ${fileMeta} max-[900px]:row-start-2`}>{f.by}</span>
            <span className={`text-[13px] text-white/80 ${fileMeta} max-[900px]:row-start-3`}>{f.access}</span>
            <span className="text-right font-mono text-[11px] text-white/64 max-[900px]:col-start-3 max-[900px]:row-start-1">{f.date}</span>
          </li>))}
      </ul>
      <label
        onDragOver={event => event.preventDefault()}
        onDrop={event => {
            event.preventDefault();
            const file = event.dataTransfer.files[0];
            if (file) onUpload(file);
        }}
        className="mt-5 block cursor-pointer rounded-ui border border-dashed border-white/44 p-7 text-center text-[13px] text-white/64"
      >
        <input
          type="file"
          accept=".pdf,application/pdf"
          disabled={uploading}
          className="sr-only"
          onChange={event => {
              const file = event.currentTarget.files?.[0];
              if (file) onUpload(file);
              event.currentTarget.value = '';
          }}
        />
        {uploading ? 'Uploading file…' : 'Drop files to share with both parties · PDF up to 20 MB'}
      </label>
    </div>);
}
function Meetings({ deal, onPropose, onConfirm }: {
    deal: Deal;
    onPropose: (timestamps: string[]) => Promise<void>;
    onConfirm: (meetingId: string, slotId: string) => Promise<void>;
}) {
    const { first, zone, zoneNote } = deal.counterpart;
    const [slots, setSlots] = useState(() => new Set(deal.initialSlots));
    const [proposed, setProposed] = useState(false);
    const [saving, setSaving] = useState(false);
    const [meetingError, setMeetingError] = useState('');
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
    const sendTimes = async () => {
        setSaving(true);
        setMeetingError('');
        try {
            await onPropose([...slots].map(index => deal.slotStartsAt[index]).filter((value): value is string => !!value));
            setProposed(true);
        } catch (error) {
            setMeetingError(error instanceof Error ? error.message : 'Unable to propose meeting times.');
        } finally {
            setSaving(false);
        }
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

        {deal.pendingMeetings.map(meeting => (<div key={meeting.id} className="mt-4 rounded-ui border border-white/12 p-4">
            <h3 className="text-sm">{meeting.title}</h3>
            {meeting.agenda && <p className="mt-1 text-[13px] text-white/64">{meeting.agenda}</p>}
            <p className="mt-3 text-[13px] text-white/64">Choose a proposed time</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {meeting.slots.map(slot => <button key={slot.id} type="button" onClick={() => void onConfirm(meeting.id, slot.id)} className="h-10 rounded-ui border border-white/20 px-3 text-[13px] hover:bg-white/6">{new Date(slot.startsAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</button>)}
            </div>
          </div>))}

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
          <button type="button" disabled={n === 0 || proposed || saving} onClick={() => void sendTimes()} className="h-11 rounded-ui bg-white px-5.5 text-sm text-ink-900 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui active:scale-[.97] enabled:hover:bg-blue-100 disabled:cursor-not-allowed disabled:bg-white/12 disabled:text-white/50">
            {saving ? 'Sending…' : proposed ? 'Times sent' : n ? `Send ${times}` : 'Send times'}
          </button>
        </div>
        {meetingError && <p role="alert" className="mt-3 text-sm text-danger">{meetingError}</p>}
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
