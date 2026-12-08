import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link } from 'react-router';
import { CheckGroup } from '../components/Checkbox';
import { Field, Input, MoneyInput, Select, Textarea } from '../components/Field';
import { SaveRow, Section } from '../components/FormSection';
import { Avatar } from '../components/ui';
import { ApiError } from '../lib/apiClient';
import { associateInvestorPhoto, getInvestorProfile, getOwnedFileUrl, registerInvestorFile, saveInvestorProfile, toInvestorProfileRequest } from '../api/investorProfile';
import { getCategories, getCountries } from '../api/referenceData';
import { countries } from '../data/auth';
import { emptyInvestorProfile, experienceOptions, partnershipOptions, stageOptions, valueOptions, type Experience, type InvestorProfile as Profile, type PastInvestment, type ValueAdded, } from '../data/investorProfile';
import { industries } from '../data/startups';
import { focusFirst } from '../lib/form';
import { investorThesisLine } from '../lib/investorThesis';
import { useApiState } from '../lib/useApi';
import { IMAGE_TYPES, MAX_IMAGE_BYTES, uploadPrivateFile } from '../lib/privateStorage';
import { useSession } from '../session';
import type { Industry, PartnershipType, Stage } from '../types';
import { Page } from './dashboard/parts';
type Errors = Record<string, string | undefined>;
const BACKGROUND_MAX = 600;
const THIS_YEAR = new Date().getFullYear();
export default function InvestorProfile() {
    const { data: p, error, loading } = useApiState(getInvestorProfile, []);
    const profileMissing = error instanceof ApiError && error.status === 404;
    if (error && !profileMissing)
        return <Page><p role="alert" className="text-sm text-danger">Unable to load your investor profile: {error.message}</p></Page>;
    if (p)
        return <ProfileForm p={p}/>;
    if (profileMissing)
        return <ProfileForm p={emptyInvestorProfile} profileMissing/>;
    return <Page>{loading ? <p className="text-sm text-white/64">Loading profile…</p> : null}</Page>;
}
function ProfileForm({ p, profileMissing = false }: {
    p: Profile;
    profileMissing?: boolean;
}) {
    const { user } = useSession();
    const [photo, setPhoto] = useState<string | null>(null);
    const [savedPhoto, setSavedPhoto] = useState<string | null>(null);
    const [photoFileId, setPhotoFileId] = useState<string | null>(p.photoFileId ?? null);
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
    const [aboutSaving, setAboutSaving] = useState(false);
    const [thesisSaving, setThesisSaving] = useState(false);
    const [trackSaving, setTrackSaving] = useState(false);
    const [extraSaving, setExtraSaving] = useState(false);
    const [photoSaving, setPhotoSaving] = useState(false);
    const [aboutDone, setAboutDone] = useState('');
    const [thesisDone, setThesisDone] = useState('');
    const [trackDone, setTrackDone] = useState('');
    const [extraDone, setExtraDone] = useState('');
    const [categoryIds, setCategoryIds] = useState<Map<string, number>>(new Map());
    const [countryIds, setCountryIds] = useState<Map<string, number>>(new Map());
    const [referencesLoaded, setReferencesLoaded] = useState(false);
    const [referenceError, setReferenceError] = useState('');
    const [profileExists, setProfileExists] = useState(!profileMissing);

    useEffect(() => {
        void Promise.all([getCategories(), getCountries()]).then(([categories, countries]) => {
            setCategoryIds(new Map(categories.map(category => [category.name, category.id])));
            setCountryIds(new Map(countries.map(country => [country.name, country.id])));
            setReferencesLoaded(true);
            setReferenceError('');
        }).catch(error => {
            setReferenceError(error instanceof Error ? error.message : 'Unable to load profile reference data.');
        });
    }, []);

    useEffect(() => {
        if (!photoFileId)
            return;
        let live = true;
        void getOwnedFileUrl(photoFileId)
            .then(url => { if (live) setSavedPhoto(url); })
            .catch(error => { if (live) setErrors(x => ({
                ...x,
                photo: error instanceof Error ? error.message : 'Unable to load the profile photo.',
            })); });
        return () => { live = false; };
    }, [photoFileId]);

    const mapIds = (names: string[], ids: Map<string, number>, kind: string) => {
        const mapped = names.map(name => ids.get(name));
        if (mapped.some(id => id === undefined))
            throw new Error(`Unable to save because some selected ${kind} are unavailable. Reload the page and try again.`);
        return mapped.filter((id): id is number => id !== undefined);
    };
    const buildRequest = () => ({
        background,
        experience: toInvestorProfileRequest({}, experience).experience,
        minTicket,
        maxTicket,
        industryIds: mapIds(inds, categoryIds, 'industries'),
        expertiseIndustryIds: mapIds(expertise, categoryIds, 'expertise industries'),
        stages: stages.map(s => 1 << stageOptions.indexOf(s)),
        partnerships: partnerships.map(p => 1 << partnershipOptions.indexOf(p)),
        countryIds: mapIds(geos, countryIds, 'markets'),
        investments: investments.map(r => ({
            company: r.company,
            year: Number(r.year),
            amount: r.amount,
        })),
        valueAdded: value.reduce((mask, item) => mask | (1 << valueOptions.indexOf(item)), 0),
        valueNote,
    });
    const applyProfile = (profile: Profile) => {
        setPhotoFileId(profile.photoFileId ?? null);
        setBackground(profile.background);
        setExperience(profile.experience);
        setExpertise(profile.expertise);
        setInds(profile.industries);
        setStages(profile.stages);
        setMin(profile.minTicket);
        setMax(profile.maxTicket);
        setPartnerships(profile.partnerships);
        setGeos(profile.geographies);
        setInvestments(profile.investments);
        setValue(profile.valueAdded);
        setValueNote(profile.valueNote);
    };
    const saveAndConfirm = async (success: string) => {
        if (!referencesLoaded)
            throw new Error(referenceError || 'Profile reference data is still loading. Try saving again shortly.');
        await saveInvestorProfile(buildRequest());
        const saved = await getInvestorProfile();
        applyProfile(saved);
        setProfileExists(true);
        setErrors(current => ({ ...current, form: undefined }));
        return success;
    };
    useEffect(() => () => { if (photo)
        URL.revokeObjectURL(photo); }, [photo]);
    const clear = (...keys: string[]) => setErrors(e => ({ ...e, form: undefined, ...Object.fromEntries(keys.map(k => [k, undefined])) }));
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
        if (!(IMAGE_TYPES as readonly string[]).includes(file.type))
            return check({ photo: 'Choose a JPG, PNG or WebP image.' }, ['photo']);
        if (file.size > MAX_IMAGE_BYTES)
            return check({ photo: 'Choose an image under 2 MB.' }, ['photo']);
        clear('photo');
        setPhoto(URL.createObjectURL(file));
        setPhotoSaving(true);
        void uploadPrivateFile(file, 'profiles')
            .then(upload => registerInvestorFile({
                path: upload.path,
                originalName: upload.originalName,
                contentType: upload.contentType,
                sizeBytes: upload.sizeBytes,
            }))
            .then(async asset => {
                const associated = await associateInvestorPhoto(asset.id);
                if (associated.photoFileId !== asset.id)
                    throw new Error('The server did not confirm the profile photo association.');
                const saved = await getInvestorProfile();
                if (saved.photoFileId !== asset.id)
                    throw new Error('The server did not confirm the saved profile photo.');
                applyProfile(saved);
                setProfileExists(true);
                setSavedPhoto(null);
                setAboutDone('Photo saved.');
            })
            .catch(error => setErrors(x => ({
                ...x,
                photo: error instanceof Error ? error.message : 'Unable to upload the photo.',
            })))
            .finally(() => setPhotoSaving(false));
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
        if (check(er, ['background', 'expertise'])) {
            setAboutSaving(true);
            setAboutDone('');
            void saveAndConfirm('Profile saved.').then(setAboutDone)
                .catch(error => setErrors(x => ({ ...x, form: error instanceof Error ? error.message : 'Unable to save the profile.' })))
                .finally(() => setAboutSaving(false));
        }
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
        if (check(er, ['industries', 'stages', 'minTicket', 'maxTicket', 'partnerships', 'geographies'])) {
            setThesisSaving(true);
            setThesisDone('');
            void saveAndConfirm('Thesis saved.').then(setThesisDone)
                .catch(error => setErrors(x => ({ ...x, form: error instanceof Error ? error.message : 'Unable to save the thesis.' })))
                .finally(() => setThesisSaving(false));
        }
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
        if (check(er, order)) {
            setTrackSaving(true);
            setTrackDone('');
            void saveAndConfirm('Investments saved.').then(setTrackDone)
                .catch(error => setErrors(x => ({ ...x, form: error instanceof Error ? error.message : 'Unable to save investments.' })))
                .finally(() => setTrackSaving(false));
        }
    };
    const editRow = (i: number, k: keyof PastInvestment, v: string) => {
        setInvestments(rows => rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
        clear(`inv-${i}-${k}`);
        setTrackDone('');
    };
    const addRow = () => {
        setInvestments(rows => [...rows, { company: '', year: '', amount: '' }]);
        setTrackDone('');
        requestAnimationFrame(() => document.getElementById(`inv-${investments.length}-company`)?.focus());
    };
    const removeRow = (i: number) => {
        setInvestments(rows => rows.filter((_, j) => j !== i));
        setErrors(e => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith('inv-'))));
        setTrackDone('');
        document.getElementById('add-investment')?.focus();
    };
    const saveValue = (e: FormEvent) => {
        e.preventDefault();
        if (check({ valueAdded: value.length ? undefined : 'Pick at least one way you help.' }, ['valueAdded'])) {
            setExtraSaving(true);
            setExtraDone('');
            void saveAndConfirm('Saved.').then(setExtraDone)
                .catch(error => setErrors(x => ({ ...x, form: error instanceof Error ? error.message : 'Unable to save.' })))
                .finally(() => setExtraSaving(false));
        }
    };
    return (<Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-7">
        <div>
          <div className="text-[13px] text-white/64">{[user?.name, user?.org].filter(Boolean).join(' · ')}</div>
          <h1 className="mt-3 text-5xl leading-[1.05] font-light tracking-[-.025em]">Investor profile</h1>
        </div>
        <p className="max-w-[40ch] text-[13px] leading-normal text-white/64">Founders see this profile when you contact them or send an offer.</p>
      </header>
      {!profileExists && <p role="status" className="mt-5 text-sm text-white/64">No investor profile has been saved yet. Saving any section will create it.</p>}
      {referenceError && <p role="alert" className="mt-5 text-sm text-danger">Unable to load categories and markets: {referenceError}</p>}
      {errors.form && <p role="alert" className="mt-5 text-sm text-danger">{errors.form}</p>}

      <Section id="about" title="About you" note="Your background and where you have real expertise.">
        <form onSubmit={saveAbout} noValidate className="flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-sm">Profile photo</span>
            <div className="flex items-center gap-4">
              {photo || savedPhoto
            ? <img src={photo ?? savedPhoto ?? undefined} alt="Your profile photo" className="size-16 rounded-full object-cover"/>
            : <Avatar initials={user?.initials ?? ''} size={64}/>}
              <label className="inline-flex h-10 cursor-pointer items-center rounded-ui border border-white/20 px-4 text-sm transition-colors duration-200 ease-ui hover:bg-white/6 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue-300">
                {photoSaving ? 'Saving photo…' : photo || savedPhoto ? 'Replace photo' : 'Upload photo'}
                <input id="photo" type="file" accept={IMAGE_TYPES.join(',')} disabled={photoSaving} aria-invalid={!!errors.photo || undefined} aria-describedby={errors.photo ? 'photo-error' : 'photo-helper'} onChange={pickPhoto} className="sr-only"/>
              </label>
              {photo && (<button type="button" onClick={() => { setPhoto(null); setAboutDone(''); }} className="tap text-sm text-white/80 underline underline-offset-3 hover:text-link-hover">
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

          <CheckGroup id="expertise" legend="Industry expertise" options={industries} value={expertise} error={errors.expertise} onChange={v => { setExpertise(v); clear('expertise'); setAboutDone(''); }} cols="grid-cols-3"/>

          <SaveRow label="Save profile" saving={aboutSaving} done={aboutDone}/>
        </form>
      </Section>

      <Section id="thesis" title="Investment thesis" note="What you look for. Used to filter startups and, later, to suggest matches.">
        <form onSubmit={saveThesis} noValidate className="flex flex-col gap-6">
          <CheckGroup id="industries" legend="Preferred industries" options={industries} value={inds} error={errors.industries} onChange={v => { setInds(v); clear('industries'); setThesisDone(''); }} cols="grid-cols-3"/>
          <CheckGroup id="stages" legend="Business stages" options={stageOptions} value={stages} error={errors.stages} onChange={v => { setStages(v); clear('stages'); setThesisDone(''); }} cols="grid-cols-4"/>

          <div className="grid grid-cols-2 gap-4 max-[900px]:grid-cols-1">
            <Field label="Smallest ticket (USD)" htmlFor="minTicket" error={errors.minTicket}>
              <MoneyInput id="minTicket" value={minTicket} invalid={!!errors.minTicket} onChange={n => { setMin(n); clear('minTicket', 'maxTicket'); }}/>
            </Field>
            <Field label="Largest ticket (USD)" htmlFor="maxTicket" error={errors.maxTicket}>
              <MoneyInput id="maxTicket" value={maxTicket} invalid={!!errors.maxTicket} onChange={n => { setMax(n); clear('maxTicket'); }}/>
            </Field>
          </div>

          <CheckGroup id="partnerships" legend="Partnership types" options={partnershipOptions} value={partnerships} error={errors.partnerships} onChange={v => { setPartnerships(v); clear('partnerships'); setThesisDone(''); }}/>
          <CheckGroup id="geographies" legend="Markets" options={countries} value={geos} error={errors.geographies} onChange={v => { setGeos(v); clear('geographies'); setThesisDone(''); }} cols="grid-cols-3"/>

          <div className="rounded-ui border border-white/10 bg-ink-800 px-4 py-3.5">
            <div className="text-[13px] text-white/58">How founders read it</div>
            <p aria-live="polite" className="mt-1 text-[15px] leading-normal">{investorThesisLine(inds, stages, minTicket, maxTicket, geos) ?? 'Complete the fields above to see how founders read your thesis.'}</p>
          </div>

          <SaveRow label="Save thesis" saving={thesisSaving} done={thesisDone}/>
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
          <SaveRow label="Save investments" saving={trackSaving} done={trackDone}/>
        </form>
      </Section>

      <Section id="value" title="Value beyond capital" note="What you bring besides the cheque. Shown on your offers.">
        <form onSubmit={saveValue} noValidate className="flex flex-col gap-5">
          <CheckGroup id="valueAdded" legend="You can help with" options={valueOptions} value={value} error={errors.valueAdded} onChange={v => { setValue(v); clear('valueAdded'); setExtraDone(''); }}/>
          <Field label="In your own words" htmlFor="valueNote" helper="Optional. One or two sentences.">
            <Textarea id="valueNote" rows={2} value={valueNote} aria-describedby="valueNote-helper" onChange={e => setValueNote(e.target.value)}/>
          </Field>
          <SaveRow label="Save" saving={extraSaving} done={extraDone}/>
        </form>
      </Section>
    </Page>);
}
