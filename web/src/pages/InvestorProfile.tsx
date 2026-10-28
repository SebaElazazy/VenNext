import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router';
import { CheckGroup } from '../components/Checkbox';
import { Field, Input, MoneyInput, Select, Textarea } from '../components/Field';
import { SaveRow, Section } from '../components/FormSection';
import { Avatar } from '../components/ui';
import { getInvestorProfile } from '../api/profiles';
import { countries } from '../data/auth';
import { experienceOptions, partnershipOptions, stageOptions, valueOptions, type Experience, type InvestorProfile as Profile, type PastInvestment, type ValueAdded, } from '../data/investorProfile';
import { industries } from '../data/startups';
import { money } from '../lib/format';
import { focusFirst } from '../lib/form';
import { useApi } from '../lib/useApi';
import { useFakeSave } from '../lib/useFakeSave';
import { useSession } from '../session';
import type { Industry, PartnershipType, Stage } from '../types';
import { Page } from './dashboard/parts';
type Errors = Record<string, string | undefined>;
const MAX_PHOTO = 2 * 1024 * 1024;
const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const BACKGROUND_MAX = 600;
const THIS_YEAR = new Date().getFullYear();
function thesisLine(ind: Industry[], st: Stage[], min: number, max: number, geo: string[]) {
    if (!ind.length || !st.length || !min || !max || !geo.length)
        return 'Complete the fields above to see how founders read your thesis.';
    const list = (xs: string[]) => (xs.length < 3 ? xs.join(' and ') : `${xs.slice(0, -1).join(', ')} and ${xs.at(-1)}`);
    const ordered = stageOptions.filter(s => st.includes(s));
    const stages = ordered.length > 1 ? `${ordered[0]} to ${ordered.at(-1)}` : ordered[0];
    const where = geo.length === 1 ? geo[0] : `${geo.length} markets`;
    const names = industries.filter(x => ind.includes(x)).map((x, i) => (i ? x.toLowerCase() : x));
    return `${list(names)}, ${stages}, ${money(min)}–${money(max)} tickets across ${where}.`;
}
export default function InvestorProfile() {
    const p = useApi(getInvestorProfile, []);
    return p ? <ProfileForm p={p}/> : <Page>{null}</Page>;
}
function ProfileForm({ p }: {
    p: Profile;
}) {
    const { user } = useSession();
    const [photo, setPhoto] = useState<string | null>(null);
    const [background, setBackground] = useState(p.background);
    const [experience, setExperience] = useState<Experience | ''>(p.experience);
    const [expertise, setExpertise] = useState<Industry[]>(p.expertise);
    const [inds, setInds] = useState<Industry[]>(p.industries);
    const [stages, setStages] = useState<Stage[]>(p.stages);
    const [minTicket, setMin] = useState(p.minTicket);
    const [maxTicket, setMax] = useState(p.maxTicket);
    const [partnerships, setPartnerships] = useState<PartnershipType[]>(p.partnerships);
    const [geos, setGeos] = useState<string[]>(p.geographies);
    const [investments, setInvestments] = useState<PastInvestment[]>(p.investments);
    const [value, setValue] = useState<ValueAdded[]>(p.valueAdded);
    const [valueNote, setValueNote] = useState(p.valueNote);
    const [errors, setErrors] = useState<Errors>({});
    const about = useFakeSave();
    const thesis = useFakeSave();
    const track = useFakeSave();
    const extra = useFakeSave();
    useEffect(() => () => { if (photo)
        URL.revokeObjectURL(photo); }, [photo]);
    const clear = (...keys: string[]) => setErrors(e => ({ ...e, ...Object.fromEntries(keys.map(k => [k, undefined])) }));
    const check = (er: Errors, order: string[]) => {
        const found = order.filter(k => er[k]);
        setErrors(e => ({ ...e, ...Object.fromEntries(order.map(k => [k, er[k]])) }));
        focusFirst(found);
        return !found.length;
    };
    const pickPhoto = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file)
            return;
        if (!PHOTO_TYPES.includes(file.type))
            return check({ photo: 'Choose a JPG, PNG or WebP image.' }, ['photo']);
        if (file.size > MAX_PHOTO)
            return check({ photo: 'Choose an image under 2 MB.' }, ['photo']);
        clear('photo');
        about.reset();
        setPhoto(URL.createObjectURL(file));
    };
    const saveAbout = (e: FormEvent) => {
        e.preventDefault();
        const er: Errors = {};
        if (!background.trim())
            er.background = 'Describe your professional background.';
        else if (background.length > BACKGROUND_MAX)
            er.background = `Keep it under ${BACKGROUND_MAX} characters.`;
        if (!expertise.length)
            er.expertise = 'Pick at least one industry.';
        if (check(er, ['background', 'expertise']))
            about.save('Profile saved.');
    };
    const saveThesis = (e: FormEvent) => {
        e.preventDefault();
        const er: Errors = {};
        if (!inds.length)
            er.industries = 'Pick at least one industry.';
        if (!stages.length)
            er.stages = 'Pick at least one stage.';
        if (!minTicket)
            er.minTicket = 'Enter your smallest ticket.';
        if (!maxTicket)
            er.maxTicket = 'Enter your largest ticket.';
        else if (minTicket && maxTicket < minTicket)
            er.maxTicket = 'The largest ticket must be at least the smallest.';
        if (!partnerships.length)
            er.partnerships = 'Pick at least one partnership type.';
        if (!geos.length)
            er.geographies = 'Pick at least one market.';
        if (check(er, ['industries', 'stages', 'minTicket', 'maxTicket', 'partnerships', 'geographies']))
            thesis.save('Thesis saved.');
    };
    const saveTrack = (e: FormEvent) => {
        e.preventDefault();
        const er: Errors = {};
        investments.forEach((r, i) => {
            if (!r.company.trim())
                er[`inv-${i}-company`] = 'Enter the company.';
            const y = Number(r.year);
            if (!/^\d{4}$/.test(r.year) || y < 1990 || y > THIS_YEAR)
                er[`inv-${i}-year`] = `Enter a year between 1990 and ${THIS_YEAR}.`;
        });
        const order = investments.flatMap((_, i) => [`inv-${i}-company`, `inv-${i}-year`]);
        setErrors(e => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith('inv-'))));
        if (check(er, order))
            track.save('Investments saved.');
    };
    const editRow = (i: number, k: keyof PastInvestment, v: string) => {
        setInvestments(rows => rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
        clear(`inv-${i}-${k}`);
        track.reset();
    };
    const addRow = () => {
        setInvestments(rows => [...rows, { company: '', year: '', amount: '' }]);
        track.reset();
        requestAnimationFrame(() => document.getElementById(`inv-${investments.length}-company`)?.focus());
    };
    const removeRow = (i: number) => {
        setInvestments(rows => rows.filter((_, j) => j !== i));
        setErrors(e => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith('inv-'))));
        track.reset();
        document.getElementById('add-investment')?.focus();
    };
    const saveValue = (e: FormEvent) => {
        e.preventDefault();
        if (check({ valueAdded: value.length ? undefined : 'Pick at least one way you help.' }, ['valueAdded']))
            extra.save('Saved.');
    };
    return (<Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-7">
        <div>
          <div className="text-[13px] text-white/64">{[user?.name, user?.org].filter(Boolean).join(' · ')}</div>
          <h1 className="mt-3 text-5xl leading-[1.05] font-light tracking-[-.025em]">Investor profile</h1>
        </div>
        <p className="max-w-[40ch] text-[13px] leading-normal text-white/64">Founders see this profile when you contact them or send an offer.</p>
      </header>

      <Section id="about" title="About you" note="Your background and where you have real expertise.">
        <form onSubmit={saveAbout} onChange={about.reset} noValidate className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-sm">Profile photo</span>
            <div className="flex items-center gap-4">
              {photo
            ? <img src={photo} alt="Your profile photo" className="size-16 rounded-full object-cover"/>
            : <Avatar initials={user?.initials ?? ''} size={64}/>}
              <label className="inline-flex h-10 cursor-pointer items-center rounded-ui border border-white/20 px-4 text-sm transition-colors duration-200 ease-ui hover:bg-white/6 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue-300">
                {photo ? 'Replace photo' : 'Upload photo'}
                <input id="photo" type="file" accept={PHOTO_TYPES.join(',')} aria-invalid={!!errors.photo || undefined} aria-describedby={errors.photo ? 'photo-error' : 'photo-helper'} onChange={pickPhoto} className="sr-only"/>
              </label>
              {photo && (<button type="button" onClick={() => { setPhoto(null); about.reset(); }} className="tap text-sm text-white/80 underline underline-offset-3 hover:text-link-hover">
                  Remove
                </button>)}
            </div>
            {errors.photo
            ? <p id="photo-error" role="alert" className="text-[13px] text-danger">{errors.photo}</p>
            : <p id="photo-helper" className="text-[13px] text-white/58">JPG, PNG or WebP, up to 2 MB.</p>}
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-sm">Name</span>
            <p className="text-[15px]">{user?.name ?? <span className="text-white/64">Not set</span>} <Link to="/settings" className="tap ml-2 text-[13px] text-white/64 underline underline-offset-3 hover:text-link-hover">Change in Settings</Link></p>
          </div>

          <Field label="Professional background" htmlFor="background" error={errors.background} helper={`${background.length} / ${BACKGROUND_MAX} characters`}>
            <Textarea id="background" rows={4} value={background} invalid={!!errors.background} aria-describedby={errors.background ? 'background-error' : 'background-helper'} onChange={e => { setBackground(e.target.value); clear('background'); }}/>
          </Field>

          <Field label="Investment experience" htmlFor="experience">
            <Select id="experience" value={experience} onChange={e => setExperience(e.target.value as Experience)}>
              <option value="">Choose…</option>
              {experienceOptions.map(o => <option key={o}>{o}</option>)}
            </Select>
          </Field>

          <CheckGroup id="expertise" legend="Industry expertise" options={industries} value={expertise} error={errors.expertise} onChange={v => { setExpertise(v); clear('expertise'); about.reset(); }} cols="grid-cols-3"/>

          <SaveRow label="Save profile" {...about}/>
        </form>
      </Section>

      <Section id="thesis" title="Investment thesis" note="What you look for. Used to filter startups and, later, to suggest matches.">
        <form onSubmit={saveThesis} onChange={thesis.reset} noValidate className="flex flex-col gap-6">
          <CheckGroup id="industries" legend="Preferred industries" options={industries} value={inds} error={errors.industries} onChange={v => { setInds(v); clear('industries'); thesis.reset(); }} cols="grid-cols-3"/>
          <CheckGroup id="stages" legend="Business stages" options={stageOptions} value={stages} error={errors.stages} onChange={v => { setStages(v); clear('stages'); thesis.reset(); }} cols="grid-cols-4"/>

          <div className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
            <Field label="Smallest ticket (USD)" htmlFor="minTicket" error={errors.minTicket}>
              <MoneyInput id="minTicket" value={minTicket} invalid={!!errors.minTicket} onChange={n => { setMin(n); clear('minTicket', 'maxTicket'); }}/>
            </Field>
            <Field label="Largest ticket (USD)" htmlFor="maxTicket" error={errors.maxTicket}>
              <MoneyInput id="maxTicket" value={maxTicket} invalid={!!errors.maxTicket} onChange={n => { setMax(n); clear('maxTicket'); }}/>
            </Field>
          </div>

          <CheckGroup id="partnerships" legend="Partnership types" options={partnershipOptions} value={partnerships} error={errors.partnerships} onChange={v => { setPartnerships(v); clear('partnerships'); thesis.reset(); }}/>
          <CheckGroup id="geographies" legend="Markets" options={countries} value={geos} error={errors.geographies} onChange={v => { setGeos(v); clear('geographies'); thesis.reset(); }} cols="grid-cols-3"/>

          <div className="rounded-ui border border-white/10 bg-ink-800 px-4 py-3.5">
            <div className="text-[13px] text-white/58">How founders read it</div>
            <p aria-live="polite" className="mt-1 text-[15px] leading-normal">{thesisLine(inds, stages, minTicket, maxTicket, geos)}</p>
          </div>

          <SaveRow label="Save thesis" {...thesis}/>
        </form>
      </Section>

      <Section id="track" title="Previous investments" note="Companies you have backed. Amounts are optional.">
        <form onSubmit={saveTrack} noValidate className="flex flex-col gap-4">
          {investments.length ? (<ul className="flex flex-col gap-3">
              {investments.map((r, i) => (<li key={i} className="grid grid-cols-[minmax(0,1.6fr)_96px_minmax(0,1fr)_auto] items-start gap-3 max-[900px]:grid-cols-2">
                  <Field label={i === 0 ? 'Company' : <span className="sr-only max-[900px]:not-sr-only">Company</span>} htmlFor={`inv-${i}-company`} error={errors[`inv-${i}-company`]}>
                    <Input id={`inv-${i}-company`} value={r.company} invalid={!!errors[`inv-${i}-company`]} onChange={e => editRow(i, 'company', e.target.value)}/>
                  </Field>
                  <Field label={i === 0 ? 'Year' : <span className="sr-only max-[900px]:not-sr-only">Year</span>} htmlFor={`inv-${i}-year`} error={errors[`inv-${i}-year`]}>
                    <Input id={`inv-${i}-year`} inputMode="numeric" maxLength={4} value={r.year} invalid={!!errors[`inv-${i}-year`]} onChange={e => editRow(i, 'year', e.target.value.replace(/\D/g, ''))}/>
                  </Field>
                  <Field label={i === 0 ? 'Amount' : <span className="sr-only max-[900px]:not-sr-only">Amount</span>} htmlFor={`inv-${i}-amount`}>
                    <Input id={`inv-${i}-amount`} placeholder="Optional" value={r.amount} onChange={e => editRow(i, 'amount', e.target.value)}/>
                  </Field>
                  <button type="button" onClick={() => removeRow(i)} aria-label={`Remove ${r.company || `investment ${i + 1}`}`} className={`h-12 rounded-ui px-3 text-sm text-white/80 transition-colors duration-200 ease-ui hover:bg-white/6 hover:text-white max-[900px]:self-end ${i === 0 ? 'mt-7 max-[900px]:mt-0' : ''}`}>
                    Remove
                  </button>
                </li>))}
            </ul>) : (<p className="text-sm text-white/64">No investments listed yet.</p>)}
          <button id="add-investment" type="button" onClick={addRow} className="tap self-start border-b border-white/20 text-[13px] transition-colors duration-200 ease-ui hover:text-link-hover">
            + Add investment
          </button>
          <SaveRow label="Save investments" {...track}/>
        </form>
      </Section>

      <Section id="value" title="Value beyond capital" note="What you bring besides the cheque. Shown on your offers.">
        <form onSubmit={saveValue} onChange={extra.reset} noValidate className="flex flex-col gap-5">
          <CheckGroup id="valueAdded" legend="You can help with" options={valueOptions} value={value} error={errors.valueAdded} onChange={v => { setValue(v); clear('valueAdded'); extra.reset(); }}/>
          <Field label="In your own words" htmlFor="valueNote" helper="Optional. One or two sentences.">
            <Textarea id="valueNote" rows={2} value={valueNote} aria-describedby="valueNote-helper" onChange={e => setValueNote(e.target.value)}/>
          </Field>
          <SaveRow label="Save" {...extra}/>
        </form>
      </Section>
    </Page>);
}
