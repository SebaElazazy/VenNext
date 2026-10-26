import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

interface FieldProps {
  label: ReactNode
  htmlFor: string
  error?: string | null
  helper?: ReactNode
  /** Right side of the label row, e.g. a "Forgot password?" link. */
  action?: ReactNode
  children: ReactNode
}

export function Field({ label, htmlFor, error, helper, action, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={htmlFor} className="text-sm">{label}</label>
        {action}
      </div>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} className="text-[13px] text-danger">{error}</p>
      ) : helper ? (
        <p id={`${htmlFor}-helper`} className="text-[13px] text-white/58">{helper}</p>
      ) : null}
    </div>
  )
}

export const controlClass = (invalid?: boolean) =>
  `w-full rounded-ui border bg-ink-800 px-3.5 text-base outline-none transition-colors duration-200 ease-ui focus:border-white/55 ${invalid ? 'border-danger focus:border-danger' : 'border-white/14'}`

type Invalid = { invalid?: boolean }

export function Input({ invalid, className = '', ...p }: InputHTMLAttributes<HTMLInputElement> & Invalid) {
  return (
    <input
      aria-invalid={invalid || undefined}
      // Points at the error or the helper; a missing id is ignored by assistive tech.
      aria-describedby={p.id ? `${p.id}-${invalid ? 'error' : 'helper'}` : undefined}
      {...p}
      className={`h-12 ${controlClass(invalid)} ${className}`}
    />
  )
}

export function Textarea({ invalid, className = '', ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & Invalid) {
  return <textarea aria-invalid={invalid || undefined} {...p} className={`min-h-28 py-3 ${controlClass(invalid)} ${className}`} />
}

export function Select({ invalid, className = '', children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & Invalid) {
  return (
    <div className={`relative ${className}`}>
      <select aria-invalid={invalid || undefined} {...p} className={`h-12 cursor-pointer appearance-none pr-10 ${controlClass(invalid)}`}>
        {children}
      </select>
      <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-[7px] -translate-y-3/4 rotate-45 border-r border-b border-white/64" />
    </div>
  )
}
