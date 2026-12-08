import { useEffect, useState, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Search, Star, X } from 'lucide-react';
import { Select } from '../components/Field';
import { VerificationStatus } from '../components/Status';
import { Switch } from '../components/Switch';
import { Segmented } from '../components/ui';
import { getStartups } from '../api/startups';
import { addFavorite, getFavorites, removeFavorite } from '../api/favorites';
import { industries } from '../data/startups';
import { money } from '../lib/format';
import { useApiState } from '../lib/useApi';
import type { Startup } from '../types';
import { useSession } from '../session';
const stages = ['Pre-seed', 'Seed', 'Series A', 'Growth'];
const types = ['Equity', 'Revenue share', 'Buyout', 'Temporary partnership'];
const markets = ['Saudi Arabia', 'UAE', 'Egypt', 'Jordan', 'Qatar', 'Bahrain', 'Oman', 'Morocco'];
const amounts: Record<string, string> = { lt1: 'Under $1M', '1to3': '$1M – $3M', gt3: 'Over $3M' };
const sorters: Record<string, (a: Startup, b: Startup) => number> = {
    recent: (a, b) => b.published - a.published,
    high: (a, b) => compareAmount(a.ask, b.ask, true),
    low: (a, b) => compareAmount(a.ask, b.ask, false),
    name: (a, b) => a.name.localeCompare(b.name),
};
const inAmount = (amt: string, ask: number | null) => ask === null
    ? !amt
    : amt === 'lt1' ? ask < 1e6 : amt === '1to3' ? ask >= 1e6 && ask <= 3e6 : amt === 'gt3' ? ask > 3e6 : true;
const compareAmount = (a: number | null, b: number | null, descending: boolean) =>
    a === null ? b === null ? 0 : 1
        : b === null ? -1
            : descending ? b - a : a - b;
const code = (all: Startup[], s: Startup) => 'VN-' + String(1000 + all.indexOf(s) * 37).slice(-4);
const listCols = 'grid-cols-[minmax(0,2.4fr)_minmax(0,1fr)_minmax(0,1fr)_120px_40px] max-[900px]:grid-cols-[minmax(0,1fr)_auto]';
function FilterSelect({ label, value, onChange, children }: {
    label: string;
    value: string;
    onChange: (v: string) => void;
    children: ReactNode;
}) {
    return (<label className="flex min-w-[170px] flex-[1_1_170px] flex-col gap-1.5">
      <span className="text-[13px] text-white/64">{label}</span>
      <Select size="md" value={value} onChange={e => onChange(e.target.value)}>
        {children}
      </Select>
    </label>);
}
export default function Browse() {
    const [params, setParams] = useSearchParams();
    const { data: loaded = [], error } = useApiState(getStartups, []);
    const all = loaded;
    const [fav, setFav] = useState<Record<string, boolean>>({});
    const [favoriteError, setFavoriteError] = useState('');
    const [savingFavorite, setSavingFavorite] = useState<string | null>(null);
    const { user } = useSession();
    useEffect(() => {
        let live = true;
        if (user?.role !== 'investor') {
            return () => { live = false; };
        }
        void getFavorites()
            .then(favorites => {
                if (live)
                    setFav(Object.fromEntries(favorites.map(favorite => [favorite.startupId, true])));
            })
            .catch(error => {
                if (live)
                    setFavoriteError(error instanceof Error ? error.message : 'Unable to load favorites.');
            });
        return () => { live = false; };
    }, [user?.role]);
    const toggleFavorite = async (startupId: string) => {
        if (user?.role !== 'investor' || savingFavorite)
            return;
        const wasSaved = Boolean(fav[startupId]);
        setSavingFavorite(startupId);
        setFavoriteError('');
        try {
            if (wasSaved)
                await removeFavorite(startupId);
            else
                await addFavorite(startupId);
            setFav(current => ({ ...current, [startupId]: !wasSaved }));
        } catch (reason) {
            setFavoriteError(reason instanceof Error ? reason.message : 'Unable to update the favorite.');
        } finally {
            setSavingFavorite(null);
        }
    };
    const get = (k: string) => params.get(k) ?? '';
    const set = (k: string, v: string) => setParams(prev => {
        const p = new URLSearchParams(prev);
        if (v)
            p.set(k, v);
        else
            p.delete(k);
        return p;
    }, { replace: true });
    const q = get('q'), ind = get('ind'), stage = get('stage'), type = get('type'), loc = get('loc');
    const amt = Object.hasOwn(amounts, get('amt')) ? get('amt') : '';
    const verOnly = get('ver') === '1', adv = get('adv') === '1', sort = Object.hasOwn(sorters, get('sort')) ? get('sort') : 'recent';
    const view = get('view') === 'cards' ? 'cards' : 'list';
    const needle = q.trim().toLowerCase();
    const rows = all
        .filter(s => (!needle || (s.name + s.line + s.city + s.industry + s.country).toLowerCase().includes(needle)) &&
        (!ind || s.industry === ind) &&
        (!stage || s.stage === stage) &&
        inAmount(amt, s.ask) &&
        (!type || s.type === type) &&
        (!loc || s.country === loc) &&
        (!verOnly || s.verification === 'verified'))
        .sort(sorters[sort]);
    const chips = [
        ...(['ind', 'amt', 'stage', 'type', 'loc'] as const)
            .filter(k => (k === 'amt' ? amt : get(k)))
            .map(k => ({ key: k, label: k === 'amt' ? amounts[amt] : get(k) })),
        ...(verOnly ? [{ key: 'ver', label: 'Verified only' }] : []),
    ];
    const advCount = (type ? 1 : 0) + (loc ? 1 : 0) + (verOnly ? 1 : 0);
    const clearAll = () => setParams(prev => {
        const p = new URLSearchParams(prev);
        for (const k of ['q', 'ind', 'amt', 'stage', 'type', 'loc', 'ver'])
            p.delete(k);
        return p;
    }, { replace: true });
    return (<main className="px-[4vw] pb-30">
      {error && <p role="alert" className="pt-8 text-sm text-danger">Unable to load startups: {error.message}</p>}
      {favoriteError && <p role="alert" className="pt-4 text-sm text-danger">{favoriteError}</p>}
      <section className="pt-14 pb-7">
        <h1 className="text-[clamp(40px,5vw,72px)] leading-none font-light tracking-[-.04em]">Browse startups</h1>
        <p className="mt-3.5 max-w-[520px] text-base leading-normal text-pretty text-white/64">
          Every company here has passed profile review. Open one to read the full investment case.
        </p>
      </section>

      <section aria-label="Search and filters" className="flex flex-col gap-5 pb-5">
        <label className="relative block">
          <span className="sr-only">Search startups</span>
          <Search aria-hidden strokeWidth={1.5} className="pointer-events-none absolute top-1/2 left-5 size-5 -translate-y-1/2 text-white/64"/>
          <input type="search" value={q} onChange={e => set('q', e.target.value)} placeholder="Search by company, sector or city" className="h-14 w-full rounded-ui border border-white/16 bg-ink-800 pr-6 pl-13.5 text-[17px] outline-none transition-colors duration-200 ease-ui focus:border-white/55"/>
        </label>

        <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
          <FilterSelect label="Industry" value={ind} onChange={v => set('ind', v)}>
            <option value="">All industries</option>
            {industries.map(o => <option key={o}>{o}</option>)}
          </FilterSelect>
          <FilterSelect label="Stage" value={stage} onChange={v => set('stage', v)}>
            <option value="">All stages</option>
            {stages.map(o => <option key={o}>{o}</option>)}
          </FilterSelect>
          <FilterSelect label="Amount sought" value={amt} onChange={v => set('amt', v)}>
            <option value="">Any amount</option>
            {Object.entries(amounts).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </FilterSelect>
          <button type="button" aria-expanded={adv} aria-controls="more-filters" onClick={() => set('adv', adv ? '' : '1')} className="inline-flex h-11 items-center gap-2.5 rounded-ui border border-white/16 px-5 text-sm transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui active:scale-[.97] hover:bg-white/6">
            {(adv ? 'Fewer filters' : 'More filters') + (advCount ? ' · ' + advCount : '')}
          </button>
        </div>

        {adv && (<div id="more-filters" className="flex flex-wrap items-end gap-x-4 gap-y-3 border-t border-white/10 pt-5 pb-1 transition-[opacity,translate,scale] duration-200 ease-ui starting:-translate-y-1 starting:opacity-0">
            <FilterSelect label="Partnership type" value={type} onChange={v => set('type', v)}>
              <option value="">All types</option>
              {types.map(o => <option key={o}>{o}</option>)}
            </FilterSelect>
            <FilterSelect label="Location" value={loc} onChange={v => set('loc', v)}>
              <option value="">All markets</option>
              {markets.map(o => <option key={o}>{o}</option>)}
            </FilterSelect>
            <div className="flex h-11 items-center rounded-ui border border-white/16 pr-4.5 pl-2 [&_button]:text-white">
              <Switch checked={verOnly} onChange={v => set('ver', v ? '1' : '')} label="Verified only"/>
            </div>
          </div>)}
      </section>

      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-white/10 py-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span aria-live="polite" className="mr-2">{rows.length} startups</span>
          {chips.map(c => (<button key={c.key} type="button" onClick={() => set(c.key, '')} aria-label={`Remove filter: ${c.label}`} className="inline-flex h-8 items-center gap-2 rounded-ui border border-white/16 bg-ink-800 px-3 text-[13px] transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui active:scale-[.97] hover:border-white/32">
              {c.label}
              <X aria-hidden strokeWidth={1.5} className="size-3.5 text-white/64"/>
            </button>))}
          {chips.length > 0 && (<button type="button" onClick={clearAll} className="h-8 px-1.5 text-[13px] text-white/80 underline underline-offset-3 hover:text-link-hover">
              Clear all
            </button>)}
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2.5 text-[13px] text-white/64">
            Sort
            <Select value={sort} onChange={e => set('sort', e.target.value === 'recent' ? '' : e.target.value)} size="sm">
              <option value="recent">Newest</option>
              <option value="high">Highest amount</option>
              <option value="low">Lowest amount</option>
              <option value="name">Name A–Z</option>
            </Select>
          </label>
          <Segmented label="View" className="border-white/16 bg-ink-800" value={view} onChange={v => set('view', v === 'cards' ? 'cards' : '')} options={[{ value: 'list', label: 'List' }, { value: 'cards', label: 'Cards' }]}/>
        </div>
      </div>

      {rows.length === 0 ? (<div className="border-b border-white/10 py-25">
          <p className="text-[44px] font-light tracking-[-.02em]">{all.length ? 'No startups match these filters.' : 'No startups published yet.'}</p>
          <p className="my-3.5 max-w-[460px] text-sm leading-relaxed text-white/58">
            {all.length
                ? 'Widen the investment range or remove a filter. Saved searches notify you when a matching company is published.'
                : 'Profiles appear here once they pass review.'}
          </p>
          {all.length > 0 && <button type="button" onClick={clearAll} className="mt-3 h-11 rounded-ui bg-white px-5 text-[13px] text-ink-900 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui hover:bg-blue-100 active:scale-[.97]">
            Clear all filters
          </button>}
        </div>) : view === 'list' ? (<section aria-label="Startups" className="border-t border-white/16">
          <div aria-hidden className={`grid ${listCols} gap-6 border-b border-white/10 px-4 py-3.5 text-[13px] text-white/58 max-[900px]:hidden`}>
            <span>Startup</span><span>Sector</span><span>Location</span><span className="text-right">Seeking</span><span />
          </div>
          {rows.map(s => (<div key={s.id} className={`grid ${listCols} items-center gap-x-6 gap-y-2 border-b border-white/10 px-4 py-5 transition-colors duration-200 ease-ui hover:bg-white/4`}>
              <Link to={`/startups/${s.id}`} className="flex min-w-0 flex-col gap-1.5 text-white">
                <span className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xl tracking-[-.02em]">{s.name}</span>
                  <VerificationStatus value={s.verification} className="text-xs!"/>
                </span>
                <span className="text-sm leading-[1.45] text-white/64">{s.line}</span>
              </Link>
              <span className="text-sm text-white/80 max-[900px]:hidden">{s.industry} · {s.stage}</span>
              <span className="text-sm text-white/80 max-[900px]:hidden">{s.city}, {s.country}</span>
              <span className="text-right max-[900px]:col-start-1 max-[900px]:text-left">
                <span className="tabular block text-xl font-light tracking-[-.02em]">{s.ask === null ? '—' : money(s.ask)}</span>
                <span className="mt-0.5 block text-xs text-white/58">{s.type}</span>
              </span>
              {user?.role === 'investor' && <button type="button" disabled={savingFavorite === s.id} aria-pressed={!!fav[s.id]} aria-label={`${fav[s.id] ? 'Remove' : 'Save'} ${s.name} ${fav[s.id] ? 'from' : 'to'} favorites`} title={fav[s.id] ? 'Remove from favorites' : 'Save to favorites'} onClick={() => void toggleFavorite(s.id)} className={`grid size-10 place-items-center justify-self-end rounded-full border border-white/14 transition-[color,background-color,border-color,translate,scale] duration-200 ease-ui active:scale-[.95] hover:border-white/28 hover:bg-white/8 max-[900px]:col-start-2 max-[900px]:row-start-1 disabled:opacity-58 ${fav[s.id] ? 'text-blue-300' : 'text-white/64'}`}>
                <Star aria-hidden strokeWidth={1.5} className="size-4" fill={fav[s.id] ? 'currentColor' : 'none'}/>
              </button>}
            </div>))}
        </section>) : (<section aria-label="Startups" className="grid grid-cols-[repeat(auto-fill,minmax(320px,1fr))] gap-px border border-white/12 bg-white/12 max-[900px]:grid-cols-[repeat(auto-fill,minmax(min(100%,280px),1fr))]">
          {rows.map(s => (<Link key={s.id} to={`/startups/${s.id}`} className="flex min-h-[340px] flex-col justify-between gap-10 bg-ink-900 p-6.5 text-white transition-colors duration-200 ease-ui hover:bg-ink-800">
              <div className="flex items-center justify-between gap-3 text-[13px] text-white/58">
                <span><span className="font-mono text-xs">{code(all, s)}</span> · {s.industry} · {s.stage}</span>
                <VerificationStatus value={s.verification}/>
              </div>
              <div>
                <div className="text-[46px] leading-[.95] font-light tracking-[-.025em]">{s.name}</div>
                <div className="mt-3.5 max-w-[34ch] text-sm leading-normal text-white/64">{s.line}</div>
              </div>
              <div className="grid grid-cols-[1.2fr_1fr] items-end gap-3 border-t border-white/12 pt-4">
                <div>
                  <div className="text-[13px] text-white/58">Seeking · {s.type}</div>
                  <div className="tabular text-[34px] font-light tracking-[-.03em]">{s.ask === null ? '—' : money(s.ask)}</div>
                </div>
                <div className="text-right text-[13px] leading-normal text-white/64">{s.stage}<br />{s.city}</div>
              </div>
            </Link>))}
        </section>)}
    </main>);
}
