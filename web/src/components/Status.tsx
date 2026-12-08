import type { ReactNode } from 'react';
import type { Verification } from '../types';
type Tone = 'active' | 'neutral' | 'pending' | 'danger';
const tones: Record<Tone, {
    dot: string;
    text: string;
}> = {
    active: { dot: 'bg-blue-300', text: 'text-blue-300' },
    neutral: { dot: 'bg-white', text: 'text-white' },
    pending: { dot: 'border border-white/64', text: 'text-white/64' },
    danger: { dot: 'bg-danger', text: 'text-danger' },
};
export function Status({ tone = 'neutral', children, className = '' }: {
    tone?: Tone;
    children: ReactNode;
    className?: string;
}) {
    const t = tones[tone];
    return (<span className={`inline-flex items-center gap-2 text-[13px] ${t.text} ${className}`}>
      <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${t.dot}`}/>
      {children}
    </span>);
}
const verification: Record<Verification, {
    tone: Tone;
    label: string;
}> = {
    verified: { tone: 'active', label: 'Verified' },
    'in-review': { tone: 'pending', label: 'In review' },
    'changes-requested': { tone: 'pending', label: 'Changes requested' },
    draft: { tone: 'pending', label: 'Draft' },
    rejected: { tone: 'danger', label: 'Rejected' },
};
export function VerificationStatus({ value, className }: {
    value: Verification;
    className?: string;
}) {
    const v = verification[value];
    return <Status tone={v.tone} className={className}>{v.label}</Status>;
}
