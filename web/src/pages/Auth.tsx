import { useCallback, useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router';
import { Button } from '../components/Button';
import { Checkbox } from '../components/Checkbox';
import { Field, Input, Select } from '../components/Field';
import { RadioCard } from '../components/Radio';
import { countries, nextSteps, roleOptions } from '../data/auth';
import { isEmail, isStrongPassword, passwordRules } from '../lib/validation';
import { initials, useSession } from '../session';
import { supabase } from '../lib/supabase';
import { ApiError, apiJson } from '../lib/apiClient';
import { createProfileFromSignup, type UserProfileDto } from '../api/userProfile';
import { setSessionToken } from '../lib/sessionToken';
import { signupProfileFromMetadata, type SignupProfileDetails } from '../lib/signupMetadata';
type Mode = 'login' | 'forgot' | 'reset' | 'signup' | 'verify';
type AuthRole = 'founder' | 'investor';
type Errors = Partial<Record<'email' | 'pw' | 'name' | 'org' | 'terms' | 'code' | 'form', string>>;
const modes: Record<string, Mode> = { '/login': 'login', '/forgot-password': 'forgot', '/reset-password': 'reset', '/signup': 'signup', '/verify': 'verify' };
const h1 = 'm-0 text-[40px] leading-[1.05] font-light tracking-[-.035em]';
const sub = 'mt-2.5 mb-0 text-[15px] leading-normal text-white/64';
const inlineLink = 'text-white underline underline-offset-3 hover:text-link-hover';
function PasswordInput({ invalid, ...p }: InputHTMLAttributes<HTMLInputElement> & {
    invalid?: boolean;
}) {
    const [show, setShow] = useState(false);
    return (<div className="relative">
      <Input {...p} invalid={invalid} type={show ? 'text' : 'password'} className="pr-16!"/>
      <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'} className="absolute top-1.5 right-1.5 h-9 rounded-ui px-2.5 text-[13px] text-white/72 transition-colors duration-200 ease-ui hover:bg-white/6 hover:text-white">
        {show ? 'Hide' : 'Show'}
      </button>
    </div>);
}
export default function Auth() {
    const { pathname, search } = useLocation();
    const [params] = useSearchParams();
    const navigate = useNavigate();
    const { logIn } = useSession();
    const mode = modes[pathname] ?? 'login';
    const paramRole = params.get('role');
    const [role, setRole] = useState<AuthRole>(paramRole === 'founder' ? 'founder' : 'investor');
    const [email, setEmail] = useState('');

    useEffect(() => {
        if (mode !== 'verify') return;

        try {
            const pending = sessionStorage.getItem('vennext_pending_signup');
            if (pending) {
                const details = JSON.parse(pending);
                if (details.email) setEmail(details.email);
            }
        } catch {
            setErrors({ form: 'Unable to restore signup details. Please register again.' });
        }
    }, [mode]);
    const [pw, setPw] = useState('');
    const [confirmPw, setConfirmPw] = useState('');
    const [name, setName] = useState('');
    const [org, setOrg] = useState('');
    const [country, setCountry] = useState(countries[0]);
    const [terms, setTerms] = useState(false);
    const [remember, setRemember] = useState(true);
    const [errors, setErrors] = useState<Errors>({});
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [verifyMessage, setVerifyMessage] = useState('Waiting for email confirmation...');
    const verificationStarted = useRef(false);
    const [route, setRoute] = useState(pathname + search);
    if (route !== pathname + search) {
        setRoute(pathname + search);
        setErrors({});
        setLoading(false);
        setSent(false);
        if (paramRole === 'founder' || paramRole === 'investor')
            setRole(paramRole);
        if (mode === 'verify') {
        }
    }
    const clear = (...keys: (keyof Errors)[]) => setErrors(e => ({ ...e, ...Object.fromEntries(keys.map(k => [k, undefined])) }));

    const enter = useCallback((profile: UserProfileDto) => {
        const roleByNumber: Record<number, 'founder' | 'investor' | 'admin'> = {
            0: 'founder',
            1: 'investor',
            2: 'admin',
        };
        const r = typeof profile.role === 'number'
            ? roleByNumber[profile.role]
            : String(profile.role).toLowerCase();

        if (r !== 'founder' && r !== 'investor' && r !== 'admin') {
            throw new Error('Your account has an unsupported role.');
        }
        const n = profile.fullName || profile.email.split('@')[0];
        logIn({
            name: n,
            initials: initials(n),
            org: profile.organization || '',
            role: r,
        });
        navigate(`/${r}`);
    }, [logIn, navigate]);

    const createBackendProfile = useCallback(async (accessToken: string, details: SignupProfileDetails) => {
        const profile = await createProfileFromSignup(accessToken, details);

        setSessionToken(accessToken);
        sessionStorage.removeItem('vennext_pending_signup');
        enter(profile);
    }, [enter]);

    const submitLogin = async (e: FormEvent) => {
        e.preventDefault();
        const er: Errors = {};
        if (!isEmail(email)) er.email = 'Enter a valid email address.';
        if (!pw) er.pw = 'Enter your password.';
        if (Object.keys(er).length) return setErrors(er);

        setLoading(true);
        setErrors({});
        try {
            const { data, error } = await supabase.auth.signInWithPassword({
                email: email.trim(),
                password: pw,
            });
            if (error) throw error;
            if (!data.session) throw new Error('Login succeeded but no session was returned.');

            let profile: UserProfileDto;
            try {
                profile = await apiJson<UserProfileDto>('/api/v1/Profiles/me', {
                    token: data.session.access_token,
                });
            } catch (error) {
                if (!(error instanceof ApiError) || error.status !== 404) throw error;
                profile = await createProfileFromSignup(
                    data.session.access_token,
                    data.session.user.user_metadata,
                );
            }

            setSessionToken(data.session.access_token);
            enter(profile);
        } catch (error) {
            setErrors({ form: error instanceof Error ? error.message : 'Unable to log in. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    const submitForgot = async (e: FormEvent) => {
        e.preventDefault();
        if (!isEmail(email)) return setErrors({ email: 'Enter a valid email address.' });

        setLoading(true);
        setErrors({});
        try {
            const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
                redirectTo: `${window.location.origin}/reset-password`,
            });
            if (error) throw error;
            setSent(true);
        } catch (error) {
            setErrors({ form: error instanceof Error ? error.message : 'Unable to send reset email.' });
        } finally {
            setLoading(false);
        }
    };

    const submitReset = async (e: FormEvent) => {
        e.preventDefault();

        const er: Errors = {};

        if (!isStrongPassword(pw)) {
            er.pw = "Password doesn't meet the rules.";
        }

        if (pw !== confirmPw) {
            er.form = 'Passwords do not match.';
        }

        if (Object.keys(er).length) {
            setErrors(er);
            return;
        }

        setLoading(true);
        setErrors({});

        try {
            const { error } = await supabase.auth.updateUser({
                password: pw,
            });

            if (error) throw error;

            await supabase.auth.signOut();
            setPw('');
            setConfirmPw('');
            navigate('/login');
        } catch (error) {
            setErrors({
                form: error instanceof Error
                    ? error.message
                    : 'Unable to update your password.',
            });
        } finally {
            setLoading(false);
        }
    };
    const submitSignup = async (e: FormEvent) => {
        e.preventDefault();
        const er: Errors = {};
        if (!name.trim()) er.name = 'Enter your name.';
        if (!org.trim()) er.org = role === 'founder' ? 'Enter your company name.' : 'Enter your fund or firm.';
        if (!isEmail(email)) er.email = 'Enter a valid work email.';
        if (!isStrongPassword(pw)) er.pw = "Password doesn't meet the rules.";
        if (!terms) er.terms = 'Please accept the terms to continue.';
        if (Object.keys(er).length) return setErrors(er);

        setLoading(true);
        setErrors({});
        try {
            const countryId = countries.indexOf(country) + 1;
            if (countryId < 1) throw new Error('Please select a valid country.');

            sessionStorage.setItem('vennext_pending_signup', JSON.stringify({
                name: name.trim(),
                email: email.trim(),
                org: org.trim(),
                role,
                countryId,
            }));

            const { data, error } = await supabase.auth.signUp({
                email: email.trim(),
                password: pw,
                options: {
                    emailRedirectTo: `${window.location.origin}/verify`,
                    data: {
                        full_name: name.trim(),
                        organization: org.trim(),
                        role,
                        country_id: countryId,
                    },
                },
            });

            if (error) throw error;

            const details: SignupProfileDetails = {
                fullName: name.trim(),
                organization: org.trim(),
                countryId,
                role,
            };

            if (data.session) {
                await createBackendProfile(data.session.access_token, details);
            } else {
                navigate('/verify');
            }
        } catch (error) {
            setErrors({ form: error instanceof Error ? error.message : 'Unable to create your account.' });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (mode !== 'verify') return;

        let cancelled = false;

        const finishVerification = async () => {
            try {
                const { data, error } = await supabase.auth.getSession();
                if (error) throw error;

                if (!data.session) {
                    setVerifyMessage('Check your email for a confirmation link from Supabase Auth. Delivery depends on the configured email provider; check your spam folder if it does not arrive.');
                    return;
                }

                if (verificationStarted.current) return;
                const details = signupProfileFromMetadata(data.session.user.user_metadata);
                verificationStarted.current = true;

                await createBackendProfile(data.session.access_token, details);
            } catch (error) {
                if (!cancelled) {
                    setErrors({
                        form: error instanceof Error
                            ? error.message
                            : 'Email confirmation failed. Please try again.',
                    });
                    setVerifyMessage('We could not complete your account setup.');
                }
            }
        };

        void finishVerification();

        return () => {
            cancelled = true;
        };
    }, [createBackendProfile, mode]);

    const emailField = (label: string) => (<Field label={label} htmlFor="email" error={errors.email}>
      <Input id="email" type="email" autoComplete="email" placeholder="name@company.com" value={email} invalid={!!errors.email} onChange={e => {
            setEmail(e.target.value);
            clear('email', 'form');
        }}/>
    </Field>);
    const withAside = mode === 'signup' || mode === 'verify';
    const next = nextSteps[role];
    return (<main className={`grid flex-1 items-start justify-center gap-x-18 gap-y-12 px-[4vw] pt-18 pb-24 max-[900px]:grid-cols-[minmax(0,440px)] ${withAside ? 'grid-cols-[minmax(0,440px)_minmax(0,340px)]' : 'grid-cols-[minmax(0,400px)]'}`}>
      {mode === 'login' && (<form onSubmit={submitLogin} noValidate className="flex w-full flex-col gap-5">
          <div>
            <h1 className={h1}>Log in</h1>
            <p className={sub}>Welcome back. Use the email you registered with.</p>
          </div>
          {errors.form && (<div role="alert" className="rounded-ui border border-danger/50 bg-danger/8 px-3.5 py-3 text-sm leading-normal">
              {errors.form}
            </div>)}
          {emailField('Email')}
          <Field label="Password" htmlFor="password" error={errors.pw} action={<Link to="/forgot-password" className="text-[13px] text-white/72 underline underline-offset-3 hover:text-link-hover">
                Forgot password?
              </Link>}>
            <PasswordInput id="password" autoComplete="current-password" value={pw} invalid={!!errors.pw} onChange={e => {
                setPw(e.target.value);
                clear('pw', 'form');
            }}/>
          </Field>
          <Checkbox checked={remember} onChange={e => setRemember(e.target.checked)} className="min-h-8 items-center! self-start">
            Keep me logged in on this device
          </Checkbox>
          <Button type="submit" loading={loading} loadingLabel="Logging inâ€¦">Log in</Button>
          <p className="mt-2 mb-0 border-t border-white/8 pt-5 text-sm text-white/64">
            New to VenNext? <Link to="/signup" className={inlineLink}>Create an account</Link>
          </p>
        </form>)}

      {mode === 'forgot' && !sent && (<form onSubmit={submitForgot} noValidate className="flex w-full flex-col gap-5">
          <div>
            <h1 className={h1}>Reset password</h1>
            <p className={sub}>We'll email you a link to set a new password.</p>
          </div>
          {emailField('Email')}
          <Button type="submit" loading={loading} loadingLabel="Sendingâ€¦">Send reset link</Button>
          <Link to="/login" className="self-start text-sm text-white/80 hover:text-link-hover">â€¹ Back to log in</Link>
        </form>)}

      {mode === 'forgot' && sent && (<div role="status" className="flex w-full flex-col gap-4">
          <h1 className={h1}>Check your email</h1>
          <p className="m-0 text-[15px] leading-[1.55] text-white/80">
            If an account exists for <span className="text-white">{email}</span>, a reset link is on its way. It expires in 30 minutes.
          </p>
          <p className="m-0 text-sm text-white/58">
            Nothing after a few minutes? Check spam, or{' '}
            <button type="button" onClick={() => setSent(false)} className={inlineLink}>try another email</button>.
          </p>
          <Button to="/login" variant="secondary" className="mt-2">Back to log in</Button>
        </div>)}

      {mode === 'reset' && (<form onSubmit={submitReset} noValidate className="flex w-full flex-col gap-5">
          <div>
            <h1 className={h1}>Choose a new password</h1>
            <p className={sub}>Enter and confirm your new password.</p>
          </div>
          {errors.form && (<div role="alert" className="rounded-ui border border-danger/50 bg-danger/8 px-3.5 py-3 text-sm leading-normal">{errors.form}</div>)}
          <Field label="New password" htmlFor="new-password" error={errors.pw}>
            <PasswordInput id="new-password" autoComplete="new-password" value={pw} invalid={!!errors.pw} onChange={e => {
                setPw(e.target.value);
                clear('pw', 'form');
            }}/>
          </Field>
          <Field label="Confirm new password" htmlFor="confirm-password">
            <PasswordInput id="confirm-password" autoComplete="new-password" value={confirmPw} onChange={e => {
                setConfirmPw(e.target.value);
                clear('form');
            }}/>
          </Field>
          <Button type="submit" loading={loading} loadingLabel="Updating password...">Update password</Button>
        </form>)}
      {mode === 'signup' && (<form onSubmit={submitSignup} noValidate className="flex w-full flex-col gap-5">
          <div>
            <h1 className={h1}>Create an account</h1>
            <p className={sub}>Free for founders and investors.</p>
          </div>
          <fieldset className="m-0 flex flex-col gap-2 border-0 p-0">
            <legend className="mb-2 p-0 text-sm font-medium">I'm joining as</legend>
            <div className="grid grid-cols-2 gap-2">
              {roleOptions.map(r => (<RadioCard key={r.value} name="role" value={r.value} label={r.label} hint={r.hint} checked={role === r.value} onChange={() => setRole(r.value)}/>))}
            </div>
          </fieldset>
          <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-4">
            <Field label="Full name" htmlFor="name" error={errors.name}>
              <Input id="name" autoComplete="name" value={name} invalid={!!errors.name} onChange={e => { setName(e.target.value); clear('name'); }}/>
            </Field>
            <Field label={role === 'founder' ? 'Company name' : 'Fund or firm'} htmlFor="org" error={errors.org}>
              <Input id="org" autoComplete="organization" value={org} invalid={!!errors.org} onChange={e => { setOrg(e.target.value); clear('org'); }}/>
            </Field>
          </div>
          {emailField('Work email')}
          <Field label="Country" htmlFor="country">
            <Select id="country" value={country} onChange={e => setCountry(e.target.value)}>
              {countries.map(c => <option key={c}>{c}</option>)}
            </Select>
          </Field>
          <Field label="Password" htmlFor="password">
            <PasswordInput id="password" autoComplete="new-password" aria-describedby="pw-rules" value={pw} invalid={!!errors.pw} onChange={e => {
                setPw(e.target.value);
                clear('pw');
            }}/>
            <ul id="pw-rules" className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1 p-0 text-[13px]">
              {passwordRules(pw).map(r => (<li key={r.label} className={`flex items-center gap-1.5 ${r.ok ? 'text-white' : errors.pw ? 'text-danger' : 'text-white/58'}`}>
                  <span aria-hidden>{r.ok ? 'âœ“' : 'آ·'}</span>
                  {r.label}
                  <span className="sr-only">{r.ok ? ' (met)' : ' (not met)'}</span>
                </li>))}
            </ul>
            {errors.pw && <p className="sr-only" role="alert">{errors.pw}</p>}
          </Field>
          <div className="flex flex-col gap-2">
            <Checkbox checked={terms} invalid={!!errors.terms} aria-describedby={errors.terms ? 'terms-error' : undefined} onChange={e => {
                setTerms(e.target.checked);
                clear('terms');
            }}>
              I agree to the <a href="#" className={inlineLink}>terms</a> and <a href="#" className={inlineLink}>privacy policy</a>. VenNext doesn't process payments or sign agreements.
            </Checkbox>
            {errors.terms && <p id="terms-error" className="m-0 text-[13px] text-danger">{errors.terms}</p>}
          </div>
          <Button type="submit" loading={loading} loadingLabel="Creating accountâ€¦">Create account</Button>
          <p className="mt-2 mb-0 border-t border-white/8 pt-5 text-sm text-white/64">
            Already have an account? <Link to="/login" className={inlineLink}>Log in</Link>
          </p>
        </form>)}

      {mode === 'verify' && (<div className="flex w-full max-w-100 flex-col gap-5">
          <div>
            <div className="text-[13px] text-white/58">Step 2 of 3</div>
            <h1 className={`${h1} mt-2!`}>Verify your email</h1>
            <p className={sub}>
              {verifyMessage}
            </p>
            {email && <p className="mt-3 text-sm text-white">Email: {email}</p>}
          </div>
          {errors.form && (<div role="alert" className="rounded-ui border border-danger/50 bg-danger/8 px-3.5 py-3 text-sm leading-normal">{errors.form}</div>)}
          <Button to="/login" variant="secondary">Back to log in</Button>
        </div>)}

      {withAside && (<aside aria-label="What happens next" className="w-full pt-2">
          <h2 className="m-0 mb-1 text-[15px] font-medium">What happens next</h2>
          <p className="m-0 mb-5 text-[13px] text-white/58">{next.note}</p>
          <ol className="m-0 list-none border-t border-white/10 p-0">
            {next.steps.map((s, i) => {
                const current = mode === 'verify' && i === 0;
                return (<li key={s.t} aria-current={current ? 'step' : undefined} className="grid grid-cols-[28px_1fr] gap-3 border-b border-white/10 py-4">
                  <span className={`grid size-6 place-items-center rounded-full border text-xs ${current ? 'border-blue-300 bg-blue-400/18' : 'border-white/20'}`}>{i + 1}</span>
                  <span>
                    <span className="block text-sm">{s.t}</span>
                    <span className="mt-1 block text-[13px] leading-normal text-white/58">{s.d}</span>
                  </span>
                </li>);
            })}
          </ol>
        </aside>)}
    </main>);
}








