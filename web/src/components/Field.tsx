import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { digits, grouped } from '../lib/form';
interface FieldProps {
    label: ReactNode;
    htmlFor: string;
    error?: string | null;
    helper?: ReactNode;
    action?: ReactNode;
    children: ReactNode;
}
export function Field({ label, htmlFor, error, helper, action, children }: FieldProps) {
    return (<div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={htmlFor} className="text-sm">{label}</label>
        {action}
      </div>
      {children}
      {error ? (<p id={`${htmlFor}-error`} className="text-[13px] text-danger">{error}</p>) : helper ? (<p id={`${htmlFor}-helper`} className="text-[13px] text-white/58">{helper}</p>) : null}
    </div>);
}
export const controlClass = (invalid?: boolean) => `w-full rounded-ui border bg-ink-800 px-3.5 text-base outline-none transition-colors duration-200 ease-ui focus:border-white/55 ${invalid ? 'border-danger focus:border-danger' : 'border-white/14'}`;
type Invalid = {
    invalid?: boolean;
};
export function Input({ invalid, className = '', ...p }: InputHTMLAttributes<HTMLInputElement> & Invalid) {
    return (<input aria-invalid={invalid || undefined} aria-describedby={p.id ? `${p.id}-${invalid ? 'error' : 'helper'}` : undefined} {...p} className={`h-12 ${controlClass(invalid)} ${className}`}/>);
}
export function Textarea({ invalid, className = '', ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & Invalid) {
    return <textarea aria-invalid={invalid || undefined} {...p} className={`min-h-28 py-3 ${controlClass(invalid)} ${className}`}/>;
}
const selectSizes = { lg: 'h-12', md: 'h-11 pl-4.5 text-sm max-[640px]:text-base', sm: 'h-9 pl-3 text-[13px] max-[640px]:h-10 max-[640px]:text-base' };
export function Select({ invalid, size = 'lg', className = '', children, ...p }: Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> & Invalid & {
    size?: keyof typeof selectSizes;
}) {
    return (<div className={`relative ${className}`}>
      <select aria-invalid={invalid || undefined} {...p} className={`cursor-pointer appearance-none pr-10 ${controlClass(invalid)} ${selectSizes[size]}`}>
        {children}
      </select>
      <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-1.75 -translate-y-3/4 rotate-45 border-r border-b border-white/64"/>
    </div>);
}
export function MoneyInput({ id, value, onChange, invalid }: {
    id: string;
    value: number;
    onChange: (n: number) => void;
    invalid?: boolean;
}) {
    return (<div className="relative">
      <span aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-white/50">$</span>
      <Input id={id} inputMode="numeric" value={grouped(value)} invalid={invalid} onChange={e => onChange(digits(e.target.value))} className="pl-7"/>
    </div>);
}
