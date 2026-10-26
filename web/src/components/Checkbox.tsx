import type { InputHTMLAttributes, ReactNode } from 'react'

interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  children: ReactNode
  invalid?: boolean
}

export function Checkbox({ children, invalid, className = '', ...p }: Props) {
  return (
    <label className={`inline-flex cursor-pointer items-start gap-2.5 text-sm leading-normal text-white/80 ${className}`}>
      <input type="checkbox" aria-invalid={invalid || undefined} {...p} className="peer sr-only" />
      <span
        aria-hidden
        className={`mt-0.5 grid size-4 shrink-0 place-items-center rounded-check border transition-colors duration-200 ease-ui peer-checked:border-white peer-checked:bg-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-blue-300 peer-checked:[&>svg]:opacity-100 ${invalid ? 'border-danger' : 'border-white/32'}`}
      >
        <svg viewBox="0 0 24 24" className="size-3 opacity-0" fill="none" stroke="#05080F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </span>
      <span>{children}</span>
    </label>
  )
}
