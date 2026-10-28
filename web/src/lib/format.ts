export function money(v: number): string {
    if (v >= 999500)
        return '$' + (v / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
    return '$' + Math.round(v / 1e3) + 'K';
}
export function moneyFull(v: number): string {
    return '$' + v.toLocaleString('en-US');
}
export function relativeTime(date: Date, now = new Date()): string {
    const m = Math.floor((now.getTime() - date.getTime()) / 60000);
    if (m < 1)
        return 'just now';
    if (m < 60)
        return m + 'm ago';
    const h = Math.floor(m / 60);
    if (h < 24)
        return h + 'h ago';
    return Math.floor(h / 24) + 'd ago';
}
