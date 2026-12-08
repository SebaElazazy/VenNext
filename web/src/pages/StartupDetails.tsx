import { useEffect, useState, type ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { Check, ChevronRight, Star } from 'lucide-react';
import { buttonClass } from '../components/Button';
import { VerificationStatus } from '../components/Status';
import { Avatar, Tag } from '../components/ui';
import { getStartupProfile } from '../api/startupProfiles';
import { getStartup } from '../api/startups';
import { addFavorite, getFavoriteState, removeFavorite } from '../api/favorites';
import { moneyFull } from '../lib/format';
import { useApiState } from '../lib/useApi';
import { useSession } from '../session';
const sections = [
    { id: 'overview', nav: 'Overview', title: 'Overview' },
    { id: 'business-model', nav: 'Business model', title: 'Business model' },
    { id: 'financials', nav: 'Financials', title: 'Traction & financials' },
    { id: 'team', nav: 'Team', title: 'Team' },
    { id: 'terms', nav: 'Terms', title: 'Investment requirements & terms' },
    { id: 'documents', nav: 'Documents', title: 'Documents' },
    { id: 'verification', nav: 'Verification', title: 'Verification' },
];
const canvasSpan = { row: 'row-span-2', col2: 'col-span-2', col3: 'col-span-3' };
function H2({ i, children }: {
    i: number;
    children: ReactNode;
}) {
    return (<h2 className="m-0 flex items-baseline gap-3.5 text-[26px] font-light tracking-[-.02em]">
      <span className="font-mono text-xs text-white/58">{String(i + 1).padStart(2, '0')}</span>
      {children}
    </h2>);
}
function Section({ i, aside, children }: {
    i: number;
    aside?: ReactNode;
    children: ReactNode;
}) {
    const s = sections[i];
    return (<article id={s.id} className={`scroll-mt-20 ${i === 0 ? 'pb-18' : 'border-t border-white/12 pt-18'} ${i > 0 && i < 6 ? 'pb-18' : ''}`}>
      <div className={`flex items-baseline justify-between max-[640px]:flex-wrap max-[640px]:gap-x-4 max-[640px]:gap-y-2 ${aside ? 'mb-7' : 'mb-6'}`}>
        <H2 i={i}>{s.title}</H2>
        {aside}
      </div>
      {children}
    </article>);
}
function Rows({ rows, line = 'border-white/10' }: {
    rows: [
        string,
        ReactNode
    ][];
    line?: string;
}) {
    return (<dl className="text-sm">
      {rows.map(([k, v], i) => (<div key={k} className={`flex justify-between gap-4 py-2.75 ${i < rows.length - 1 ? `border-b ${line}` : ''}`}>
          <dt className="text-white/58">{k}</dt>
          <dd className="m-0 text-right">{v}</dd>
        </div>))}
    </dl>);
}
function Cells({ cols, items, pad = 'pt-5', gap = 'px-5' }: {
    cols: string;
    items: ReactNode[];
    pad?: string;
    gap?: string;
}) {
    return (<div className={`grid ${cols} border-t border-white/16`}>
      {items.map((c, i) => (<div key={i} className={`${pad} ${gap} first:pl-0 last:pr-0 [&:not(:first-child)]:border-l [&:not(:first-child)]:border-white/10 max-[900px]:odd:border-l-0! max-[900px]:odd:pl-0! max-[900px]:even:pr-0!`}>{c}</div>))}
    </div>);
}
export default function StartupDetails() {
    const { id = '' } = useParams();
    const { data, error, loading } = useApiState(() => Promise.all([getStartup(id), getStartupProfile(id)]), [id]);
    const { user } = useSession();
    const [sec, setSec] = useState(0);
    const [favoriteState, setFavoriteState] = useState<{ id: string; saved: boolean; loaded: boolean } | null>(null);
    const [favoriteSaving, setFavoriteSaving] = useState(false);
    const [favoriteErrorState, setFavoriteErrorState] = useState<{ id: string; message: string } | null>(null);
    const favoriteLoaded = user?.role !== 'investor' || (favoriteState?.id === id && favoriteState.loaded);
    const saved = favoriteState?.id === id && favoriteState.saved;
    const favoriteError = favoriteErrorState?.id === id ? favoriteErrorState.message : '';
    useEffect(() => {
        let live = true;
        if (user?.role !== 'investor')
            return () => { live = false; };
        void getFavoriteState(id)
            .then(isFavorite => { if (live) setFavoriteState({ id, saved: isFavorite, loaded: true }); })
            .catch(error => {
                if (live) {
                    setFavoriteState({ id, saved: false, loaded: false });
                    setFavoriteErrorState({
                        id,
                        message: error instanceof Error ? error.message : 'Unable to load favorite status.',
                    });
                }
            });
        return () => { live = false; };
    }, [id, user?.role]);
    const toggleFavorite = async () => {
        if (favoriteSaving || !favoriteLoaded)
            return;
        setFavoriteSaving(true);
        setFavoriteErrorState(null);
        try {
            if (saved)
                await removeFavorite(id);
            else
                await addFavorite(id);
            setFavoriteState({ id, saved: !saved, loaded: true });
        } catch (error) {
            setFavoriteErrorState({
                id,
                message: error instanceof Error ? error.message : 'Unable to update the favorite.',
            });
        } finally {
            setFavoriteSaving(false);
        }
    };
    useEffect(() => {
        const onScroll = () => {
            let a = 0;
            sections.forEach((s, i) => {
                const el = document.getElementById(s.id);
                if (el && el.getBoundingClientRect().top < innerHeight * 0.35)
                    a = i;
            });
            setSec(a);
        };
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [data]);
    if (error)
        return <main className="px-[4vw] py-18"><p role="alert" className="text-sm text-danger">Unable to load this startup profile: {error.message}</p></main>;
    if (loading || !data)
        return null;
    const [base, p] = data;
    if (!base || !p) {
        return (<main className="px-[4vw] py-18">
        <h1 className="text-[40px] font-light tracking-[-.035em]">Startup not found</h1>
        <p className="mt-3 text-white/64">We couldn't find that profile. <Link to="/startups" className="underline underline-offset-3">Back to browse</Link></p>
      </main>);
    }
    const bars = p.revenue.actual;
    const facts: [
        string,
        ReactNode
    ][] = [
        ['Industry', base.industry],
        ['Stage', base.stage],
        ['Location', p.location],
        ['Founded', p.founded],
        p.web ? ['Team · web', `${base.team} · ${p.web} ↗`] : ['Team', base.team],
    ];
    return (<main>
      <section className="flex flex-col justify-between gap-12 border-b border-white/12 px-[4vw] pt-10 pb-12">
        <nav aria-label="Breadcrumb" className="flex gap-2 text-[13px] text-white/58">
          <Link to="/startups" className="text-white/72 hover:text-link-hover">Browse</Link>
          <span aria-hidden>/</span>
          <Link to={`/startups?ind=${base.industry}`} className="hover:text-link-hover">{base.industry}</Link>
          <span aria-hidden>/</span>
          <span aria-current="page" className="text-white">{base.name}</span>
        </nav>
        <div>
          <div className="mb-7 flex flex-wrap items-center gap-4.5">
            <span aria-hidden className="grid size-14 place-items-center rounded-ui bg-white text-[32px] font-light tracking-[-.03em] text-ink-900">{p.logo}</span>
            {base.verification === 'verified' ? (<Tag className="h-7.5! border-blue-300/50! px-3">
                <Check aria-hidden strokeWidth={2.5} className="size-3.25 text-blue-300"/>
                Verified startup
              </Tag>) : (<VerificationStatus value={base.verification}/>)}
            <span className="flex items-center gap-2 text-[13px] text-white/80">
              <span aria-hidden className={`size-1.5 rounded-full ${base.verification === 'verified' ? 'bg-blue-300' : 'bg-white/35'}`}/>
              {base.verification === 'verified' ? 'Profile published' : 'Profile not published'}
            </span>
          </div>
          <h1 className="text-[clamp(56px,6vw,96px)] leading-[.9] font-light tracking-[-.04em]">{base.name}</h1>
          <p className="mt-5 max-w-[30ch] text-[22px] leading-[1.35] font-light tracking-[-.03em] text-white/80">{p.tagline}</p>
        </div>
        <dl className="grid grid-cols-[repeat(auto-fit,minmax(110px,1fr))] gap-y-3 border-t border-white/16 max-[640px]:grid-cols-2">
          {facts.map(([k, v], i) => (<div key={k} className={`px-7 pt-3.5 first:pl-0 last:pr-0 max-[640px]:odd:border-l-0 max-[640px]:odd:pl-0 max-[640px]:even:pr-0 ${i ? 'border-l border-white/10' : ''}`}>
              <dt className="text-[13px] text-white/58">{k}</dt>
              <dd className="m-0 mt-1 text-sm">{v}</dd>
            </div>))}
        </dl>
      </section>

      <section className="grid grid-cols-[200px_minmax(0,1fr)_380px] items-start max-[1200px]:grid-cols-[minmax(0,1fr)_340px] max-[900px]:grid-cols-1">
        <nav aria-label="On this page" className="sticky top-[72px] flex flex-col gap-0.5 pt-12 pl-[4vw] text-sm max-[1200px]:hidden">
          <span className="pb-2.5 pl-3 text-xs text-white/58">On this page</span>
          {sections.map((s, i) => (<a key={s.id} href={`#${s.id}`} aria-current={i === sec ? 'location' : undefined} className={`border-l px-3 py-1.75 transition-colors duration-200 ease-ui hover:text-white ${i === sec ? 'border-white text-white' : 'border-white/10 text-white/58'}`}>
              {s.nav}
            </a>))}
        </nav>

        <div className="min-w-0 pt-12 pr-[4vw] pb-30 pl-[3vw] max-[1200px]:pl-[4vw]">
          <Section i={0}>
            <p className="mb-12 max-w-[62ch] text-[17px] leading-[1.65] text-pretty text-white/80">{p.overview}</p>
            <Cells cols="grid-cols-3 max-[1200px]:grid-cols-1 max-[900px]:grid-cols-2 max-[640px]:grid-cols-1" pad="pt-6" gap="px-6 max-[640px]:border-l-0! max-[640px]:px-0!" items={p.pillars.map(x => (<>
                  <h3 className="mb-2.5 text-2xl font-light tracking-[-.03em]">{x.title}</h3>
                  <p className="text-sm leading-[1.6] text-white/64">{x.body}</p>
                </>))}/>
          </Section>

          <Section i={1} aside={<span className="text-[13px] text-white/58">Business model canvas</span>}>
            <h3 className="mb-9 max-w-[24ch] text-[40px] leading-[1.1] font-light tracking-[-.015em]">{p.modelHeadline}</h3>
            <div className="grid grid-cols-5 gap-px border border-white/12 bg-white/12 text-[13px] leading-normal max-[900px]:grid-cols-2">
              {p.canvas.map(c => (<div key={c.label} className={`p-4 ${c.span ? canvasSpan[c.span] : ''} ${c.highlight ? 'bg-ink-800' : 'bg-ink-900'} max-[900px]:col-span-1`}>
                  <div className={`mb-2.5 text-[13px] ${c.highlight ? 'text-white/80' : 'text-white/58'}`}>{c.label}</div>
                  {c.highlight ? <span className="text-[19px] leading-[1.3] font-light tracking-[-.03em]">{c.body}</span> : c.body}
                </div>))}
            </div>
            <div className="mt-7 flex flex-wrap gap-7 text-[13px]">
              <a href="#documents" className="border-b border-white/40 pb-0.75 hover:text-link-hover">Read the business plan</a>
              <span className="text-white/58">{p.planSections}</span>
            </div>
          </Section>

          <Section i={2}>
            <div className="mb-12">
              <Cells cols="grid-cols-4 max-[900px]:grid-cols-2" items={p.metrics.map(m => (<>
                    <div className="tabular text-5xl leading-none font-light tracking-[-.02em]">{m.value}</div>
                    <div className="mt-2 text-[13px] text-white/58">{m.label}</div>
                  </>))}/>
            </div>
            <div className="grid grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] items-end gap-10 max-[1200px]:grid-cols-1">
              <figure className="m-0">
                <figcaption className="mb-3.5 flex justify-between gap-4 text-[13px] text-white/58">
                  <span>Monthly revenue, USD</span>
                  <span>Reported monthly amount</span>
                </figcaption>
                {!bars.length && <p className="border-t border-white/12 py-4 text-[13px] text-white/64">Monthly revenue data is not available.</p>}
                {!!bars.length && <div role="img" aria-label={`Reported monthly revenue in USD: ${bars.join(', ')}.`} className="flex h-45 items-end gap-1.5 border-b border-white/30">
                  {bars.map((v, i) => {
            const latest = i === p.revenue.actual.length - 1;
            return <div key={i} style={{ height: `${(v / p.revenue.max) * 100}%` }} className={`flex-1 ${latest ? 'bg-blue-300' : 'bg-white'}`}/>;
        })}
                </div>}
                <div className="mt-2 flex justify-between font-mono text-[11px] text-white/58">
                  {p.revenue.labels.map(l => <span key={l}>{l}</span>)}
                </div>
              </figure>
              <Rows rows={p.finance}/>
            </div>
          </Section>

          <Section i={3}>
            {!p.team.length && <p className="border-t border-white/12 py-4 text-[13px] text-white/64">No team members have been added to this profile.</p>}
            <div className="grid grid-cols-4 gap-6 max-[900px]:grid-cols-2">
              {p.team.map(m => (<div key={m.name}>
                  <div aria-hidden className="flex aspect-[4/5] items-end rounded-ui border border-white/10 bg-ink-800 p-2.5 text-xs text-white/50">Photo · {m.initials}</div>
                  <div className="mt-3.5 text-[22px] font-light tracking-[-.03em]">{m.name}</div>
                  <div className="mt-1 mb-2 text-[13px] text-white/80">{m.role}</div>
                  <div className="text-[13px] leading-normal text-white/58">{m.bio}</div>
                </div>))}
            </div>
          </Section>

          <Section i={4}>
            <div className="grid grid-cols-2 gap-12 max-[1200px]:grid-cols-1">
              <div>
                <div className="mb-4 text-[13px] text-white/58">Use of funds</div>
                {!p.funds.length && <p className="text-[13px] text-white/64">A use-of-funds breakdown is not available.</p>}
                <div aria-hidden className="mb-4.5 flex h-2.5 gap-0.5">
                  {p.funds.map(f => <div key={f.label} style={{ flex: f.pct }} className={f.color}/>)}
                </div>
                <ul className="grid gap-2.5 text-sm">
                  {p.funds.map(f => (<li key={f.label} className="flex justify-between">
                      <span className="flex items-center gap-2"><span aria-hidden className={`size-1.5 rounded-full ${f.color}`}/>{f.label}</span>
                      <span className="tabular">{f.pct}%</span>
                    </li>))}
                </ul>
              </div>
              <Rows rows={p.terms}/>
            </div>
          </Section>

          <Section i={5}>
            <ul className="border-t border-white/16">
              {!p.docs.length && <li className="py-4 text-sm text-white/64">No documents have been added to this profile.</li>}
              {p.docs.map(d => (<li key={d.name} className="grid grid-cols-[52px_minmax(0,1fr)_120px_160px] items-center gap-4.5 border-b border-white/10 py-4 text-sm max-[900px]:grid-cols-[52px_minmax(0,1fr)_auto]">
                  <span className="rounded-badge border border-white/20 py-1 text-center font-mono text-[11px] tracking-[.1em] text-white/58">{d.ext}</span>
                  <span>{d.name}</span>
                  <span className="font-mono text-[11px] text-white/58 max-[900px]:hidden">{d.size}</span>
                  {d.access === 'Download' ? (<span className="text-right text-[13px] text-white/58">Download unavailable<span className="sr-only"> {d.name}</span></span>) : (<span className="text-right text-[13px] text-white/58">{d.access}</span>)}
                </li>))}
            </ul>
          </Section>

          <Section i={6}>
            {base.verification !== 'verified' ? (<p className="flex items-center gap-3 text-[15px] text-white/80">
                <VerificationStatus value={base.verification}/>
                {base.name} is still in VenNext's review. Checks are shown once they pass.
              </p>) : (<>
            {!p.verification.length && <p className="text-[15px] text-white/80">Verification check details are not available.</p>}
            <Cells cols="grid-cols-3 max-[900px]:grid-cols-2" items={p.verification.map(v => (<>
                  <div className="flex items-center gap-2 text-[13px] text-white/80">
                    <Check aria-hidden strokeWidth={2.5} className="size-3.25 text-blue-300"/>
                    Verified
                  </div>
                  <h3 className="mt-3 mb-1.5 text-2xl font-light tracking-[-.03em]">{v.title}</h3>
                  <div className="text-[13px] text-white/58">{v.detail}</div>
                </>))}/>
            <p className="mt-8 max-w-[60ch] text-[13px] leading-[1.6] text-white/58">
              The Verified badge confirms {base.name} completed VenNext's review process. It does not guarantee investment, financial returns or business success.
            </p>
            </>)}
          </Section>
        </div>

        <aside aria-label="Investment" className="sticky top-[69px] flex min-h-[calc(100vh-69px)] flex-col gap-7 border-l border-white/12 bg-ink-850 px-8 py-10 max-[900px]:static max-[900px]:min-h-0 max-[900px]:border-t max-[900px]:border-l-0">
          <div>
            <div className="text-[13px] text-white/58">Investment sought</div>
            <div className="tabular mt-2.5 text-[50px] leading-none font-light tracking-[-.03em]">{base.ask == null ? '—' : moneyFull(base.ask)}</div>
          </div>
          <div className="border-t border-white/16">
            <Rows line="border-white/8" rows={[
            ['Minimum ticket', base.minTicket == null ? '—' : moneyFull(base.minTicket)],
            ['Maximum ticket', p.maxTicket == null ? '—' : moneyFull(p.maxTicket)],
            ['Partnership', base.type || '—'],
            ['Offers received', p.offersReceived ?? '—'],
        ]}/>
          </div>
          <div>
            <div className="mb-2 flex justify-between text-[13px] text-white/58">
              <span id="committed-label">Committed in negotiation</span>
              <span className="text-white">{p.committedPct == null ? 'Not available' : `${p.committedPct}%`}</span>
            </div>
            {p.committedPct != null && <div role="progressbar" aria-labelledby="committed-label" aria-valuenow={p.committedPct} aria-valuemin={0} aria-valuemax={100} className="h-0.5 bg-white/15">
              <div style={{ transform: `scaleX(${p.committedPct / 100})` }} className="h-0.5 origin-left bg-white transition-transform duration-300 ease-ui"/>
            </div>}
          </div>
          <div className="flex flex-col gap-2.5">
            <Link to={`/startups/${base.id}/offer`} className={buttonClass('primary', 'lg', 'justify-between! px-5')}>
              Make an offer <ChevronRight aria-hidden strokeWidth={1.5} className="size-4"/>
            </Link>
            {p.dealId && (<Link to={`/deals/${p.dealId}?tab=messages`} className={buttonClass('secondary', 'lg', 'justify-between! px-5 font-normal')}>
                Message {p.rep.first} <ChevronRight aria-hidden strokeWidth={1.5} className="size-4"/>
              </Link>)}
            {user?.role === 'investor' && <button type="button" aria-pressed={saved} disabled={!favoriteLoaded || favoriteSaving} onClick={() => void toggleFavorite()} className={`flex h-10 items-center gap-2 rounded-ui px-1 text-left text-sm transition-colors duration-200 ease-ui hover:text-white disabled:cursor-not-allowed disabled:opacity-58 ${saved ? 'text-white' : 'text-white/64'}`}>
              <Star aria-hidden strokeWidth={1.5} className="size-4" fill={saved ? 'currentColor' : 'none'}/>
              {favoriteSaving ? 'Saving…' : favoriteError ? 'Favorite unavailable' : !favoriteLoaded ? 'Loading favorite…' : saved ? 'Saved to favorites' : 'Save to favorites'}
            </button>}
            {favoriteError && <p role="alert" className="text-[13px] text-danger">{favoriteError}</p>}
          </div>
          <div className="mt-auto flex items-center gap-3 border-t border-white/10 pt-5">
            <Avatar initials={p.rep.initials} size={34}/>
            <div className="text-[13px] leading-[1.4]">
              <div>{p.rep.name}</div>
              <div className="text-white/58">{p.rep.role}</div>
            </div>
          </div>
        </aside>
      </section>
    </main>);
}
