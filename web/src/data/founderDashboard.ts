import type { Check } from './admin';
export type OfferState = `Under negotiation · v${number}` | 'Pending' | 'Changes requested' | 'Accepted' | 'Rejected' | 'Withdrawn' | 'Expired';
export interface ReceivedOffer {
    id: string;
    who: string;
    kind: string;
    status: OfferState;
    awaitingParty: string | null;
    amount: string;
    type: string;
    share: string;
    valuation: string;
    value: string;
    expires: string;
    deal?: string;
}
export interface FounderStartup {
    id: string;
    name: string;
    ask: number;
    askTerms: string;
    tags: string[];
}
export interface FounderDashboardData {
    startup: FounderStartup | null;
    views: number[];
    offers: ReceivedOffer[];
    readiness: number[];
    checks: [
        Check,
        Check,
        Check
    ];
}
