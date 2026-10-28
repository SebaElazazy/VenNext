import type { InputHTMLAttributes, ReactNode } from 'react';
import { toggle } from '../lib/form';
interface Props extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
    children: ReactNode;
    invalid?: boolean;
}
export function Checkbox({ children, invalid, className = '', ...p }: Props) {
    return (<label className={`inline-flex cursor-pointer items-start gap-2.5 text-sm max-[640px]:min-h-10 max-[640px]:items-center leading-normal text-white/80 ${className}`}>
      <input type="checkbox" aria-invalid={invalid || undefined} {...p} className="peer sr-only"/>
      <span aria-hidden className={`mt-0.5 grid size-4 max-[640px]:mt-0 shrink-0 place-items-center rounded-check border transition-colors duration-200 ease-ui peer-checked:border-white peer-checked:bg-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-blue-300 peer-checked:[&>svg]:opacity-100 ${invalid ? 'border-danger' : 'border-white/32'}`}>
        <svg viewBox="0 0 24 24" className="size-3 opacity-0" fill="none" stroke="#05080F" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 6 9 17l-5-5"/>
        </svg>
      </span>
      <span>{children}</span>
    </label>);
}
export function CheckGroup<T extends string>({ id, legend, options, value, onChange, error, cols = 'grid-cols-2' }: {
    id: string;
    legend: string;
    options: readonly T[];
    value: T[];
    onChange: (v: T[]) => void;
    error?: string;
    cols?: string;
}) {
    return (<fieldset id={id} className="flex flex-col gap-3">
      <legend className="mb-2 text-sm">{legend}</legend>
      <div className={`grid gap-x-6 gap-y-3 max-[900px]:grid-cols-2 max-[640px]:gap-y-0 ${cols}`}>
        {options.map(o => (<Checkbox key={o} checked={value.includes(o)} invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} onChange={() => onChange(toggle(value, o))}>
            {o}
          </Checkbox>))}
      </div>
      {error && <p id={`${id}-error`} role="alert" className="text-[13px] text-danger">{error}</p>}
    </fieldset>);
}
