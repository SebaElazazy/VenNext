export type SentStatus = 'Under negotiation' | 'Pending' | 'Accepted' | 'Expired' | 'Withdrawn' | 'Rejected'

export const matches = [
  { id: 'tahseel', name: 'Tahseel', meta: 'Fintech · Seed · Jeddah', ask: '$1.8M', line: 'B2B receivables and collections for FMCG distributors.', why: 'industry, ticket size and stage' },
  { id: 'shifa-labs', name: 'Shifa Labs', meta: 'Health · Seed · Riyadh', ask: '$1.5M', line: 'Home sample collection and results delivery for partner labs.', why: 'ticket size, location and equity' },
  { id: 'wasel-cold-chain', name: 'Wasel Cold Chain', meta: 'Logistics · Seed · Casablanca', ask: '$1.1M', line: 'Refrigerated last-mile for pharmacies and grocers.', why: 'industry, expertise and stage' },
]

export const sentOffers: { id: string; name: string; amt: string; terms: string; exp: string; status: SentStatus; href: string; cta: string }[] = [
  { id: 'OF-2291', name: 'Qafla', amt: '$1,200,000', terms: '10.5% Equity · v3', exp: '17 Oct', status: 'Under negotiation', href: '/deals/DR-0419', cta: 'Open →' },
  { id: 'OF-2306', name: 'Tahseel', amt: '$750,000', terms: '6.0% Equity', exp: '24 Oct', status: 'Pending', href: '/startups/tahseel/offer', cta: 'View' },
  { id: 'OF-2190', name: 'Sanad Pay', amt: '$1,500,000', terms: '7.5% Equity', exp: '—', status: 'Accepted', href: '#history', cta: 'Record' },
  { id: 'OF-2244', name: 'Falak Edu', amt: '$300,000', terms: '4.0% Equity', exp: '1 Oct', status: 'Expired', href: '/startups/falak-edu/offer', cta: 'Resend' },
  { id: 'OF-2102', name: 'Mawqif', amt: '$2,000,000', terms: '35% buyout', exp: '—', status: 'Withdrawn', href: '/startups/mawqif', cta: 'View' },
]

/** tone: active = blue status, neutral = white, muted = .64 */
export const favorites: { id: string; n: string; m: string; note: string; tone: 'active' | 'neutral' | 'muted' }[] = [
  { id: 'qafla', n: 'Qafla', m: 'Logistics · Riyadh', note: 'In deal room', tone: 'active' },
  { id: 'tahseel', n: 'Tahseel', m: 'Fintech · Jeddah', note: 'Offer pending', tone: 'neutral' },
  { id: 'darb-mobility', n: 'Darb Mobility', m: 'Energy · Abu Dhabi', note: 'Updated 2d ago', tone: 'muted' },
  { id: 'nawa-health', n: 'Nawa Health', m: 'Health · Dubai', note: '—', tone: 'muted' },
  { id: 'ghaith-water', n: 'Ghaith Water', m: 'Energy · Muscat', note: '—', tone: 'muted' },
  { id: 'sahm-ledger', n: 'Sahm Ledger', m: 'Fintech · Cairo', note: 'In review', tone: 'muted' },
]

export const history = [
  { name: 'Sanad Pay', meta: 'Fintech · Series A · Agreement recorded 14 Jun 2026', terms: '7.5% Equity', amt: '$1,500,000' },
  { name: 'Wasel Cold Chain', meta: 'Logistics · Seed · Agreement recorded 02 Mar 2026', terms: 'Rev. share 5%', amt: '$600,000' },
]
