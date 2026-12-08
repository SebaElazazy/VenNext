import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Input } from '../components/Field';
import { Fade } from '../components/ui';
import { getAdminConsole } from '../api/dashboards';
import { createAdminCategory, reviewStartup, type StartupReviewStatus } from '../api/adminLive';
import { checkDescriptions, checkLabels, checkStatus, type AdminConsoleData, type Check } from '../data/admin';
import { relativeTime } from '../lib/format';
import { useApiState } from '../lib/useApi';
import { DotStatus, Kpi, Page, type DotTone } from './dashboard/parts';
type Decision = 'approved' | 'changes' | 'rejected';
const glyphs: Record<Check, {
    g: string;
    cls: string;
}> = {
    v: { g: '■', cls: 'border-white bg-white text-ink-900' },
    p: { g: '◌', cls: 'border-white/58 text-white' },
    c: { g: '!', cls: 'border-blue-300 text-blue-300' },
    r: { g: '×', cls: 'border-danger text-danger' },
    n: { g: '–', cls: 'border-white/28 text-white/58' },
};
const decisions: Record<Decision, {
    label: string;
    tone: DotTone;
}> = {
    approved: { label: 'Published', tone: 'filled' },
    changes: { label: 'Changes requested', tone: 'active' },
    rejected: { label: 'Rejected', tone: 'danger' },
};
const monitorTone: Record<AdminConsoleData['offerMonitoring'][number]['status'], DotTone> = {
    'Under negotiation': 'active',
    Pending: 'outline',
    'Changes requested': 'active',
    Accepted: 'filled',
    Rejected: 'danger',
    Withdrawn: 'muted',
    Expired: 'muted',
};
const h2 = 'm-0 font-light tracking-[-.02em]';
function Glyph({ c, title }: {
    c: Check;
    title?: string;
}) {
    const g = glyphs[c];
    const label = checkStatus[c];
    return (<span role="img" aria-label={`${title ? title + ': ' : ''}${label}`} title={title ? `${title}: ${label}` : label} className={`flex size-5.5 shrink-0 items-center justify-center rounded-badge border font-mono text-[11px] ${g.cls}`}>
      <span aria-hidden>{g.g}</span>
    </span>);
}
const today = new Date().toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
const empty = 'border-b border-white/8 py-3 text-[13.5px] text-white/64';
export default function AdminConsole() {
    const { data, error, loading } = useApiState(getAdminConsole, []);
    if (error)
        return <Page><p role="alert" className="text-sm text-danger">Unable to load the admin console: {error.message}</p></Page>;
    if (loading || !data)
        return <Page><p role="status" className="text-sm text-white/64">Loading admin console…</p></Page>;
    return <Console data={data}/>;
}
function Console({ data: { queue: reviewQueue, stats, industries, offerMonitoring, reports } }: {
    data: AdminConsoleData;
}) {
    const [sel, setSel] = useState(0);
    const [decided, setDecided] = useState<Record<number, Decision>>({});
    const [note, setNote] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [savingStartupId, setSavingStartupId] = useState<string | null>(null);
    const q = reviewQueue[sel];
    const d = decided[sel];
    const age = (date: Date | null) => date ? relativeTime(date) : '—';
    const pending = reviewQueue.length - Object.keys(decided).length;
    const topOffers = Math.max(1, ...industries.map(i => i[1]));
    const adminStats = [
        { label: 'Total users', value: stats.users },
        { label: 'Startups', value: stats.startups },
        { label: 'Investors', value: stats.investors },
        { label: 'Offers', value: stats.offers },
        { label: 'Accepted', value: stats.accepted, active: true },
    ];
    const pick = (i: number) => {
        if (i === sel)
            return;
        setSel(i);
        setNote('');
        setError(null);
    };
    const decide = async (k: Decision) => {
        if (k !== 'approved' && !note.trim()) {
            setError(`Add a note to the representative before ${k === 'changes' ? 'requesting changes' : 'rejecting'}.`);
            return;
        }
        if (!q)
            return;
        setSavingStartupId(q.id);
        setError(null);
        const status: StartupReviewStatus = k === 'approved' ? 4 : k === 'changes' ? 2 : 3;
        try {
            await reviewStartup(q.id, status, note.trim() || null);
            setDecided(p => ({ ...p, [sel]: k }));
        } catch (reason) {
            setError(reason instanceof Error ? reason.message : 'The review decision could not be saved.');
        } finally {
            setSavingStartupId(null);
        }
    };
    return (<Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-6">
        <div>
          <div className="text-[13px] text-white/64">Platform operations · {today}</div>
          <h1 className="mt-3 text-[52px] leading-none font-light tracking-[-.03em] max-[640px]:text-[36px]">{pending} {pending === 1 ? 'startup' : 'startups'} awaiting review.</h1>
        </div>
      </header>

      <section aria-label="Platform figures" className="grid grid-cols-[repeat(5,1fr)_1.6fr] border-b border-white/12 max-[1200px]:grid-cols-3 min-[900px]:max-[1200px]:[&>*:nth-child(3n+1)]:border-l-0 min-[900px]:max-[1200px]:[&>*:nth-child(3n+1)]:pl-0 max-[900px]:grid-cols-2">
        {adminStats.map(s => <Kpi key={s.label} label={s.label} value={s.value.toLocaleString('en-US')} active={s.active} size="text-[44px]"/>)}
        <div className="border-l border-white/12 py-4.5 pl-6 max-[900px]:col-span-2 max-[900px]:border-t max-[900px]:border-l-0 max-[900px]:pl-0">
          <div className="mb-2 text-[13px] text-white/64">Most active industries · offers</div>
          <ul aria-label="Offers by industry">
            {industries.length === 0 && <li className="text-[13px] text-white/64">No offers yet.</li>}
            {industries.map(([k, n], i) => (<li key={k} className="mb-1 grid grid-cols-[72px_1fr_28px] items-center gap-2.5 text-[11.5px]">
                <span>{k}</span>
                <span aria-hidden className="block h-1.5 bg-white/8">
                  <span className={`block h-1.5 ${i === 0 ? 'bg-blue-300' : 'bg-white'}`} style={{ width: `${(n / topOffers) * 100}%` }}/>
                </span>
                <span className="tabular text-right">{n}</span>
              </li>))}
          </ul>
        </div>
      </section>

      <section id="queue" className="grid grid-cols-[minmax(0,1fr)_400px] items-start gap-8 pt-11 max-[1200px]:grid-cols-1">
        <div>
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <h2 className={`${h2} text-[34px] max-[640px]:text-[30px]`}>Review queue</h2>
            <span className="text-[13px] text-white/64">ID · business · documents</span>
          </div>
          <ul aria-label="Startups awaiting review" className="border-t border-white/20">
            {reviewQueue.length === 0 && <li className={`px-3 ${empty}`}>No startups awaiting review.</li>}
            {reviewQueue.map((item, i) => {
            const dec = decided[i];
            return (<li key={item.code}>
                  <button type="button" aria-current={sel === i || undefined} onClick={() => pick(i)} className={`grid w-full grid-cols-[minmax(0,1.5fr)_1fr_90px_160px] items-center gap-4 border-b border-white/8 px-3 py-3.75 text-left transition-colors duration-200 ease-ui max-[900px]:grid-cols-[minmax(0,1fr)_auto] ${sel === i ? 'bg-white/8' : 'hover:bg-white/4'}`}>
                    <span>
                      <span className="text-[21px] font-light tracking-[-.03em]">{item.name}</span>
                      <span className="mt-0.5 block text-xs text-white/64">{item.meta}</span>
                    </span>
                    <span className="flex gap-1.5 max-[900px]:hidden">
                      {item.checks.map((c, j) => <Glyph key={j} c={c} title={checkLabels[j]}/>)}
                    </span>
                    <span className="font-mono text-[11px] text-white/64 max-[900px]:hidden">{age(item.submitted)}</span>
                    <span className="text-right whitespace-nowrap">
                      {dec ? <DotStatus tone={decisions[dec].tone}>{decisions[dec].label}</DotStatus> : <DotStatus tone="muted">In review</DotStatus>}
                    </span>
                  </button>
                </li>);
        })}
          </ul>
          <ul aria-label="Legend" className="mt-3 flex flex-wrap gap-x-4.5 gap-y-2 text-[13px] text-white/64">
            {(Object.keys(glyphs) as Check[]).map(c => (<li key={c} className="flex items-center gap-2"><Glyph c={c}/>{checkStatus[c]}</li>))}
          </ul>
        </div>

        {q && <aside aria-label={`Review ${q.name}`} className="sticky top-6 rounded-panel border border-white/20 bg-ink-800 max-[1200px]:static">
          <div className="border-b border-white/12 px-5.5 py-5 max-[640px]:px-4">
            <div className="text-[13px] text-white/64"><span className="font-mono text-xs">{q.code}</span> · submitted {age(q.submitted)}</div>
            <div className="mt-1.5 text-[34px] font-light tracking-[-.01em] max-[640px]:text-[28px]">{q.name}</div>
            <div className="text-[13px] text-white/80">{q.meta} · Rep: {q.rep}</div>
          </div>
          <div className="px-5.5 py-1.5 max-[640px]:px-4">
            <ul>
              {q.checks.map((c, j) => (<li key={j} className="grid grid-cols-[22px_1fr_auto] items-center gap-3 border-b border-white/8 py-3 text-sm">
                  <Glyph c={c}/>
                  <span>{checkLabels[j]}<span className="block text-xs text-white/64">{checkDescriptions[j]}</span></span>
                  <span className="text-[13px] text-white/64">{checkStatus[c]}</span>
                </li>))}
            </ul>
          </div>
          <div className="border-t border-white/12 px-5.5 pt-4 pb-5 max-[640px]:px-4">
            <label htmlFor="review-note" className="sr-only">Note to representative</label>
            <textarea id="review-note" rows={2} value={note} disabled={!!d || savingStartupId === q.id} onChange={e => { setNote(e.target.value); if (error)
            setError(null); }} aria-invalid={!!error || undefined} aria-describedby={error ? 'review-note-error' : undefined} placeholder="Note to representative (required for changes or rejection)" className={`block w-full resize-none rounded-ui border bg-ink-900 p-2.5 text-[13px] outline-none transition-colors duration-200 ease-ui focus:border-white/55 disabled:opacity-50 ${error ? 'border-danger focus:border-danger' : 'border-white/12'}`}/>
            {error && <p id="review-note-error" role="alert" className="mt-2 text-[13px] text-danger">{error}</p>}
            <div className="mt-2.5 grid grid-cols-[1.2fr_1fr_.8fr] gap-1.5 max-[900px]:grid-cols-1">
              <button type="button" disabled={!!d || savingStartupId === q.id} onClick={() => decide('approved')} className="h-10 rounded-ui bg-white text-[13px] font-medium text-ink-900 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[.97]">Approve &amp; publish</button>
              <button type="button" disabled={!!d || savingStartupId === q.id} onClick={() => decide('changes')} className="h-10 rounded-ui border border-white/20 text-[13px] transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-white/6 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[.97]">Request changes</button>
              <button type="button" disabled={!!d || savingStartupId === q.id} onClick={() => decide('rejected')} className="h-10 rounded-ui border border-white/28 text-[13px] text-danger transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-white/6 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[.97]">Reject</button>
            </div>
            <p role="status" className={`mt-2.5 text-xs ${d ? 'text-white' : 'text-white/64'}`}>
              <Fade key={d || 'hint'}>
                {d
                ? `Decision saved: ${decisions[d].label.toLowerCase()}.`
                : savingStartupId === q.id ? 'Saving review decision…'
                : 'Approving publishes the profile to investors. Verified badge appears when all three checks are verified.'}
              </Fade>
            </p>
          </div>
        </aside>}
      </section>

      <div className="grid grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,.8fr)] gap-10 pt-14 max-[900px]:grid-cols-1">
        <section id="offers" aria-labelledby="monitor-h" className="scroll-mt-6">
          <h2 id="monitor-h" className={`${h2} mb-3.5 text-[30px]`}>Offer monitoring</h2>
          <ul className="border-t border-white/20 text-[13.5px]">
            {offerMonitoring.length === 0 && <li className={empty}>No offers yet.</li>}
            {offerMonitoring.map(o => (<li key={o.id} className="grid grid-cols-[1fr_auto_auto] items-center gap-3.5 border-b border-white/8 py-3">
                <span>{o.pair}</span>
                <span className="tabular text-[13px]">{o.amt}</span>
                <DotStatus tone={monitorTone[o.status]}>{o.status}</DotStatus>
              </li>))}
          </ul>
        </section>
        <section id="reports" aria-labelledby="reports-h" className="scroll-mt-6">
          <h2 id="reports-h" className={`${h2} mb-3.5 text-[30px]`}>Reports</h2>
          <ul className="border-t border-white/20 text-[13.5px] leading-[1.45]">
            {reports.length === 0 && <li className={empty}>No reports.</li>}
            {reports.map(r => (<li key={r.id} className={`border-b border-white/8 py-3 ${r.open ? '' : 'text-white/64'}`}>
                <DotStatus tone={r.open ? 'danger' : 'muted'} className="mb-1">{r.status} · {r.when}</DotStatus>
                <div>{r.t}</div>
              </li>))}
          </ul>
        </section>
        <Categories industries={industries}/>
      </div>
    </Page>);
}
function Categories({ industries }: {
    industries: AdminConsoleData['industries'];
}) {
    const [cats, setCats] = useState(() => industries.map(([name, , count]) => ({ name, count })));
    const [adding, setAdding] = useState(false);
    const [draft, setDraft] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<{
        msg: string;
        n: number;
    } | null>(null);
    const [added, setAdded] = useState('');
    const addBtn = useRef<HTMLButtonElement>(null);
    const wasAdding = useRef(adding);
    useEffect(() => {
        if (wasAdding.current && !adding)
            addBtn.current?.focus();
        wasAdding.current = adding;
    }, [adding]);
    const close = () => {
        setAdding(false);
        setDraft('');
        setError(null);
    };
    const fail = (msg: string) => {
        setError(e => ({ msg, n: (e?.n ?? 0) + 1 }));
        document.getElementById('new-cat')?.focus();
    };
    const add = async (e: FormEvent) => {
        e.preventDefault();
        const name = draft.trim();
        if (!name)
            return fail('Enter a category name.');
        if (cats.some(c => c.name.toLowerCase() === name.toLowerCase()))
            return fail(`${name} already exists.`);
        setSaving(true);
        setError(null);
        try {
            const category = await createAdminCategory(name);
            setCats(c => [...c, { name: category.name, count: 0 }]);
            setAdded(`${category.name} added.`);
            close();
        } catch (reason) {
            fail(reason instanceof Error ? reason.message : 'The category could not be created.');
        } finally {
            setSaving(false);
        }
    };
    return (<section id="categories" aria-labelledby="cats-h" className="scroll-mt-6">
      <h2 id="cats-h" className={`${h2} mb-3.5 text-[30px]`}>Categories</h2>
      <ul className="border-t border-white/20 text-[13.5px]">
        {cats.map(c => (<li key={c.name} className="flex justify-between border-b border-white/8 py-2.5"><span>{c.name}</span><span className="text-[13px] text-white/64">{c.count} startups</span></li>))}
      </ul>
      {adding ? (<form onSubmit={add} noValidate className="mt-3 flex flex-col gap-2 transition-[opacity,translate,scale] duration-200 ease-ui starting:translate-y-1 starting:opacity-0">
          <label htmlFor="new-cat" className="text-[13px] text-white/64">New category</label>
          <div className="flex gap-2">
            <Input id="new-cat" autoFocus value={draft} disabled={saving} invalid={!!error} onChange={e => { setDraft(e.target.value); setError(null); }} onKeyDown={e => { if (e.key === 'Escape')
            close(); }} className="h-10! text-sm"/>
            <button type="submit" disabled={saving} className="h-10 shrink-0 rounded-ui bg-white px-4 text-[13px] font-medium text-ink-900 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[.97]">{saving ? 'Saving…' : 'Add'}</button>
            <button type="button" disabled={saving} onClick={close} className="h-10 shrink-0 rounded-ui border border-white/20 px-3.5 text-[13px] transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-white/6 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[.97]">Cancel</button>
          </div>

          {error && <p key={error.n} id="new-cat-error" role="alert" className="text-[13px] text-danger">{error.msg}</p>}
        </form>) : (<button ref={addBtn} type="button" onClick={() => { setAdded(''); setAdding(true); }} className="mt-3 border-b border-white/20 text-[13px] transition-colors duration-200 ease-ui hover:text-link-hover">+ Add category</button>)}
      <p role="status" className="sr-only">{added}</p>
    </section>);
}
