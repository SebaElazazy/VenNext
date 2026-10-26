// Deal Room fixtures (DR-0419). Copy is verbatim from Deal Room.dc.html.

export interface DealNotification {
  text: string
  when: string
  unread: boolean
}

export type TimelineMarker = 'circle' | 'ring' | 'square' | 'outline'

export interface TimelineEvent {
  when: string
  kind: string
  title: string
  body: string
  marker: TimelineMarker
  /** Terms events are shown in blue (status). */
  terms?: boolean
}

export interface DealMessage {
  initials: string
  who: string
  org: string
  when: string
  text: string
  mine: boolean
}

export interface DealFile {
  ext: string
  name: string
  size: string
  by: string
  access: string
  date: string
}

export const notifications: DealNotification[] = [
  { text: 'Omar Al-Rashid replied in DR-0419', when: '09:12', unread: true },
  { text: 'Meeting confirmed: Wed 7 Oct, 14:00 Riyadh', when: '08:50', unread: true },
  { text: 'Qafla shared "Carrier cohort, Sep 2026.xlsx"', when: 'Yest', unread: true },
  { text: 'New startup matching your thesis: Tahseel (Fintech, Seed)', when: 'Yest', unread: true },
  { text: 'Offer OF-2244 to Falak Edu expired', when: '1 Oct', unread: false },
]

export const pipeline = [
  { label: 'Contact · 12 Sep', state: 'done' },
  { label: 'Offer · 3 Oct', state: 'done' },
  { label: 'Negotiation · terms v3', state: 'current' },
  { label: 'Agreement', state: 'todo' },
] as const

export const timeline: TimelineEvent[] = [
  { when: '5 Oct 09:30', kind: 'Meeting confirmed', title: 'Term review call set for Wed 7 Oct', body: '14:00 Riyadh / 15:00 Dubai. Agenda: equity at v3 and pro-rata scope.', marker: 'ring' },
  { when: '4 Oct 15:40', kind: 'Terms · v3', title: 'Meridian proposed 10.5% at $1.2M', body: 'Post-money $11.43M. Board observer seat retained. Pro-rata limited to Series A.', marker: 'square', terms: true },
  { when: '4 Oct 11:02', kind: 'File shared', title: 'Carrier cohort, Sep 2026.xlsx', body: 'Shared by Qafla. Visible to deal participants only.', marker: 'outline' },
  { when: '4 Oct 10:58', kind: 'Counter-offer · v2', title: 'Qafla countered: 10.0% at $1.2M', body: '"Reflecting September revenue of $84K. Happy to grant the observer seat."', marker: 'square', terms: true },
  { when: '3 Oct 16:20', kind: 'Offer · v1', title: 'Meridian offered $1.2M for 12.0%', body: 'Equity. Conditions: board observer seat, pro-rata rights, quarterly information rights.', marker: 'square' },
  { when: '22 Sep 13:00', kind: 'Meeting note', title: 'Intro call: carrier network deep-dive', body: 'Meridian to intro Qafla to two GCC distributors. Qafla to share carrier cohort data.', marker: 'ring' },
  { when: '18 Sep 10:14', kind: 'Deal room opened', title: 'Mutual interest confirmed', body: 'Both parties accepted the Deal Room invitation.', marker: 'circle' },
]

export const messages: DealMessage[] = [
  { initials: 'OA', who: 'Omar Al-Rashid', org: 'Qafla', when: '4 Oct 11:02', text: 'Thanks Layla. Attached the September carrier cohort. Retention for carriers onboarded in Q1 is 91%.', mine: false },
  { initials: 'LH', who: 'Layla Haddad', org: 'Meridian', when: '4 Oct 15:40', text: 'Helpful. We can meet you at 10.5%, which keeps us inside our ownership target. Proposed as v3.', mine: true },
  { initials: 'OA', who: 'Omar Al-Rashid', org: 'Qafla', when: '5 Oct 09:12', text: 'Reviewing with my co-founders today. Could we cover pro-rata scope on Wednesday\'s call?', mine: false },
  { initials: 'LH', who: 'Layla Haddad', org: 'Meridian', when: '5 Oct 09:30', text: 'Yes, I\'ll bring Faisal from our legal team.', mine: true },
]

export const files: DealFile[] = [
  { ext: 'XLSX', name: 'Carrier cohort, Sep 2026', size: '312 KB', by: 'Omar Al-Rashid', access: 'Participants', date: '4 Oct' },
  { ext: 'PDF', name: 'Term summary v3', size: '96 KB', by: 'Layla Haddad', access: 'Participants', date: '4 Oct' },
  { ext: 'PDF', name: 'Cap table, Sep 2026', size: '210 KB', by: 'Omar Al-Rashid', access: 'Participants', date: '28 Sep' },
  { ext: 'PDF', name: 'Audited statements FY2025', size: '1.2 MB', by: 'Omar Al-Rashid', access: 'View only', date: '24 Sep' },
  { ext: 'DOCX', name: 'Intro call notes', size: '44 KB', by: 'Layla Haddad', access: 'Meridian only', date: '22 Sep' },
  { ext: 'PDF', name: 'Meridian fund overview', size: '2.8 MB', by: 'Layla Haddad', access: 'Participants', date: '18 Sep' },
]

export const slotDays = ['Tue 6 Oct', 'Wed 7 Oct', 'Thu 8 Oct']
export const slotTimes = ['11:00', '14:00', '16:30']
/** Slot keys are dayIndex * 3 + timeIndex; Tue 14:00 and Wed 14:00 start selected. */
export const initialSlots = [1, 4]

export const terms = [
  { label: 'Equity', value: '10.5%', prev: 'v2 10.0' },
  { label: 'Post-money', value: '$11.43M' },
  { label: 'Type', value: 'Equity' },
  { label: 'Board', value: 'Observer seat' },
]

export const keyDates = [
  { label: 'Term review call', date: '07 Oct' },
  { label: 'Offer expires', date: '17 Oct' },
  { label: 'Target agreement', date: '31 Oct' },
]

export const participants = [
  { initials: 'LH', name: 'Layla Haddad', org: 'Meridian', mine: true },
  { initials: 'FS', name: 'Faisal Saleh', org: 'Meridian', mine: true },
  { initials: 'OA', name: 'Omar Al-Rashid', org: 'Qafla', mine: false },
]
