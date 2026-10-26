import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ChevronRight } from 'lucide-react'
import Globe from '../components/Globe'
import { startups } from '../data/startups'
import { money } from '../lib/format'

const open = startups.slice(0, 6)

const glass = 'border border-white/16 bg-[rgba(10,18,32,.72)] shadow-[0_20px_50px_rgba(0,0,0,.35)] backdrop-blur-[18px] backdrop-saturate-[1.4]'
const gradient = 'bg-[radial-gradient(90%_80%_at_70%_0%,#4a8fd6_0%,#24589a_35%,#0f2a4d_70%,#081526_100%)]'
const display = 'font-light text-[length:clamp(36px,3.8vw,56px)] leading-[1.04] tracking-[-.035em]'

/** Home CTA: 52px (lg) or 44px (md), primary white or secondary translucent. */
function Cta({ to, children, secondary, md, arrow = true }: { to: string; children: ReactNode; secondary?: boolean; md?: boolean; arrow?: boolean }) {
  const size = md ? 'h-11 px-5 text-sm' : 'h-13 px-6 text-base'
  const look = secondary
    ? 'border border-white/22 bg-[rgba(5,8,15,.4)] text-white hover:border-white/40 hover:bg-white/8'
    : 'bg-white font-medium text-ink-900 hover:bg-blue-100'
  return (
    <Link to={to} className={`pointer-events-auto inline-flex items-center gap-2.5 rounded-ui transition-colors duration-200 ease-ui ${size} ${look}`}>
      {children}
      {arrow && <span aria-hidden>›</span>}
    </Link>
  )
}

function StepLabel({ n, children }: { n: string; children: ReactNode }) {
  return (
    <div className="flex items-center gap-3.5 text-[13px] text-white/58">
      <span className="font-mono text-white">{n}</span>
      <span aria-hidden className="h-px w-10 bg-white/28" />
      {children}
    </div>
  )
}

function Dim({ children }: { children: ReactNode }) {
  return <span className="text-white/58">{children}</span>
}

/** Plain step copy; on narrow screens it gets a dark backing so it reads over the globe. */
const stepBox = 'max-w-[460px] rounded-panel max-[900px]:bg-[rgba(5,8,15,.8)] max-[900px]:p-6'
const stepScreen = 'flex h-screen items-center px-[5vw]'

function Fact({ label, value, size = 'text-[34px]' }: { label: string; value: ReactNode; size?: string }) {
  return (
    <div>
      <div className="text-[13px] text-white/58">{label}</div>
      <div className={`mt-1.5 font-light tracking-[-.035em] tabular ${size}`}>{value}</div>
    </div>
  )
}

function LiveTag({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-7 items-center gap-2 rounded-ui border border-blue-300/45 px-2.5 text-[13px] whitespace-nowrap text-white">
      <span aria-hidden className="size-1.5 rounded-full bg-blue-300" />
      {children}
    </span>
  )
}

export default function Home() {
  return (
    <>
      <div aria-hidden className="fixed inset-0 z-0 bg-[radial-gradient(55%_60%_at_62%_45%,rgba(74,147,224,.12)_0%,rgba(36,99,171,.04)_45%,rgba(5,8,15,0)_75%)]" />
      <Globe />

      <main className="relative z-1">
        {/* Hero */}
        <section className="pointer-events-none relative grid min-h-screen grid-rows-[1fr_auto] px-[5vw] pb-[6vh]">
          <div className="flex items-start pt-[150px]">
            <div className="flex items-center gap-3 text-[13px] text-white/64">
              <span aria-hidden className="h-px w-7 bg-white/28" />
              Private investment across the Gulf and North Africa
            </div>
          </div>
          <div>
            <h1 className="m-0 text-[length:clamp(64px,9.6vw,168px)] leading-[.92] font-light tracking-[-.045em]">
              <span className="block text-white/58">Where founders</span>
              <span className="block pl-[1.1em]">meet capital.</span>
            </h1>
            <div className="mt-14 flex flex-wrap items-end justify-between gap-x-12 gap-y-8 border-t border-white/9 pt-7">
              <p className="m-0 max-w-[480px] text-lg leading-normal text-pretty text-white/64">
                A reviewed marketplace where founders publish structured profiles and investors discover, evaluate and negotiate in one place.
              </p>
              <div aria-label="Globe legend" className="flex flex-col gap-2.5 text-[13px] text-white/64 max-[640px]:hidden">
                <span className="flex items-center gap-2.5"><span aria-hidden className="size-[7px] rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,.7)]" />Startup · height shows amount sought</span>
                <span className="flex items-center gap-2.5"><span aria-hidden className="size-[9px] rounded-full border-[1.5px] border-blue-300" />Investor</span>
                <span className="flex items-center gap-2.5"><span aria-hidden className="h-px w-[18px] bg-[linear-gradient(90deg,rgba(124,180,239,0),#D8E9FB)]" />Capital in motion</span>
              </div>
              <div className="flex gap-3">
                <Cta to="/startups">Explore startups</Cta>
                <Cta to="/signup?role=founder" secondary arrow={false}>For founders</Cta>
              </div>
            </div>
          </div>
        </section>

        {/* How it works */}
        <section id="narrative" aria-label="How it works" className="pointer-events-none relative h-[500vh]">
          <div className={stepScreen}>
            <div className={stepBox}>
              <StepLabel n="01">Discover</StepLabel>
              <h2 className={`mt-6 mb-[18px] ${display}`}>Find startups aligned with <Dim>your thesis.</Dim></h2>
              <p className="m-0 leading-[1.55] text-pretty text-white/64">One reviewed index, filterable by industry, stage, ticket size and market.</p>
              <div className="mt-9 flex gap-10">
                {[['142', 'Published'], ['6', 'Industries'], ['11', 'Markets']].map(([v, l]) => (
                  <div key={l}>
                    <div className="text-[40px] leading-none font-light tracking-[-.035em] tabular">{v}</div>
                    <div className="mt-1.5 text-[13px] text-white/58">{l}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={stepScreen}>
            <div className={stepBox}>
              <StepLabel n="02">Evaluate</StepLabel>
              <h2 className={`mt-6 mb-[18px] ${display}`}>Understand the opportunity <Dim>before contact.</Dim></h2>
              <p className="m-0 leading-[1.55] text-pretty text-white/64">Every profile follows one structure: problem, model, financials, team and terms.</p>
              <dl className="mt-7 border-t border-white/16 text-[15px]">
                {[['Monthly revenue', '$84,200'], ['Growth, 6 months', '+212%'], ['Active shippers', '1,340'], ['Team', '24 · 3 founders']].map(([k, v]) => (
                  <div key={k} className="flex justify-between border-b border-white/10 py-3.5 last:border-b-0">
                    <dt className="text-white/64">{k}</dt>
                    <dd className="m-0 tabular">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div className={stepScreen}>
            <div className={stepBox}>
              <StepLabel n="03">Connect</StepLabel>
              <h2 className={`mt-6 mb-[18px] ${display}`}>Talk directly with <Dim>the founding team.</Dim></h2>
              <p className="m-0 leading-[1.55] text-pretty text-white/64">No intermediaries. Every exchange stays on record.</p>
              <div className="mt-7 flex items-center gap-3.5 border-y border-white/16 py-3.5 text-[15px]">
                <span aria-hidden className="size-2 rounded-full bg-blue-300" />
                <span className="flex-1">Meridian Gulf sent Qafla a question</span>
                <span className="font-mono text-xs text-white/58">09:42 GST</span>
              </div>
            </div>
          </div>

          <div className={`${stepScreen} justify-end`}>
            <div className={`w-full max-w-[480px] rounded-panel p-9 ${glass}`}>
              <StepLabel n="04">Offer</StepLabel>
              <h2 className="mt-6 mb-3.5 text-[length:clamp(34px,3.4vw,50px)] leading-[1.04] font-light tracking-[-.035em]">Structure a proposal.</h2>
              <p className="m-0 mb-[26px] text-[15px] leading-[1.55] text-white/64">Amount, equity, conditions and expiry, read the same way by both sides.</p>
              <div className="grid grid-cols-2 gap-x-6 gap-y-[22px] border-t border-white/10 pt-[22px]">
                <Fact label="Amount" value="$1,200,000" />
                <Fact label="Equity" value="12.0%" />
                <Fact label="Post-money" value="$10.0M" />
                <Fact label="Expires" value="17 Oct" />
              </div>
            </div>
          </div>

          <div className="grid min-h-screen grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] content-center items-center gap-x-[5vw] gap-y-10 px-[5vw] max-[900px]:grid-cols-1">
            <div className={stepBox}>
              <StepLabel n="05">Deal</StepLabel>
              <h2 className={`mt-6 mb-[18px] ${display}`}>From interest to <Dim>verified agreement.</Dim></h2>
              <p className="m-0 leading-[1.55] text-pretty text-white/64">Terms, history, files and meetings in one shared Deal Room.</p>
            </div>
            <Link to="/deals/DR-0419" className={`pointer-events-auto block rounded-panel px-8 py-[30px] text-white transition-transform duration-240 ease-ui hover:-translate-y-0.5 ${glass}`}>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[13px] text-white/58">Deal Room · <span className="font-mono text-xs">DR-0419</span></span>
                <LiveTag>Under negotiation</LiveTag>
              </div>
              <div className="mt-5 mb-6 text-[38px] leading-[1.05] font-light tracking-[-.035em]">Qafla <Dim>×</Dim> Meridian Gulf</div>
              <div aria-hidden className="mb-[26px] grid grid-cols-4 gap-1.5">
                <div className="h-[3px] rounded-[3px] bg-white" />
                <div className="h-[3px] rounded-[3px] bg-white" />
                <div className="h-[3px] rounded-[3px] bg-blue-300" />
                <div className="h-[3px] rounded-[3px] bg-white/16" />
              </div>
              <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-5">
                <Fact label="Terms v3" value="$1.2M" size="text-[28px]" />
                <Fact label="Equity" size="text-[28px]" value={<>10.0% <span className="text-[15px] text-white/58 line-through">12.0</span></>} />
                <Fact label="Next meeting" value="Wed 14:00" size="text-[28px]" />
              </div>
              <div className="mt-[22px] flex items-center justify-between text-sm"><span>Open the Deal Room</span><span aria-hidden>›</span></div>
            </Link>
          </div>
        </section>

        {/* Open opportunities */}
        <section className="relative flex flex-wrap gap-x-[5vw] gap-y-10 bg-ink-900 px-[5vw] pt-[140px] pb-[120px]">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-[200px] h-[200px] bg-[linear-gradient(180deg,rgba(5,8,15,0),#05080F)]" />
          <div className="flex-[1_1_260px]">
            <div className="text-[13px] text-white/58">Open this week</div>
            <h2 className="mt-5 mb-8 text-[length:clamp(40px,4.6vw,72px)] leading-none font-light tracking-[-.04em]">Currently <Dim>raising.</Dim></h2>
            <Cta to="/startups" secondary md>Browse all 142 startups</Cta>
          </div>
          <div className="min-w-0 flex-[2_1_560px] border-t border-white/10">
            {open.map((s, i) => {
              const meta = `${s.industry} · ${s.stage} · ${s.city}`
              return (
                <Link
                  key={s.id}
                  to={`/startups/${s.id}`}
                  className="grid grid-cols-[40px_minmax(0,1.7fr)_minmax(0,1fr)_110px_30px] items-center gap-5 border-b border-white/10 py-[22px] pr-3 text-white transition-colors duration-240 ease-ui hover:bg-white/4 max-[900px]:grid-cols-[28px_minmax(0,1fr)_100px_30px]"
                >
                  <span className="font-mono text-xs text-white/58">{String(i + 1).padStart(2, '0')}</span>
                  <span>
                    <span className="text-[28px] font-light tracking-[-.03em]">{s.name}</span>
                    <span className="mt-1.5 block text-sm leading-[1.45] text-white/58">{s.line}</span>
                    <span className="mt-1.5 hidden text-[13px] text-white/64 max-[900px]:block">{meta}</span>
                  </span>
                  <span className="text-sm text-white/64 max-[900px]:hidden">{meta}</span>
                  <span className="text-right text-2xl font-light tracking-[-.03em] tabular">{money(s.ask)}</span>
                  <span aria-hidden className="grid size-[30px] place-items-center rounded-full border border-white/16 text-white/64">
                    <ChevronRight size={14} strokeWidth={1.5} />
                  </span>
                </Link>
              )
            })}
          </div>
        </section>

        {/* Roles */}
        <section className="relative grid grid-cols-[repeat(auto-fit,minmax(min(100%,420px),1fr))] gap-5 bg-ink-900 px-[5vw] pb-[120px]">
          <div className={`relative flex flex-col justify-between gap-10 overflow-hidden rounded-panel border border-white/16 px-10 pt-12 pb-10 ${gradient}`}>
            <div>
              <div className="text-[13px] text-white/64">For founders</div>
              <h2 className="mt-5 max-w-[12ch] text-[length:clamp(38px,4vw,60px)] leading-[1.02] font-light tracking-[-.04em]">Present the company the way investors read it.</h2>
            </div>
            <RoleSteps line="border-white/20" num="text-white/64" items={['Build a structured profile', 'Define the amount and acceptable terms', 'Submit for review, then publish', 'Compare and counter offers side by side']} />
            <div><Cta to="/signup?role=founder" md>Create a startup profile</Cta></div>
          </div>
          <div className="relative flex flex-col justify-between gap-10 overflow-hidden rounded-panel border border-white/10 bg-ink-850 px-10 pt-12 pb-10">
            <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_100%,rgba(74,147,224,.30)_0%,rgba(36,99,171,.10)_45%,rgba(5,8,15,0)_75%)]" />
            <div className="relative">
              <div className="text-[13px] text-white/64">For investors</div>
              <h2 className="mt-5 max-w-[12ch] text-[length:clamp(38px,4vw,60px)] leading-[1.02] font-light tracking-[-.04em]">A reviewed pipeline, <Dim>filtered to your thesis.</Dim></h2>
            </div>
            <RoleSteps line="border-white/10" num="text-white/58" items={['Set industries, stages, ticket size and markets', 'Search, filter and save startups', 'Show the value you bring beyond capital', 'Send offers and track every status']} />
            <div className="relative"><Cta to="/signup?role=investor" secondary md>Create an investor profile</Cta></div>
          </div>
        </section>

        {/* Verification */}
        <section id="trust" className="relative bg-ink-900 px-[5vw] pt-[120px] pb-20">
          <div className="mb-14 flex flex-wrap items-end justify-between gap-x-[5vw] gap-y-6">
            <h2 className="m-0 text-[length:clamp(36px,4vw,60px)] leading-[1.04] font-light tracking-[-.035em]">Reviewed before <Dim>it is visible.</Dim></h2>
            <p className="m-0 max-w-[440px] leading-[1.55] text-pretty text-white/64">A startup stays hidden until our team completes a three-part review.</p>
          </div>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-10">
            {[
              ['01', 'Identity', 'The representative is who they say, and may act for the company.'],
              ['02', 'Business', 'Registration, ownership and operating status match the profile.'],
              ['03', 'Documents', 'Financial statements and files are present and consistent.'],
            ].map(([n, t, d]) => (
              <div key={n} className="border-t border-white/16 pt-7 pb-8">
                <div className="font-mono text-xs text-white/58">{n}</div>
                <h3 className="mt-[22px] mb-2.5 text-[28px] font-normal tracking-[-.02em]">{t}</h3>
                <p className="m-0 text-[15px] leading-[1.55] text-white/64">{d}</p>
              </div>
            ))}
          </div>
          <div className="mt-14 flex flex-wrap items-center justify-between gap-6">
            <div className="flex items-center gap-3.5 text-[15px] text-white/64"><LiveTag>Verified startup</LiveTag>shown only when all three are complete</div>
            <p className="m-0 max-w-[480px] text-[13px] leading-[1.55] text-white/58">The badge confirms a completed review. It does not guarantee investment, returns or a legal agreement.</p>
          </div>
        </section>

        {/* Metrics */}
        <section aria-label="Metrics" className="relative bg-ink-900 px-[5vw] pt-15 pb-40">
          <dl className="m-0 grid grid-cols-4 gap-x-10 max-[820px]:grid-cols-2 max-[520px]:grid-cols-1">
            {[['$48.6M', 'Sought across profiles'], ['142', 'Verified startups'], ['327', 'Offers submitted'], ['41', 'Agreements reached']].map(([v, l]) => (
              <div key={l} className="flex flex-col-reverse border-t border-white/16 pt-7 pb-2">
                <dt className="mt-3.5 text-[13px] text-white/58">{l}</dt>
                <dd className="m-0 text-[length:clamp(44px,4.6vw,72px)] leading-none font-light tracking-[-.045em] tabular">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* Final CTA + footer */}
        <section className={`relative overflow-hidden px-[5vw] pt-28 pb-10 ${gradient}`}>
          <h2 className="m-0 max-w-[14ch] text-[length:clamp(40px,5vw,76px)] leading-none font-light tracking-[-.04em] text-balance">From interest <span className="text-white/64">to agreement.</span></h2>
          <p className="mt-[18px] mb-0 max-w-[440px] text-[17px] leading-normal text-white/80">Browse verified startups or publish your company for review.</p>
          <div className="mt-10 flex flex-wrap items-end justify-between gap-10">
            <div className="flex gap-3">
              <Cta to="/startups">Explore startups</Cta>
              <Cta to="/signup?role=founder" secondary arrow={false}>For founders</Cta>
            </div>
            <div className="text-right text-[13px] leading-[1.8] text-white/64">Riyadh · Dubai · Cairo<br />© 2026 VenNext</div>
          </div>
          <footer className="mt-22 flex flex-wrap justify-between gap-6 border-t border-white/20 pt-6 text-[13px] text-white/64">
            <nav aria-label="Footer" className="flex gap-7">
              <a href="#narrative" className="hover:text-link-hover">How it works</a>
              <Link to="/startups" className="hover:text-link-hover">Browse startups</Link>
              <a href="#trust" className="hover:text-link-hover">Verification</a>
            </nav>
            <p className="m-0 max-w-[540px]">VenNext does not process payments or execute legal agreements. Accepting an offer is not a binding investment.</p>
          </footer>
        </section>
      </main>
    </>
  )
}

function RoleSteps({ items, line, num }: { items: string[]; line: string; num: string }) {
  return (
    <ol className={`relative m-0 list-none border-t p-0 ${line}`}>
      {items.map((t, i) => (
        <li key={t} className={`grid grid-cols-[44px_1fr] border-b py-4 text-[15px] ${line}`}>
          <span className={`pt-[3px] font-mono text-xs ${num}`}>{String(i + 1).padStart(2, '0')}</span>
          {t}
        </li>
      ))}
    </ol>
  )
}
