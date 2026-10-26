import type { InputHTMLAttributes, ReactNode } from 'react'

type RadioInput = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>

/** 16px ring with an 8px dot. Must sit after a `peer` radio input. */
function Dot() {
  return (
    <span
      aria-hidden
      className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border border-white/32 transition-colors duration-200 ease-ui peer-checked:border-blue-300 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-blue-300 peer-checked:[&>span]:scale-100"
    >
      <span className="size-2 scale-0 rounded-full bg-blue-300 transition-transform duration-200 ease-ui" />
    </span>
  )
}

export function Radio({ children, className = '', ...p }: RadioInput & { children: ReactNode }) {
  return (
    <label className={`inline-flex cursor-pointer items-start gap-2.5 text-sm text-white/80 ${className}`}>
      <input type="radio" {...p} className="peer sr-only" />
      <Dot />
      <span>{children}</span>
    </label>
  )
}

/** Selectable card: blue border + tint when checked. */
export function RadioCard({ label, hint, className = '', ...p }: RadioInput & { label: ReactNode; hint?: ReactNode }) {
  return (
    <label
      className={`flex cursor-pointer items-start gap-3 rounded-ui border border-white/14 p-3.5 transition-colors duration-200 ease-ui hover:border-white/40 has-checked:border-blue-300 has-checked:bg-blue-400/10 ${className}`}
    >
      <input type="radio" {...p} className="peer sr-only" />
      <Dot />
      <span className="flex flex-col gap-1">
        <span className="text-[15px]">{label}</span>
        {hint && <span className="text-[13px] text-white/58">{hint}</span>}
      </span>
    </label>
  )
}
