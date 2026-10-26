/** $1.2M, $10.91M, $500K. Up to 2 decimals for millions, trailing zeros dropped. */
export function money(v: number): string {
  if (v >= 999_500) return '$' + (v / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M'
  return '$' + Math.round(v / 1e3) + 'K'
}

/** $1,200,000 */
export function moneyFull(v: number): string {
  return '$' + v.toLocaleString('en-US')
}

/** 3d ago, 5h ago, 12m ago, just now */
export function relativeTime(date: Date, now = new Date()): string {
  const m = Math.floor((now.getTime() - date.getTime()) / 60000)
  if (m < 1) return 'just now'
  if (m < 60) return m + 'm ago'
  const h = Math.floor(m / 60)
  if (h < 24) return h + 'h ago'
  return Math.floor(h / 24) + 'd ago'
}
