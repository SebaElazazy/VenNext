/** v verified, p pending, c requires changes, r rejected, n not submitted */
export type Check = 'v' | 'p' | 'c' | 'r' | 'n'

export interface QueueItem {
  code: string
  name: string
  meta: string
  rep: string
  submitted: Date
  checks: [Check, Check, Check]
}

/** The prototype's "today": Sat 3 Oct 2026, 12:00 GST. */
export const ADMIN_NOW = new Date('2026-10-03T12:00:00+04:00')
const ago = (h: number) => new Date(ADMIN_NOW.getTime() - h * 3600000)

export const reviewQueue: QueueItem[] = [
  { code: 'SU-4410', name: 'Tahseel', meta: 'Fintech · Seed · Jeddah', rep: 'Sara Bakr', submitted: ago(72), checks: ['v', 'v', 'p'] },
  { code: 'SU-4423', name: 'Ruwad Academy', meta: 'Education · Pre-seed · Dammam', rep: 'Fahad Otaibi', submitted: ago(48), checks: ['v', 'p', 'p'] },
  { code: 'SU-4436', name: 'Sahm Ledger', meta: 'Fintech · Pre-seed · Cairo', rep: 'Mona Fawzy', submitted: ago(48), checks: ['v', 'v', 'c'] },
  { code: 'SU-4449', name: 'Raqim', meta: 'Data · Pre-seed · Muscat', rep: 'Salim Harthy', submitted: ago(24), checks: ['v', 'c', 'n'] },
  { code: 'SU-4462', name: 'Noor Clinics', meta: 'Health · Seed · Amman', rep: 'Lina Saleh', submitted: ago(6), checks: ['p', 'p', 'p'] },
  { code: 'SU-4475', name: 'Marsa Freight', meta: 'Logistics · Seed · Dubai', rep: 'Yousef Ali', submitted: ago(3), checks: ['p', 'n', 'n'] },
]

export const checkLabels = ['Identity', 'Business', 'Documents']
export const checkDescriptions = ['Representative ID and authority letter', 'Commercial registration and ownership', 'Financial statements, pitch deck']

export const adminStats = [
  { label: 'Total users', value: '1,284' },
  { label: 'Startups', value: '186' },
  { label: 'Investors', value: '412' },
  { label: 'Offers', value: '327' },
  { label: 'Accepted', value: '41', active: true },
]

/** [industry, offers, startups] */
export const industries: [string, number, number][] = [
  ['Logistics', 84, 31], ['Fintech', 72, 44], ['Health', 58, 29], ['Energy', 47, 26], ['Proptech', 39, 33], ['Education', 27, 23],
]

export const offerMonitoring = [
  { pair: 'Meridian → Qafla', amt: '$1.2M', status: 'Negotiation' },
  { pair: 'Sadeem → Qafla', amt: '$1.5M', status: 'Pending' },
  { pair: 'Wadi Capital → Darb Mobility', amt: '$4.0M', status: 'Accepted' },
  { pair: 'Corniche → Bayt Grid', amt: '$900K', status: 'Expired' },
]

export const reports = [
  { open: true, when: '2h', t: 'Investor profile lists unverifiable prior investments' },
  { open: true, when: '1d', t: 'Startup revenue figures differ from uploaded statements' },
  { open: false, when: '3d', t: 'Duplicate account merged' },
]
