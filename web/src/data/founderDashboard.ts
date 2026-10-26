export type OfferState = 'Under negotiation · v3' | 'Pending' | 'Changes requested' | 'Rejected'

export interface ReceivedOffer {
  who: string
  kind: string
  status: OfferState
  amount: string
  type: string
  share: string
  valuation: string
  value: string
  expires: string
}

export const profileViews = [42, 38, 51, 47, 60, 55, 49, 58, 66, 71, 63, 70, 78, 74, 69, 81, 88, 92, 85, 79, 90, 97, 104, 96, 88, 101, 110, 118, 106, 122]

export const receivedOffers: ReceivedOffer[] = [
  { who: 'Meridian Gulf Partners', kind: 'Fund · Riyadh', status: 'Under negotiation · v3', amount: '$1,200,000', type: 'Equity', share: '10.5%', valuation: '$11.43M post', value: 'Distributor access, carrier ops', expires: '17 Oct' },
  { who: 'Sadeem Ventures', kind: 'Fund · Dubai', status: 'Pending', amount: '$1,500,000', type: 'Revenue share', share: '6% of revenue', valuation: '1.8× cap · 36 mo', value: 'Fleet financing partners', expires: '21 Oct' },
  { who: 'Nakheel Angels', kind: 'Syndicate · Jeddah', status: 'Changes requested', amount: '$500,000', type: 'Equity', share: '5.0%', valuation: '$10.0M post', value: 'Mentorship', expires: '12 Oct' },
]

export const readiness: [string, number][] = [
  ['Company information', 100],
  ['Problem & solution', 100],
  ['Team · 4 members', 100],
  ['Business model canvas', 100],
  ['Business plan', 80],
  ['Financial projection', 100],
  ['Investment requirements & terms', 100],
]

export const founderNotifications = [
  { t: 'New investment offer from Sadeem Ventures', when: '14:22', unread: true },
  { t: 'Meridian updated their offer to v3', when: 'Yest', unread: true },
  { t: 'Meeting reminder: Wed 7 Oct, 14:00', when: 'Yest', unread: true },
  { t: 'Document verification: Verified', when: '2 Sep', unread: false },
  { t: 'Qafla approved and published', when: '28 Aug', unread: false },
  { t: 'Business verification: Verified', when: '19 Aug', unread: false },
]
