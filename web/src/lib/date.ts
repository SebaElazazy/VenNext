const pad = (n: number) => String(n).padStart(2, '0');
export function fromISO(v: string): Date | null {
    const m = /^(\d{4})-(\d{2})(?:-(\d{2}))?$/.exec(v);
    if (!m)
        return null;
    const d = new Date(+m[1], +m[2] - 1, m[3] ? +m[3] : 1);
    return d.getMonth() === +m[2] - 1 ? d : null;
}
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const toISOMonth = (d: Date) => toISO(d).slice(0, 7);
export const thisMonth = (now = new Date()) => toISOMonth(now);
export const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export function addMonths(d: Date, n: number) {
    const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
    return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last));
}
export function monthGrid(d: Date): Date[] {
    const first = new Date(d.getFullYear(), d.getMonth(), 1);
    const start = addDays(first, -first.getDay());
    return Array.from({ length: 42 }, (_, i) => addDays(start, i));
}
