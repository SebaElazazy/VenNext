import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
export function Tag({ children, className = '' }: {
    children: ReactNode;
    className?: string;
}) {
    return (<span className={`inline-flex h-7 items-center gap-1.5 rounded-ui border border-white/20 px-2.5 text-[13px] ${className}`}>
      {children}
    </span>);
}
export function Avatar({ initials, size = 32 }: {
    initials: string;
    size?: number;
}) {
    return (<span aria-hidden style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-full bg-blue-700 text-xs text-white">
      {initials}
    </span>);
}
export function CountBadge({ n }: {
    n: number;
}) {
    return <span className="h-5 min-w-5 rounded-ui bg-blue-400/22 px-1.5 text-center text-xs leading-5 text-white">{n}</span>;
}
export function Fade({ children }: {
    children: ReactNode;
}) {
    return <span className="transition-opacity duration-200 ease-ui starting:opacity-0">{children}</span>;
}
interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    label: string;
    badge?: number;
}
export function IconButton({ label, badge, children, className = '', ...p }: IconButtonProps) {
    return (<button type="button" aria-label={badge ? `${label}, ${badge} new` : label} {...p} className={`relative grid size-10 shrink-0 place-items-center rounded-full border border-white/16 text-white transition-[background-color,translate,scale] duration-200 ease-ui hover:bg-white/6 active:scale-[.95] ${className}`}>
      {children}
      {badge ? (<span aria-hidden className="absolute -top-1 -right-1 h-4.5 min-w-4.5 rounded-full bg-blue-400 px-1 text-[11px] leading-4.5 font-medium ring-2 ring-ink-900">
          {badge}
        </span>) : null}
    </button>);
}
interface Option<T extends string> {
    value: T;
    label: ReactNode;
}
export function Segmented<T extends string>({ options, value, onChange, label, className = '' }: {
    options: Option<T>[];
    value: T;
    onChange: (v: T) => void;
    label: string;
    className?: string;
}) {
    return (<div role="group" aria-label={label} className={`flex gap-0.5 rounded-ui border border-white/10 p-0.75 text-[13px] ${className}`}>
      {options.map(o => (<button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={`flex h-7.5 flex-1 items-center justify-center rounded-[7px] px-3 max-[640px]:h-10 transition-colors duration-200 ease-ui ${o.value === value ? 'bg-white font-medium text-ink-900' : 'text-white/72 hover:bg-white/6 hover:text-white'}`}>
          {o.label}
        </button>))}
    </div>);
}
export function Logo({ className = '' }: {
    className?: string;
}) {
    return (<Link to="/" className={`inline-flex items-center ${className}`}>
      <img src="/logo.svg" alt="VenNext" className="h-6 w-auto"/>
    </Link>);
}
