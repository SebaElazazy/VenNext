// Rich profile content for Startup Details. From docs/design_handoff_vennext/Startup Details.dc.html

export interface CanvasCell {
  label: string
  body: string
  /** Grid placement in the 5-column canvas. */
  span?: 'row' | 'col2' | 'col3'
  highlight?: boolean
}

export interface Doc {
  ext: string
  name: string
  size: string
  access: 'Download' | 'After first contact' | 'In Deal Room only'
}

export interface StartupProfile {
  logo: string
  tagline: string
  location: string
  founded: string
  web: string
  overview: string
  pillars: { title: string; body: string }[]
  modelHeadline: string
  canvas: CanvasCell[]
  planSections: string
  metrics: { value: string; label: string }[]
  revenue: { actual: number[]; projected: number[]; max: number; labels: [string, string, string] }
  finance: [string, string][]
  team: { name: string; initials: string; role: string; bio: string }[]
  funds: { label: string; pct: number; color: string }[]
  terms: [string, string][]
  docs: Doc[]
  verification: { title: string; detail: string }[]
  maxTicket: number
  offersReceived: number
  committedPct: number
  rep: { name: string; first: string; initials: string; role: string }
}

export const qaflaProfile: StartupProfile = {
  logo: 'Q',
  tagline: 'A freight marketplace for small shippers moving goods across Gulf borders.',
  location: 'Riyadh, KSA',
  founded: 'Mar 2023',
  web: 'Qafla.sa',
  overview:
    'Qafla connects small and mid-sized shippers with vetted trucking carriers on cross-border lanes between Saudi Arabia, the UAE and Oman. Shippers book in minutes; Qafla handles customs documents, tracking and payment held in escrow until delivery is confirmed.',
  pillars: [
    { title: 'Problem', body: 'SME shippers wait 3–5 days for cross-border quotes and pay 18–25% more than contract rates. Paperwork errors cause most border delays.' },
    { title: 'Solution', body: 'Instant pricing from 420 carriers, pre-filled customs documents, and live tracking with escrowed payment.' },
    { title: 'Target market', body: '~38,000 GCC SMEs shipping cross-border monthly. Initial lanes: Riyadh–Dubai, Dammam–Muscat.' },
  ],
  modelHeadline: 'A 9% take rate on each shipment, plus a subscription for high-volume shippers.',
  canvas: [
    { label: 'Key partners', body: 'Carrier associations, customs brokers, two regional banks for escrow', span: 'row' },
    { label: 'Key activities', body: 'Carrier vetting, pricing engine, documentation' },
    { label: 'Value proposition', body: 'Book a cross-border truck in minutes at contract rates, without paperwork errors.', span: 'row', highlight: true },
    { label: 'Relationships', body: 'Self-serve; account managers above 40 loads/mo' },
    { label: 'Customer segments', body: 'SME manufacturers, distributors, e-commerce sellers', span: 'row' },
    { label: 'Key resources', body: 'Carrier network, customs data' },
    { label: 'Channels', body: 'Chambers of commerce, direct sales' },
    { label: 'Cost structure', body: 'Engineering 46% · Operations 31% · Sales 23%', span: 'col2' },
    { label: 'Revenue streams', body: '9% commission per shipment · Qafla Pro subscription $290/mo · Customs filing fee', span: 'col3' },
  ],
  planSections: 'Executive summary · Market · Competitors · Go-to-market · Operations',
  metrics: [
    { value: '$84.2K', label: 'Monthly revenue' },
    { value: '+212%', label: 'Growth, 6 months' },
    { value: '1,340', label: 'Active shippers' },
    { value: '−$41K', label: 'Monthly net' },
  ],
  revenue: { actual: [22, 27, 31, 38, 46, 58, 66, 71, 84], projected: [96, 108, 122], max: 130, labels: ['Apr 26', 'Sep 26', 'Mar 27'] },
  finance: [
    ['Annual revenue (run rate)', '$1.01M'],
    ['Monthly expenses', '$125K'],
    ['Expected revenue 2027', '$2.9M'],
    ['Projected break-even', 'Q3 2027'],
    ['Gross margin', '31%'],
  ],
  team: [
    { name: 'Omar Al-Rashid', initials: 'OA', role: 'CEO, co-founder', bio: 'Ran GCC road freight at a regional 3PL for nine years.' },
    { name: 'Hessa Al-Mutairi', initials: 'HM', role: 'CTO, co-founder', bio: 'Previously led pricing systems at a Riyadh ride-hailing company.' },
    { name: 'Karim Nassar', initials: 'KN', role: 'COO, co-founder', bio: 'Customs broker; built the Dammam–Muscat corridor operation.' },
    { name: 'Dana Yousef', initials: 'DY', role: 'Head of carriers', bio: 'Onboarded 420 carriers; owns vetting and service quality.' },
  ],
  funds: [
    { label: 'Product & pricing engine', pct: 40, color: 'bg-white' },
    { label: 'Expansion: Kuwait, Qatar lanes', pct: 35, color: 'bg-white/44' },
    { label: 'Working capital for escrow', pct: 25, color: 'bg-blue-700' },
  ],
  terms: [
    ['Partnership type', 'Equity'],
    ['Equity offered', '10–12%'],
    ['Preferred investor', 'Strategic, logistics'],
    ['Preferred expertise', 'Carrier ops, customs'],
    ['Board seat', 'Observer, negotiable'],
  ],
  docs: [
    { ext: 'PDF', name: 'Pitch deck — Seed 2026', size: '6.4 MB', access: 'Download' },
    { ext: 'XLSX', name: 'Financial projection 2026–2028', size: '480 KB', access: 'Download' },
    { ext: 'PDF', name: 'Business plan', size: '2.1 MB', access: 'Download' },
    { ext: 'PDF', name: 'Audited statements FY2025', size: '1.2 MB', access: 'After first contact' },
    { ext: 'PDF', name: 'Cap table', size: '210 KB', access: 'In Deal Room only' },
  ],
  verification: [
    { title: 'Identity', detail: 'Omar Al-Rashid, CEO · 14 Aug 2026' },
    { title: 'Business', detail: 'CR 1010-884213 · 19 Aug 2026' },
    { title: 'Documents', detail: 'FY2025 statements · 02 Sep 2026' },
  ],
  maxTicket: 1500000,
  offersReceived: 3,
  committedPct: 42,
  rep: { name: 'Omar Al-Rashid', first: 'Omar', initials: 'OA', role: 'Startup representative · replies in ~4h' },
}
