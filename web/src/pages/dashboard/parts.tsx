import type { HTMLAttributes, ReactNode } from 'react'

/** Page shell shared by the Founder, Investor and Admin dashboards. */
export function Page({ children }: { children: ReactNode }) {
  return <div className="px-10 pt-9 pb-25">{children}</div>
}

export function H2({ className = '', ...p }: HTMLAttributes<HTMLHeadingElement>) {
  return <h2 {...p} className={`m-0 text-4xl font-light tracking-[-.02em] ${className}`} />
}

/** One cell of a KPI row. The row is a grid; a cell that starts a row has no left rule or padding (2 columns below 900px). */
export function Kpi({ label, value, active, size = 'text-[52px]', className = '' }: { label: string; value: ReactNode; active?: boolean; size?: string; className?: string }) {
  return (
    <div className={`border-l border-white/12 p-6 first:border-l-0 first:pl-0 last:pr-0 max-[900px]:odd:border-l-0 max-[900px]:odd:pl-0 ${className}`}>
      <div className={`text-[13px] ${active ? 'text-blue-300' : 'text-white/64'}`}>{label}</div>
      <div className={`tabular mt-2 leading-none font-light tracking-[-.03em] ${size}`}>{value}</div>
    </div>
  )
}

export type DotTone = 'active' | 'filled' | 'outline' | 'muted' | 'danger'

const dots: Record<DotTone, { dot: string; text: string }> = {
  active: { dot: 'border-blue-300 bg-blue-300', text: 'text-blue-300' },
  filled: { dot: 'border-white bg-white', text: 'text-white' },
  outline: { dot: 'border-white', text: 'text-white' },
  muted: { dot: 'border-white/58', text: 'text-white/64' },
  danger: { dot: 'border-danger', text: 'text-danger' },
}

/** 7px status dot plus label. Filled dots are settled states, hollow dots are open ones. */
export function DotStatus({ tone, children, className = '' }: { tone: DotTone; children: ReactNode; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[13px] ${dots[tone].text} ${className}`}>
      <span aria-hidden className={`size-1.75 shrink-0 rounded-full border ${dots[tone].dot}`} />
      {children}
    </span>
  )
}
