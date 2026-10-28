import type { PartnershipType } from '../types';
export const structures: {
    label: PartnershipType;
    hint: string;
}[] = [
    { label: 'Equity', hint: 'Cash for a share of the company.' },
    { label: 'Revenue share', hint: 'Repaid from monthly revenue, up to a cap.' },
    { label: 'Buyout', hint: 'Acquire part or all of the company.' },
    { label: 'Temporary partnership', hint: 'Fixed term, paid from profit.' },
];
export const conditions = ['Board observer seat', 'Pro-rata rights in the next round', 'Quarterly information rights', 'Use of funds as stated in profile'];
export const contributions = ['Mentorship', 'Industry knowledge', 'Business connections', 'Customer access', 'Supplier access', 'Management experience', 'Technical expertise'];
export interface CounterRow {
    term: string;
    ours: string;
    theirs: string;
    change: string;
    same: boolean;
}
export interface Counter {
    received: string;
    respondBy: string;
    quote: string;
    rows: CounterRow[];
}
export interface OfferContext {
    from: string;
    founder: string;
    founderFull: string;
    maxEquity: number;
    ticketMin: number;
    ticketMax: number;
    lastRound: string;
    returnCap: string;
    offerId: string;
    dealId: string;
    counter?: Counter;
}
