import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { DatePicker } from '../components/DatePicker';
import { controlClass } from '../components/Field';
import { Logo } from '../components/ui';
import { createOffer, getOfferPageData, respondOffer, withdrawOffer } from '../api/offersLive';
import { conditions, contributions, structures, type OfferContext } from '../data/offer';
import { money, moneyFull } from '../lib/format';
import { useApiState } from '../lib/useApi';
import { useSession } from '../session';
import type { PartnershipType, Startup } from '../types';
type Stage = 'compose' | 'review' | 'sent' | 'counter';
const stages: Stage[] = ['compose', 'review', 'sent', 'counter'];
const stepText = ['Step 1 of 3 · Terms', 'Step 2 of 3 · Review', 'Step 3 of 3 · Sent', 'Counter-offer'];
const progress = [.33, .66, 1, 1];
const numberInput = `h-12 ${controlClass()} tabular [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none`;
const panel = 'rounded-ui border border-white/12 bg-ink-850';
const title = 'text-[22px] leading-[1.2] font-normal tracking-[-.015em]';
function Row({ label, sub, htmlFor, children }: {
    label: string;
    sub?: string;
    htmlFor?: string;
    children: ReactNode;
}) {
    const Tag = htmlFor ? 'label' : 'span';
    return (<div className="grid grid-cols-1 gap-x-8 gap-y-2.5 border-t border-white/8 py-7 min-[1200px]:grid-cols-[180px_minmax(0,1fr)]">
      <Tag htmlFor={htmlFor}>
        <span className="block text-sm font-medium">{label}</span>
        {sub && <span className="mt-0.5 block text-[13px] text-white/58">{sub}</span>}
      </Tag>
      {children}
    </div>);
}
function Unit({ label, unit, width, children }: {
    label: string;
    unit?: string;
    width: string;
    children: ReactNode;
}) {
    return (<label className="block" style={{ width }}>
      <span className="mb-1.5 block text-[13px] text-white/72">{label}</span>
      <span className="relative block">
        {children}
        {unit && <span aria-hidden className={`absolute top-1/2 right-3.5 -translate-y-1/2 text-white/50 ${unit === 'mo' ? 'text-sm' : ''}`}>{unit}</span>}
      </span>
    </label>);
}
function Summary({ rows }: {
    rows: [
        string,
        ReactNode
    ][];
}) {
    return (<dl className={`${panel} px-6 py-2`}>
      {rows.map(([k, v]) => (<div key={k} className="flex justify-between gap-4 border-t border-white/8 py-3.5 first:border-t-0">
          <dt className="text-[13px] text-white/58">{k}</dt>
          <dd className="text-right text-[15px] leading-[1.6]">{v}</dd>
        </div>))}
    </dl>);
}
export default function Offer() {
    const { id = '' } = useParams();
    const [params] = useSearchParams();
    const offerId = params.get('offerId') ?? undefined;
    const { data, error, loading } = useApiState(() => getOfferPageData(id, offerId), [id, offerId]);
    if (error) {
        return (<main className="px-[4vw] py-18">
        <h1 className="text-[40px] font-light tracking-[-.035em]">Startup not found</h1>
        <p role="alert" className="mt-3 text-white/64">{error.message} <Link to="/startups" className="underline underline-offset-3">Back to browse</Link></p>
      </main>);
    }
    if (loading || !data) return null;
    return <OfferFlow key={`${id}:${offerId ?? ''}`} startup={data.startup} ctx={data.context}/>;
}
function OfferFlow({ startup, ctx }: {
    startup: Startup;
    ctx: OfferContext;
}) {
    const { user } = useSession();
    const navigate = useNavigate();
    const [counter] = useState(ctx.counter);
    const [params] = useSearchParams();
    const initial = params.get('stage') as Stage;
    const [stage, setStage] = useState<Stage>(stages.includes(initial)
        ? initial === 'counter' && !ctx.counter ? 'compose' : initial
        : 'compose');
    const [amount, setAmount] = useState(0);
    const [type, setType] = useState<PartnershipType>('Equity');
    const [pctIn, setPct] = useState('');
    const [dur, setDur] = useState('');
    const [exp, setExp] = useState('');
    const [cond, setCond] = useState(() => conditions.map(() => false));
    const [vals, setVals] = useState<string[]>([]);
    const [msg, setMsg] = useState('');
    const [withdraw, setWithdraw] = useState<'idle' | 'confirm' | 'done'>('idle');
    const [activeOfferId, setActiveOfferId] = useState(ctx.offerId);
    const [activeDealId, setActiveDealId] = useState(ctx.dealId);
    const [saving, setSaving] = useState(false);
    const [actionError, setActionError] = useState('');
    const go = (s: Stage) => () => {
        setStage(s);
        setWithdraw(w => (w === 'done' ? w : 'idle'));
        window.scrollTo(0, 0);
    };
    const shown = useRef(stage);
    useEffect(() => {
        if (shown.current === stage)
            return;
        shown.current = stage;
        document.querySelector<HTMLElement>('main h1')?.focus();
    }, [stage]);
    const keepBtn = useRef<HTMLButtonElement>(null);
    const withdrawBtn = useRef<HTMLButtonElement>(null);
    const withdrawnStatus = useRef<HTMLParagraphElement>(null);
    const shownWithdraw = useRef(withdraw);
    useEffect(() => {
        const prev = shownWithdraw.current;
        if (prev === withdraw)
            return;
        shownWithdraw.current = withdraw;
        if (withdraw === 'confirm')
            keepBtn.current?.focus();
        else if (withdraw === 'done')
            withdrawnStatus.current?.focus();
        else if (prev === 'confirm')
            withdrawBtn.current?.focus();
    }, [withdraw]);
    const back = `/startups/${startup.id}`;
    const idx = stages.indexOf(stage);
    const pct = Math.max(0, Number(pctIn) || 0);
    const eq = type === 'Equity' || type === 'Buyout';
    const valid = pct > 0 && pct <= 100;
    const post = valid ? amount / (pct / 100) : 0;
    const inRange = !amount || (amount >= ctx.ticketMin && amount <= ctx.ticketMax);
    const d = new Date(exp + 'T00:00:00');
    const expF = isNaN(d.getTime()) ? '—' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
    const [k2, v2, k3, v3] = type === 'Equity' ? ['Post-money valuation', valid ? money(post) : '—', 'Pre-money valuation', valid ? money(post - amount) : '—']
        : type === 'Buyout' ? ['Implied value', valid ? money(post) : '—', 'Stake acquired', pct + '%']
            : type === 'Revenue share' ? ['Duration', (dur ? dur + ' months' : '—'), 'Return cap', ctx.returnCap]
                : ['Duration', (dur ? dur + ' months' : '—'), 'Profit share', pct + '%'];
    const impliedNote = type === 'Equity' && valid ? `Implies ${money(post)} post-money. ${startup.name}'s last round was priced at ${ctx.lastRound}.`
        : type === 'Revenue share' ? 'Repayment stops once the cap is reached.'
            : type === 'Buyout' && valid ? `Implies a ${money(post)} company value.`
                : 'Profit share is paid quarterly for the term.';
    const pctLabel = type === 'Equity' ? 'Equity' : type === 'Buyout' ? 'Stake acquired' : type === 'Revenue share' ? 'Share of monthly revenue' : 'Profit share';
    const pctShort = type === 'Equity' ? 'Equity' : type === 'Buyout' ? 'Stake' : 'Share';
    const condOn = conditions.filter((_, i) => cond[i]);
    const amountF = moneyFull(amount);
    const pctF = pct.toFixed(1) + '%';
    const condList = condOn.map(c => <div key={c}>{c}</div>);
    const send = async () => {
        setSaving(true);
        setActionError('');
        try {
            const partnership = ({
                Equity: 'Equity',
                'Revenue share': 'RevenueShare',
                Buyout: 'Buyout',
                'Temporary partnership': 'TemporaryPartnership',
            } as const)[type];
            const valueAdded = vals.reduce((mask, value) => {
                const index = contributions.indexOf(value);
                return index < 0 ? mask : mask | (1 << index);
            }, 0);
            const request = {
                amount,
                partnershipType: partnership,
                percentage: pct || null,
                durationMonths: dur ? Number(dur) : null,
                conditions: condOn,
                valueAdded,
                message: msg,
                expiresOn: exp || null,
            };
            const result = activeOfferId
                ? await respondOffer(activeOfferId, { ...request, status: 1 })
                : await createOffer({ startupId: startup.id, ...request });
            setActiveOfferId(result.id);
            setActiveDealId(result.dealId ?? '');
            setStage('sent');
            window.scrollTo(0, 0);
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to send the offer.');
        } finally {
            setSaving(false);
        }
    };
    const acceptCounter = async () => {
        if (!activeOfferId) return;
        setSaving(true);
        setActionError('');
        try {
            const result = await respondOffer(activeOfferId, { status: 3 });
            if (!result.dealId)
                throw new Error('The server accepted the offer but did not return a deal room.');
            setActiveDealId(result.dealId);
            navigate(`/deals/${result.dealId}`);
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to accept the counter-offer.');
        } finally {
            setSaving(false);
        }
    };
    const withdrawActiveOffer = async () => {
        if (!activeOfferId) return;
        setSaving(true);
        setActionError('');
        try {
            await withdrawOffer(activeOfferId);
            setWithdraw('done');
        } catch (error) {
            setActionError(error instanceof Error ? error.message : 'Unable to withdraw the offer.');
        } finally {
            setSaving(false);
        }
    };
    return (<>
      <header className="sticky top-0 z-20 border-b border-white/8 bg-ink-900">
        <div className="flex h-15 items-center justify-between gap-6 px-[4vw]">
          <div className="flex min-w-0 items-center gap-5">
            <Logo className="shrink-0"/>
            <span aria-hidden className="h-4.5 w-px shrink-0 bg-white/14"/>
            <span className="text-sm whitespace-nowrap text-white/80 max-[640px]:truncate">
              New offer <span className="text-white/58">— {stepText[idx]}</span>
            </span>
          </div>
          <Link to={back} className="shrink-0 text-sm text-white/80 hover:text-link-hover">Cancel</Link>
        </div>
        <div aria-hidden className="h-0.5 bg-white/6">
          <div className="h-0.5 origin-left bg-blue-300 transition-transform duration-300 ease-ui" style={{ transform: `scaleX(${progress[idx]})` }}/>
        </div>
      </header>

      <main className="px-[4vw] pb-30">
        {stage === 'compose' && (<section className="mx-auto grid max-w-[1240px] items-start gap-x-16 gap-y-12 pt-10 transition-[opacity,translate,scale] duration-240 ease-ui starting:translate-y-2 starting:opacity-0 min-[900px]:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0">
              <div className="flex items-center gap-3.5 pb-7">
                <span aria-hidden className="grid size-11 shrink-0 place-items-center rounded-badge border border-white/14 bg-ink-800 text-[15px]">{startup.name[0]}</span>
                <div className="min-w-0">
                  <h1 tabIndex={-1} className={title}>Offer to {startup.name}</h1>
                  <p className="mt-0.5 text-[13px] text-white/58">
                    {startup.industry} · {startup.stage} · {startup.city} — asking {startup.ask === null ? '—' : money(startup.ask)} for up to {ctx.maxEquity}%
                  </p>
                </div>
              </div>

              <Row label="Amount" sub="In US dollars" htmlFor="amt">
                <div>
                  <span className="relative block max-w-80">
                    <span aria-hidden className="absolute top-1/2 left-3.5 -translate-y-1/2 text-white/50">$</span>
                    <input id="amt" type="text" inputMode="numeric" value={amount ? amount.toLocaleString('en-US') : ''} onChange={e => setAmount(Number(e.target.value.replace(/[^0-9]/g, '')))} aria-invalid={!inRange || undefined} aria-describedby="amt-note" className={`h-12 pl-7! tabular ${controlClass(!inRange)}`}/>
                  </span>
                  <span id="amt-note" className={`mt-2 block text-[13px] ${inRange ? 'text-white/58' : 'text-danger'}`}>
                    {inRange
                ? `${startup.name} accepts tickets from ${money(ctx.ticketMin)} to ${money(ctx.ticketMax)}.`
                : `Outside the ${money(ctx.ticketMin)} – ${money(ctx.ticketMax)} ${startup.name} asked for. You can still send it.`}
                  </span>
                </div>
              </Row>

              <Row label="Structure">
                <div role="radiogroup" aria-label="Structure" className="flex flex-col overflow-hidden rounded-ui border border-white/12">
                  {structures.map(t => (<label key={t.label} className="flex cursor-pointer items-start gap-3 border-t border-white/8 px-4 py-3.5 transition-colors duration-200 ease-ui first:border-t-0 hover:bg-white/4 has-checked:bg-white/5">
                      <input type="radio" name="structure" checked={type === t.label} onChange={() => setType(t.label)} className="peer sr-only"/>
                      <span aria-hidden className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-white/32 peer-checked:border-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-blue-300 peer-checked:[&>span]:opacity-100">
                        <span className="size-2 rounded-full bg-white opacity-0"/>
                      </span>
                      <span>
                        <span className="block text-[15px]">{t.label}</span>
                        <span className="mt-0.5 block text-[13px] text-white/58">{t.hint}</span>
                      </span>
                    </label>))}
                </div>
              </Row>

              <Row label="Terms">
                <div className="flex flex-wrap gap-x-5 gap-y-4">
                  <Unit label={pctLabel} unit="%" width="160px">
                    <input type="number" value={pctIn} onChange={e => setPct(e.target.value)} step="0.5" min="0" max="100" className={`${numberInput} pr-8.5`}/>
                  </Unit>
                  <Unit label={eq ? 'Lock-up period' : 'Duration'} unit="mo" width="160px">
                    <input type="number" value={dur} onChange={e => setDur(e.target.value)} min="0" className={`${numberInput} pr-10`}/>
                  </Unit>

                  <div className="w-45">
                    <span id="exp-label" className="mb-1.5 block text-[13px] text-white/72">Offer valid until</span>
                    <DatePicker id="exp" labelledBy="exp-label" value={exp} onChange={setExp}/>
                  </div>
                  <p className="basis-full text-[13px] text-white/58" aria-live="polite">{impliedNote}</p>
                </div>
              </Row>

              <Row label="Conditions" sub="Optional">
                <div className="flex flex-col gap-0.5">
                  {conditions.map((c, i) => (<Checkbox key={c} checked={cond[i]} onChange={() => setCond(cond.map((v, j) => (j === i ? !v : v)))} className="min-h-10 items-center! text-[15px]! text-white! [&>span]:mt-0!">
                      {c}
                    </Checkbox>))}
                </div>
              </Row>

              <Row label="What you bring" sub="Shown to the founder with your offer">
                <div className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-x-5 gap-y-0.5">
                  {contributions.map(v => (<Checkbox key={v} checked={vals.includes(v)} onChange={() => setVals(vals.includes(v) ? vals.filter(x => x !== v) : [...vals, v])} className="min-h-10 items-center! text-[15px]! text-white! [&>span]:mt-0!">
                      {v}
                    </Checkbox>))}
                </div>
              </Row>

              <Row label={`Note to ${ctx.founder}`} sub={`Founder, ${startup.name}`} htmlFor="msg">
                <textarea id="msg" rows={4} value={msg} onChange={e => setMsg(e.target.value)} className={`block resize-y py-3 text-[15px]! leading-[1.55] ${controlClass()}`}/>
              </Row>

              <div className="flex items-center justify-end gap-4 border-t border-white/8 py-6">
                <Link to={back} className="shrink-0 text-sm text-white/80 hover:text-link-hover">Cancel</Link>
                <Button size="md" onClick={go('review')} className="px-5.5 font-normal">Continue to review</Button>
              </div>
            </div>

            <aside aria-label="Draft term sheet" className={`${panel} min-[900px]:sticky min-[900px]:top-22`}>
              <div className="flex items-baseline justify-between gap-3 border-b border-white/8 px-5 py-4">
                <span className="text-sm font-medium">Term sheet</span>
                <span className="text-xs text-white/58">Draft · not sent</span>
              </div>
              <dl className="px-5 pt-1.5 pb-3.5 text-sm" aria-live="polite">
                {([
                ['From', ctx.from || user?.org || user?.name || ''],
                ['To', startup.name],
                ['Amount', amountF, true],
                ['Structure', type],
                [pctShort, pctF],
                [k2, v2],
                [k3, v3],
                ['Valid until', expF],
            ] as [
                string,
                string,
                boolean?
            ][]).map(([k, v, dash]) => (<div key={k} className={`flex justify-between gap-4 py-2.25 ${dash ? 'mt-1.5 border-t border-dashed border-white/12' : ''}`}>
                    <dt className="text-white/58">{k}</dt>
                    <dd className="text-right tabular">{v}</dd>
                  </div>))}
                <div className="mt-1.5 border-t border-dashed border-white/12 py-2.25">
                  <dt className="mb-1.5 text-white/58">Conditions</dt>
                  <dd className="leading-[1.7]">{condOn.length ? condList : '—'}</dd>
                </div>
              </dl>
              <p className="border-t border-white/8 px-5 py-3 text-xs leading-normal text-white/58">Non-binding until both parties sign outside VenNext.</p>
            </aside>
          </section>)}

        {stage === 'review' && (<section className="mx-auto flex max-w-190 flex-col gap-7 pt-14 transition-[opacity,translate,scale] duration-240 ease-ui starting:translate-y-2 starting:opacity-0">
            <div>
              <h1 tabIndex={-1} className={`${title} mb-2`}>Review your offer</h1>
              <p className="text-[15px] text-white/64">
                You're offering <span className="text-white">{amountF}</span> for <span className="text-white">{pctF}</span> of {startup.name}.
              </p>
            </div>
            <Summary rows={[
                ['Type', type],
                [k2, v2],
                [k3, v3],
                ['Expires', expF],
                ['Conditions', condOn.length ? condList : '—'],
                ['You bring', contributions.filter(v => vals.includes(v)).join(', ') || '—'],
            ]}/>
            <div>
              <div className="mb-2 text-[13px] text-white/58">Your message</div>
              <p className="text-[15px] leading-[1.6] text-white/80">{msg}</p>
            </div>
            <p className="text-[13px] leading-[1.6] text-white/58">This is a non-binding proposal. No money moves through VenNext.</p>
            <div className="flex flex-wrap gap-3">
              <Button onClick={() => void send()} loading={saving} loadingLabel="Sending…" className="font-normal">Send offer to {startup.name}</Button>
              <Button variant="secondary" onClick={go('compose')} className="px-5.5 font-normal">Edit terms</Button>
            </div>
            {actionError && <p role="alert" className="text-sm text-danger">{actionError}</p>}
          </section>)}


        {stage === 'sent' && (<section className="mx-auto flex max-w-190 flex-col gap-6 pt-14 *:animate-hero-rise [&>:nth-child(2)]:[--d:60ms] [&>:nth-child(3)]:[--d:120ms]">
            <div>
              <h1 tabIndex={-1} className={`${title} mb-2.5`}>Offer sent to {startup.name}</h1>
              <p className="max-w-130 text-[15px] leading-[1.6] text-white/80">
                {ctx.founderFull} has been notified. You'll hear back here and by email. The offer expires on {expF}.
              </p>
            </div>
            <Summary rows={[
                ['Offer', <span key="id" className="font-mono text-xs">{activeOfferId}</span>],
                ['Amount', `${amountF} · ${pctF}`],
                ['Status', <span key="status" className="inline-flex items-center gap-2"><span aria-hidden className="size-1.5 rounded-full border border-white/64"/>Waiting for {startup.name}</span>],
            ]}/>
            <div className="flex flex-wrap gap-3">
              {activeDealId && <Button to={`/deals/${activeDealId}`} className="font-normal">Open Deal Room</Button>}
              <Button to="/investor#offers" className="font-normal">Track in My offers</Button>
              {counter && <Button variant="secondary" onClick={go('counter')} className="px-5.5 font-normal">Preview {startup.name}'s response</Button>}
            </div>
          </section>)}

        {stage === 'counter' && counter && (<section className="grid items-start gap-x-[5vw] gap-y-10 pt-12 transition-[opacity,translate,scale] duration-240 ease-ui starting:translate-y-2 starting:opacity-0 min-[900px]:grid-cols-[minmax(0,1fr)_340px]">
            <div className="flex min-w-0 flex-col gap-7">
              <div>
                <div className="text-[13px] text-white/58">Received <span className="font-mono text-xs">{counter.received}</span></div>
                <h1 tabIndex={-1} className={`${title} mt-2`}>{startup.name} sent a counter-offer</h1>
              </div>
              <table className={`${panel} w-full table-fixed border-separate border-spacing-0 px-6`}>
                <colgroup>
                  <col className="w-[37.5%]"/>
                  <col />
                  <col />
                </colgroup>
                <thead>
                  <tr className="text-left text-[13px] text-white/58">
                    {['Term', 'Your offer', 'Their counter'].map(h => (<th key={h} scope="col" className="border-b border-white/8 py-3.5 pr-4 font-normal last:pr-0">{h}</th>))}
                  </tr>
                </thead>
                <tbody className="text-[15px]">
                  {counter.rows.map(r => (<tr key={r.term} className="align-baseline [&>*]:border-b [&>*]:border-white/6 [&>*]:py-3.5 [&>*]:pr-4 [&>*:last-child]:pr-0">
                      <th scope="row" className="text-left font-normal text-white/80">{r.term}</th>
                      <td className={r.same ? '' : 'text-white/58 line-through'}>{r.ours}</td>
                      <td className={r.same ? '' : 'text-blue-300'}>
                        {r.theirs}
                        <span className="mt-0.5 block text-xs text-white/58">{r.change}</span>
                      </td>
                    </tr>))}
                </tbody>
              </table>
              <figure className="border-l-2 border-white/16 pl-4">
                <blockquote className="text-[15px] leading-[1.6] text-white/80">{counter.quote}</blockquote>
                <figcaption className="mt-2 text-[13px] text-white/58">{ctx.founderFull}, {startup.name}</figcaption>
              </figure>
            </div>
            <aside className={`${panel} flex flex-col gap-2.5 p-6 min-[900px]:sticky min-[900px]:top-24`}>
              <h2 className="text-[15px] font-normal">Your response</h2>
              {withdraw === 'done' ? (<div role="status" className="flex flex-col gap-2 text-[13px] text-white/80">
                  <p ref={withdrawnStatus} tabIndex={-1} className="inline-flex items-center gap-2 text-danger">
                    <span aria-hidden className="size-1.5 rounded-full bg-danger"/>Offer withdrawn
                  </p>
                  {startup.name} has been notified. You can send a new offer at any time.
                  <Link to={back} className="mt-2 text-sm text-white underline underline-offset-3 hover:text-link-hover">Back to {startup.name}</Link>
                </div>) : (<>
                  <p className="mb-2 text-[13px] text-white/58">Respond by {counter.respondBy}.</p>
                  <Button onClick={() => void acceptCounter()} loading={saving} loadingLabel="Accepting…" className="font-normal">Accept counter-offer</Button>
                  <Button variant="secondary" onClick={go('compose')} className="font-normal">Send a new counter</Button>
                  {activeDealId && <Link to={`/deals/${activeDealId}`} className="flex h-11 items-center justify-center text-sm text-white/80 hover:text-link-hover">Discuss in Deal Room</Link>}
                  {actionError && <p role="alert" className="text-sm text-danger">{actionError}</p>}

                  {withdraw === 'confirm' ? (<div role="group" aria-labelledby="withdraw-q" className="mt-1 flex flex-col gap-2 border-t border-white/8 pt-3 text-[13px] text-white/80 transition-[opacity,translate,scale] duration-200 ease-ui starting:translate-y-1 starting:opacity-0">
                      <p id="withdraw-q">Withdraw {ctx.offerId}? {startup.name} will be notified and the counter-offer closes.</p>
                      <div className="flex gap-2">
                        <button type="button" disabled={saving} onClick={() => void withdrawActiveOffer()} className="h-9 flex-1 rounded-ui border border-danger/60 text-danger transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-danger/10 active:scale-[.97]">Withdraw</button>
                        <button ref={keepBtn} type="button" onClick={() => setWithdraw('idle')} className="h-9 flex-1 rounded-ui border border-white/20 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-white/6 active:scale-[.97]">Keep offer</button>
                      </div>
                    </div>) : (<button ref={withdrawBtn} type="button" onClick={() => setWithdraw('confirm')} className="mt-1 h-10 border-t border-white/8 text-sm text-danger">Withdraw offer</button>)}
                </>)}
            </aside>
          </section>)}
      </main>
    </>);
}
