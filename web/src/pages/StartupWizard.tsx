import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router';
import { Button } from '../components/Button';
import { CheckGroup } from '../components/Checkbox';
import { DatePicker } from '../components/DatePicker';
import { Field, Input, MoneyInput, Select, Textarea } from '../components/Field';
import { RadioCard } from '../components/Radio';
import { Status } from '../components/Status';
import { Fade } from '../components/ui';
import { countries } from '../data/auth';
import { partnershipOptions, stageOptions, valueOptions } from '../data/investorProfile';
import { canvasFields, emptyDraft, finFields, investorTypeOptions, planFields, signedFin, statusOptions, type ProfileStatus, type StartupDraft, type TeamMember, } from '../data/startupDraft';
import { industries } from '../data/startups';
import { thisMonth } from '../lib/date';
import { focusFirst } from '../lib/form';
import { DESCRIPTION_MAX, formSteps, isStepComplete, steps, validateStep, type StepId } from '../lib/startupDraft';
import { useApiState } from '../lib/useApi';
import { createStartup, getStartupDraft, updateStartup, submitStartupForReview, startupDraftToRequest } from '../api/startupMutations';
import { registerFileAsset } from '../api/profiles';
import { getOwnedFileUrl } from '../api/investorProfile';
import { MAX_PDF_BYTES, MAX_IMAGE_BYTES, IMAGE_TYPES, uploadPrivateFile } from '../lib/privateStorage';
import { useSession } from '../session';
import { H2, Page } from './dashboard/parts';
type Errors = Record<string, string | undefined>;
type StrKey =
    | 'name'
    | 'industry'
    | 'founded'
    | 'city'
    | 'country'
    | 'website'
    | 'description'
    | 'stage'
    | 'employees'
    | 'current'
    | 'problem'
    | 'solution'
    | 'market'
    | 'model'
    | 'users'
    | 'growth'
    | 'purpose'
    | 'investorType'
    | 'equity'
    | 'duration'
    | 'terms';
const mb = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
const profileStatus: Record<ProfileStatus, {
    tone: 'pending' | 'active';
    label: string;
}> = {
    draft: { tone: 'pending', label: 'Draft' },
    'in-review': { tone: 'pending', label: 'In review' },
    'changes-requested': { tone: 'pending', label: 'Changes requested' },
    rejected: { tone: 'pending', label: 'Rejected' },
    published: { tone: 'active', label: 'Published' },
};
function FileButton({ id, accept, error, helperId, onChange, children }: {
    id: string;
    accept: string;
    error?: string;
    helperId: string;
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    children: ReactNode;
}) {
    return (<label className="inline-flex h-10 cursor-pointer items-center rounded-ui border border-white/20 px-4 text-sm transition-colors duration-200 ease-ui hover:bg-white/6 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-blue-300">
      {children}
      <input id={id} type="file" accept={accept} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-error` : helperId} onChange={onChange} className="sr-only"/>
    </label>);
}
const Row = ({ children }: {
    children: ReactNode;
}) => <div className="grid grid-cols-2 items-start gap-4 max-[900px]:grid-cols-1">{children}</div>;
const linkBtn = 'tap text-sm text-white/80 underline underline-offset-3 hover:text-link-hover';
export default function StartupWizard({ isNew = false }: {
    isNew?: boolean;
}) {
    const { data: initial, error, loading } = useApiState(
        async () => (isNew ? undefined : await getStartupDraft()) ?? emptyDraft,
        [isNew],
    );
    if (error)
        return <Page><p role="alert" className="text-sm text-danger">Unable to load your startup draft: {error.message}</p></Page>;
    return initial ? <Wizard initial={initial} isNew={isNew}/> : <Page>{loading ? <p className="text-sm text-white/64">Loading startup draft…</p> : null}</Page>;
}
function Wizard({ initial, isNew }: {
    initial: StartupDraft;
    isNew: boolean;
}) {
    const { user } = useSession();
    const [params, setParams] = useSearchParams();
    const step: StepId = steps.find(s => s.id === params.get('step'))?.id ?? 'company';
    const idx = steps.findIndex(s => s.id === step);
    const [d, setD] = useState<StartupDraft>(initial);
    const [logo, setLogo] = useState<string | null>(initial.logoUrl ?? null);
    const [startupId, setStartupId] = useState<string | null>(initial.id ?? null);
    const [logoFileId, setLogoFileId] = useState<string | null>(initial.logoFileId ?? null);
    const [deckFileId, setDeckFileId] = useState<string | null>(initial.deckFileId ?? null);
    const [logoUploading, setLogoUploading] = useState(false);
    const [deckUploading, setDeckUploading] = useState(false);
    const [errors, setErrors] = useState<Errors>({});
    const [formError, setFormError] = useState('');
    const [draftSaving, setDraftSaving] = useState(false);
    const [submitSaving, setSubmitSaving] = useState(false);
    const [draftDone, setDraftDone] = useState('');
    const [submitDone, setSubmitDone] = useState('');
    useEffect(() => () => { if (logo)
        URL.revokeObjectURL(logo); }, [logo]);
    useEffect(() => {
        if (!initial.logoFileId || initial.logoUrl)
            return;
        let live = true;
        void getOwnedFileUrl(initial.logoFileId)
            .then(url => { if (live) setLogo(url); })
            .catch(error => { if (live) setErrors(current => ({
                ...current,
                logo: error instanceof Error ? error.message : 'Unable to load the startup logo.',
            })); });
        return () => { live = false; };
    }, [initial.logoFileId, initial.logoUrl]);
    const shown = useRef(step);
    useEffect(() => {
        if (shown.current === step)
            return;
        shown.current = step;
        document.getElementById('step-h')?.focus();
    }, [step]);
    useEffect(() => {
        const list = document.getElementById('step-list'), cur = list?.querySelector<HTMLElement>('[aria-current]');
        if (list && cur)
            list.scrollLeft = cur.offsetLeft - (list.clientWidth - cur.offsetWidth) / 2;
    }, [step]);
    const done = formSteps.filter(s => isStepComplete(s.id, d));
    const clear = (...keys: string[]) => setErrors(e => ({ ...e, ...Object.fromEntries(keys.map(k => [k, undefined])) }));
    const update = (patch: Partial<StartupDraft>, ...errKeys: string[]) => {
        setD(x => ({ ...x, ...patch }));
        clear(...errKeys, ...Object.keys(patch));
        setFormError('');
        setDraftDone('');
    };
    const go = (id: StepId) => {
        setParams({ step: id });
        setErrors({});
        setFormError('');
        setDraftDone('');
        window.scrollTo(0, 0);
    };
    const next = (e: FormEvent) => {
        e.preventDefault();
        if (step === 'submit')
            return submitForReview();
        const er = validateStep(step, d);
        setErrors(er);
        if (Object.keys(er).length)
            return focusFirst(Object.keys(er));
        go(steps[idx + 1].id);
    };
    const submitForReview = () => {
        const missing = formSteps.filter(s => !isStepComplete(s.id, d));
        if (missing.length) {
            setFormError(`Complete ${missing.length === 1 ? 'this step' : `these ${missing.length} steps`} before you submit: ${missing.map(s => s.label).join(', ')}.`);
            return;
        }
        setFormError('');
        setSubmitSaving(true);
        setSubmitDone('');
        void saveDraft(true).catch(error => setFormError(error instanceof Error ? error.message : 'Unable to submit.'))
            .finally(() => setSubmitSaving(false));
    };

    const saveDraft = async (submit = false) => {
        setDraftSaving(true);
        setDraftDone('');
        setFormError('');
        try {
            if (logoUploading || deckUploading)
                throw new Error('Wait for file uploads to finish before saving.');
            if (logo && !logoFileId)
                throw new Error('The logo upload did not finish. Choose the logo again before saving.');
            if (d.deck && !deckFileId)
                throw new Error('The pitch deck upload did not finish. Choose the deck again before saving.');
            const body = await startupDraftToRequest({
                ...d,
                logoFileId,
                deckFileId,
            }, !startupId);
            let saved: { id: string };
            if (startupId) {
                saved = await updateStartup(startupId, body);
            } else {
                saved = await createStartup(body);
                setStartupId(saved.id);
            }
            if (submit) {
                await submitStartupForReview(saved.id);
            }
            const persisted = await getStartupDraft();
            if (!persisted || persisted.id !== saved.id || persisted.name !== d.name)
                throw new Error('The server did not confirm the saved startup profile.');
            setD(persisted);
            setLogoFileId(persisted.logoFileId ?? null);
            setDeckFileId(persisted.deckFileId ?? null);
            if (submit) {
                if (persisted.status !== 'in-review')
                    throw new Error('The server did not confirm submission for review.');
                setSubmitDone('Submitted for review. An admin will check your profile before investors can see it.');
            } else {
                setDraftDone('Draft saved.');
            }
        } finally {
            setDraftSaving(false);
        }
    };
    const pickLogo = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file)
            return;
        if (!(IMAGE_TYPES as readonly string[]).includes(file.type))
            return setErrors(x => ({ ...x, logo: 'Choose a JPG, PNG or WebP image.' }));
        if (file.size > MAX_IMAGE_BYTES)
            return setErrors(x => ({ ...x, logo: 'Choose an image under 2 MB.' }));
        clear('logo');
        setLogo(URL.createObjectURL(file));
        setLogoUploading(true);
        void uploadPrivateFile(file, 'startups')
            .then(upload => registerFileAsset({
                path: upload.path,
                originalName: upload.originalName,
                contentType: upload.contentType,
                sizeBytes: upload.sizeBytes,
            }).then((asset: any) => setLogoFileId(asset.id)))
            .catch(error => setErrors(x => ({
                ...x,
                logo: error instanceof Error ? error.message : 'Unable to upload the logo.',
            })))
            .finally(() => setLogoUploading(false));
    };
    const pickDeck = (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file)
            return;
        if (file.type !== 'application/pdf')
            return setErrors(x => ({ ...x, deck: 'Choose a PDF file.' }));
        if (file.size > MAX_PDF_BYTES)
            return setErrors(x => ({ ...x, deck: 'Choose a PDF under 20 MB.' }));
        update({ deck: { name: file.name, size: mb(file.size) } });
        setDeckUploading(true);
        void uploadPrivateFile(file, 'startups')
            .then(upload => registerFileAsset({
                path: upload.path,
                originalName: upload.originalName,
                contentType: upload.contentType,
                sizeBytes: upload.sizeBytes,
            }))
            .then((asset: any) => setDeckFileId(asset.id))
            .catch(error => setErrors(x => ({
                ...x,
                deck: error instanceof Error ? error.message : 'Unable to upload the pitch deck.',
            })))
            .finally(() => setDeckUploading(false));
    };
    const describedBy = (id: string, helper?: ReactNode) => (errors[id] ? `${id}-error` : helper ? `${id}-helper` : undefined);
    const text = (id: StrKey, label: string, p: {
        helper?: string;
        placeholder?: string;
        inputMode?: 'numeric' | 'decimal' | 'url';
    } = {}) => (<Field label={label} htmlFor={id} error={errors[id]} helper={p.helper}>
      <Input id={id} inputMode={p.inputMode} placeholder={p.placeholder} value={d[id]} invalid={!!errors[id]} onChange={e => update({ [id]: e.target.value })}/>
    </Field>);
    const area = (id: string, label: string, value: string, onChange: (v: string) => void, rows = 3, helper?: string) => (<Field key={id} label={label} htmlFor={id} error={errors[id]} helper={helper}>
      <Textarea id={id} rows={rows} value={value} invalid={!!errors[id]} aria-describedby={describedBy(id, helper)} onChange={e => onChange(e.target.value)}/>
    </Field>);
    const select = (id: StrKey, label: string, options: readonly string[]) => (<Field label={label} htmlFor={id} error={errors[id]}>
      <Select id={id} value={d[id]} invalid={!!errors[id]} aria-describedby={describedBy(id)} onChange={e => update({ [id]: e.target.value })}>
        <option value="">Choose…</option>
        {options.map(o => <option key={o}>{o}</option>)}
      </Select>
    </Field>);
    const editMember = (i: number, k: keyof TeamMember, v: string) => update({ team: d.team.map((m, j) => (j === i ? { ...m, [k]: v } : m)) }, `team-${i}-${k}`);
    const addMember = () => {
        update({ team: [...d.team, { name: '', role: '', experience: '' }] }, 'add-member');
        requestAnimationFrame(() => document.getElementById(`team-${d.team.length}-name`)?.focus());
    };
    const removeMember = (i: number) => {
        update({ team: d.team.filter((_, j) => j !== i) });
        setErrors(e => Object.fromEntries(Object.entries(e).filter(([k]) => !k.startsWith('team-'))));
        document.getElementById('add-member')?.focus();
    };
    const body: Record<StepId, ReactNode> = {
        company: (<>
        <div className="flex flex-col gap-2">
          <span className="text-sm">Logo</span>
          <div className="flex items-center gap-4">
            {logo
                ? <img src={logo} alt="Startup logo" className="size-16 rounded-ui object-cover"/>
                : <span aria-hidden className="grid size-16 place-items-center rounded-ui border border-white/14 bg-ink-800 text-2xl font-light">{d.name.trim()[0]?.toUpperCase() ?? '–'}</span>}
            <FileButton id="logo" accept={IMAGE_TYPES.join(',')} error={errors.logo} helperId="logo-helper" onChange={pickLogo}>
              {logo ? 'Replace logo' : 'Upload logo'}
            </FileButton>
            {logo && <button type="button" onClick={() => { setLogo(null); setLogoFileId(null); setDraftDone(''); }} className={linkBtn}>Remove</button>}
          </div>
          {errors.logo
                ? <p id="logo-error" role="alert" className="text-[13px] text-danger">{errors.logo}</p>
                : <p id="logo-helper" className="text-[13px] text-white/58">Optional. JPG, PNG or WebP, up to 2 MB.</p>}
        </div>
        {text('name', 'Startup name')}
        <Row>{select('industry', 'Industry', industries)}{select('stage', 'Business stage', stageOptions)}</Row>
        <Row>
          <Field label="Founded" htmlFor="founded" error={errors.founded}>
            <DatePicker id="founded" mode="month" max={thisMonth()} value={d.founded} invalid={!!errors.founded} describedBy={describedBy('founded')} onChange={v => update({ founded: v })}/>
          </Field>
          {text('employees', 'Number of employees', { inputMode: 'numeric' })}
        </Row>
        <Row>{text('city', 'City')}{select('country', 'Country', countries)}</Row>
        <Row>{text('website', 'Website', { helper: 'Optional.', placeholder: 'qafla.sa', inputMode: 'url' })}{select('current', 'Current status', statusOptions)}</Row>
        {area('description', 'Description', d.description, v => update({ description: v }), 4, `${d.description.length} / ${DESCRIPTION_MAX} characters`)}
      </>),
        problem: (<>
        {area('problem', 'Problem', d.problem, v => update({ problem: v }))}
        {area('solution', 'Solution', d.solution, v => update({ solution: v }))}
        {area('market', 'Target market', d.market, v => update({ market: v }))}
        {area('model', 'Business model', d.model, v => update({ model: v }), 2, 'How you make money, in one or two sentences.')}
        <Row>
          {text('users', 'Number of users', { helper: 'Optional. Active users or customers.', inputMode: 'numeric' })}
          {text('growth', 'Growth, last 6 months (%)', { helper: 'Optional.', inputMode: 'decimal' })}
        </Row>
      </>),
        team: (<>
        <p className="text-sm leading-normal text-white/64">Team members appear on your profile. They don’t need an account.</p>
        {d.team.length ? (<ul className="flex flex-col">
            {d.team.map((m, i) => (<li key={i} className="flex flex-col gap-4 border-b border-white/12 py-5 first:pt-0">
                <Row>
                  <Field label="Name" htmlFor={`team-${i}-name`} error={errors[`team-${i}-name`]}>
                    <Input id={`team-${i}-name`} value={m.name} invalid={!!errors[`team-${i}-name`]} onChange={e => editMember(i, 'name', e.target.value)}/>
                  </Field>
                  <Field label="Role" htmlFor={`team-${i}-role`} error={errors[`team-${i}-role`]}>
                    <Input id={`team-${i}-role`} value={m.role} invalid={!!errors[`team-${i}-role`]} onChange={e => editMember(i, 'role', e.target.value)}/>
                  </Field>
                </Row>
                {area(`team-${i}-experience`, 'Experience', m.experience, v => editMember(i, 'experience', v), 2, 'Optional.')}
                <button type="button" onClick={() => removeMember(i)} aria-label={`Remove ${m.name || `team member ${i + 1}`}`} className={`self-start ${linkBtn}`}>
                  Remove
                </button>
              </li>))}
          </ul>) : (<p className="text-sm text-white/64">No team members yet.</p>)}
        <button id="add-member" type="button" onClick={addMember} aria-describedby={errors['add-member'] ? 'add-member-error' : undefined} className="tap self-start border-b border-white/20 text-[13px] transition-colors duration-200 ease-ui hover:text-link-hover">
          + Add team member
        </button>
        {errors['add-member'] && <p id="add-member-error" role="alert" className="text-[13px] text-danger">{errors['add-member']}</p>}
      </>),
        canvas: (<div className="grid grid-cols-2 items-start gap-4 max-[900px]:grid-cols-1">
        {canvasFields.map(([k, label]) => area(`canvas-${k}`, label, d.canvas[k], v => update({ canvas: { ...d.canvas, [k]: v } }, `canvas-${k}`), 3))}
      </div>),
        plan: <>{planFields.map(([k, label]) => area(`plan-${k}`, label, d.plan[k], v => update({ plan: { ...d.plan, [k]: v } }, `plan-${k}`), 3))}</>,
        financials: (<>
        <p className="text-sm leading-normal text-white/64">Whole US dollars. Use 0 when a figure doesn’t apply yet.</p>
        <div className="grid grid-cols-2 items-start gap-4 max-[900px]:grid-cols-1">
          {finFields.map(([k, label]) => (<Field key={k} label={label} htmlFor={`fin-${k}`} error={errors[`fin-${k}`]} helper={signedFin.includes(k) ? 'Use a minus sign for a loss.' : undefined}>
              <Input id={`fin-${k}`} inputMode="decimal" value={d.fin[k]} invalid={!!errors[`fin-${k}`]} onChange={e => update({ fin: { ...d.fin, [k]: e.target.value } }, `fin-${k}`)}/>
            </Field>))}
        </div>
      </>),
        terms: (<>
        <h3 className="text-lg">Investment requirements</h3>
        <Field label="Amount you are raising (USD)" htmlFor="required" error={errors.required}>
          <MoneyInput id="required" value={d.required} invalid={!!errors.required} onChange={n => update({ required: n }, 'minTicket')}/>
        </Field>
        <Row>
          <Field label="Smallest ticket (USD)" htmlFor="minTicket" error={errors.minTicket}>
            <MoneyInput id="minTicket" value={d.minTicket} invalid={!!errors.minTicket} onChange={n => update({ minTicket: n }, 'maxTicket')}/>
          </Field>
          <Field label="Largest ticket (USD)" htmlFor="maxTicket" error={errors.maxTicket}>
            <MoneyInput id="maxTicket" value={d.maxTicket} invalid={!!errors.maxTicket} onChange={n => update({ maxTicket: n })}/>
          </Field>
        </Row>
        {area('purpose', 'Funding purpose', d.purpose, v => update({ purpose: v }), 2)}
        {select('investorType', 'Preferred investor type', investorTypeOptions)}
        <CheckGroup id="expertise" legend="Preferred investor expertise (optional)" options={valueOptions} value={d.expertise} onChange={v => update({ expertise: v })}/>

        <h3 className="mt-4 border-t border-white/12 pt-6 text-lg">Preferred terms</h3>
        <fieldset id="partnership" className="flex flex-col gap-3">
          <legend className="mb-2 text-sm">Partnership type</legend>
          <div className="grid grid-cols-2 gap-3 max-[900px]:grid-cols-1">
            {partnershipOptions.map(o => (<RadioCard key={o} name="partnership" label={o} checked={d.partnership === o} aria-describedby={errors.partnership ? 'partnership-error' : undefined} onChange={() => update({ partnership: o }, 'equity', 'duration')}/>))}
          </div>
          {errors.partnership && <p id="partnership-error" role="alert" className="text-[13px] text-danger">{errors.partnership}</p>}
        </fieldset>
        {d.partnership === 'Equity' && text('equity', 'Equity offered, up to (%)', { inputMode: 'decimal' })}
        {(d.partnership === 'Revenue share' || d.partnership === 'Temporary partnership') && text('duration', 'Duration (months)', { inputMode: 'numeric' })}
        {area('terms', 'Other terms', d.terms, v => update({ terms: v }), 2, 'Optional. For example a board seat or reporting rights.')}
      </>),
        submit: (<>
        <div className="flex flex-col gap-2">
          <span className="text-sm">Pitch deck</span>
          <div className="flex flex-wrap items-center gap-4">
            {d.deck && (<span className="flex items-center gap-3 text-sm">
                <span className="rounded-badge border border-white/20 px-1.5 py-1 font-mono text-[11px] tracking-[.1em] text-white/64">PDF</span>
                {d.deck.name}
                <span className="text-white/64">{d.deck.size}</span>
              </span>)}
            <FileButton id="deck" accept="application/pdf" error={errors.deck} helperId="deck-helper" onChange={pickDeck}>
              {d.deck ? 'Replace deck' : 'Upload pitch deck'}
            </FileButton>
            {d.deck && <button type="button" onClick={() => update({ deck: null })} className={linkBtn}>Remove</button>}
          </div>
          {errors.deck
                ? <p id="deck-error" role="alert" className="text-[13px] text-danger">{errors.deck}</p>
                : <p id="deck-helper" className="text-[13px] text-white/58">Optional. PDF, up to 20 MB. Your structured profile is what investors see first.</p>}
        </div>

        <div>
          <h3 className="text-lg">Before you submit</h3>
          <ul className="mt-3 border-t border-white/12">
            {formSteps.map(s => {
                const ok = isStepComplete(s.id, d);
                return (<li key={s.id} className="flex items-center justify-between gap-4 border-b border-white/12 py-3 text-sm">
                  <span>{s.label}</span>
                  <span className="flex items-center gap-4">
                    <Status tone={ok ? 'neutral' : 'pending'}>{ok ? 'Complete' : 'Incomplete'}</Status>
                    <button type="button" onClick={() => go(s.id)} aria-label={`${ok ? 'Edit' : 'Finish'} ${s.label}`} className={linkBtn}>{ok ? 'Edit' : 'Finish'}</button>
                  </span>
                </li>);
            })}
          </ul>
        </div>
        <p className="text-sm leading-normal text-white/64">An admin reviews every startup before it is published to investors. You’ll get a notification when it’s approved or if changes are needed.</p>
        {formError && <p role="alert" className="text-sm text-danger">{formError}</p>}
      </>),
    };
    const st = profileStatus[d.status];
    return (<Page>
      <header className="flex flex-wrap items-end justify-between gap-6 border-b border-white/20 pb-7">
        <div>
          <div className="text-[13px] text-white/64">{[user?.name, d.name.trim() || 'New startup'].filter(Boolean).join(' · ')}</div>
          <h1 className="mt-3 text-5xl leading-[1.05] font-light tracking-[-.025em]">{isNew ? 'Create your startup profile' : 'Startup profile'}</h1>
        </div>
        <div className="flex flex-col items-end gap-2 max-[900px]:items-start">
          <Status tone={st.tone}>{st.label}</Status>
          <p aria-live="polite" className="text-[13px] text-white/64">{done.length} of {formSteps.length} steps complete</p>
          {!isNew && <Link to="/founder/startup/new" className="tap text-[13px] text-white/80 underline underline-offset-3 hover:text-link-hover">Add another startup</Link>}
        </div>
      </header>

      <div className="grid grid-cols-[240px_minmax(0,640px)] gap-x-14 gap-y-8 pt-10 max-[900px]:grid-cols-1">
        <nav aria-label="Profile steps" className="sticky top-6 self-start max-[900px]:static">
          <ol id="step-list" className="relative flex flex-col gap-0.5 max-[900px]:-m-1.5 max-[900px]:flex-row max-[900px]:overflow-x-auto max-[900px]:p-1.5">
            {steps.map((s, i) => {
            const ok = s.id !== 'submit' && isStepComplete(s.id, d);
            return (<li key={s.id} className="max-[900px]:shrink-0">
                  <button type="button" onClick={() => go(s.id)} aria-current={s.id === step ? 'step' : undefined} className={`flex w-full items-start gap-3 rounded-ui px-3 py-2.5 text-left max-[900px]:w-auto max-[900px]:whitespace-nowrap transition-colors duration-200 ease-ui ${s.id === step ? 'bg-white/8' : 'hover:bg-white/6'}`}>
                    <span className="tabular w-4 shrink-0 text-[13px] leading-5 text-white/64">{i + 1}</span>
                    <span className="flex flex-col gap-1">
                      <span className="text-sm leading-5">{s.label}</span>
                      {s.id !== 'submit' && <Status tone={ok ? 'neutral' : 'pending'}>{ok ? 'Complete' : 'Incomplete'}</Status>}
                    </span>
                  </button>
                </li>);
        })}
          </ol>
        </nav>

        <form onSubmit={next} noValidate aria-labelledby="step-h" className="flex flex-col gap-5">
          <div>
            <div className="text-[13px] text-white/64">Step {idx + 1} of {steps.length}</div>
            <H2 id="step-h" tabIndex={-1} className="mt-2 text-[28px]">{steps[idx].label}</H2>
          </div>

          {body[step]}

          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-white/12 pt-6">
            {step !== 'submit'
            ? <Button type="submit" size="md">Continue</Button>
            : d.status !== 'in-review' && <Button type="submit" size="md" loading={submitSaving} loadingLabel="Submitting…">Submit for review</Button>}
            <Button variant="secondary" size="md" loading={draftSaving} loadingLabel="Saving…" onClick={() => void saveDraft().catch(error => setFormError(error instanceof Error ? error.message : 'Unable to save the draft.'))}>Save draft</Button>
            {idx > 0 && <Button variant="secondary" size="md" onClick={() => go(steps[idx - 1].id)}>Back</Button>}
            <p role="status" className="text-sm text-white/80"><Fade key={submitDone || draftDone}>{submitDone || draftDone}</Fade></p>
          </div>
        </form>
      </div>
    </Page>);
}
