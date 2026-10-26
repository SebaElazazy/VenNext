import type { PartnershipType } from '../types'

// From docs/design_handoff_vennext/Investment Offer.dc.html
export const structures: { label: PartnershipType; hint: string }[] = [
  { label: 'Equity', hint: 'Cash for a share of the company.' },
  { label: 'Revenue share', hint: 'Repaid from monthly revenue, up to a cap.' },
  { label: 'Buyout', hint: 'Acquire part or all of the company.' },
  { label: 'Temporary partnership', hint: 'Fixed term, paid from profit.' },
]

export const conditions = ['Board observer seat', 'Pro-rata rights in the next round', 'Quarterly information rights', 'Use of funds as stated in profile']

export const contributions = ['Mentorship', 'Industry knowledge', 'Business connections', 'Customer access', 'Supplier access', 'Management experience', 'Technical expertise']

/** Qafla-specific context for the offer flow. */
export const offerContext = {
  from: 'Meridian Gulf Partners',
  founder: 'Omar',
  founderFull: 'Omar Al-Rashid',
  maxEquity: 15,
  ticketMin: 250000,
  ticketMax: 1500000,
  lastRound: '$8M',
  returnCap: '1.8×',
  offerId: 'OF-2291',
}

export const offerDraft = {
  amount: 1200000,
  type: 'Equity' as PartnershipType,
  pct: '12',
  dur: '36',
  cond: [true, true, true, false],
  vals: ['Industry knowledge', 'Customer access', 'Business connections'],
  msg: "We back logistics operators across the Gulf and can open doors with three of the largest GCC distributors. We'd like to lead this round.",
  exp: '2026-10-17',
}

export interface CounterRow {
  term: string
  ours: string
  theirs: string
  change: string
  /** Unchanged or agreed rows keep the old value plain. */
  same: boolean
}

export const counter = {
  received: '4 Oct, 11:02',
  respondBy: '17 Oct',
  quote: "“We'd like to hold the round at $1.2M but at 10%, reflecting September revenue of $84K. Happy to grant the board observer seat.”",
  rows: [
    { term: 'Investment amount', ours: '$1,200,000', theirs: '$1,200,000', change: 'No change', same: true },
    { term: 'Equity', ours: '12.0%', theirs: '10.0%', change: '−2 points', same: false },
    { term: 'Post-money valuation', ours: '$10.0M', theirs: '$12.0M', change: '+20%', same: false },
    { term: 'Board observer seat', ours: 'Requested', theirs: 'Granted', change: 'Agreed', same: true },
    { term: 'Pro-rata rights', ours: 'Requested', theirs: 'Up to Series A', change: 'Limited', same: false },
  ] as CounterRow[],
}
