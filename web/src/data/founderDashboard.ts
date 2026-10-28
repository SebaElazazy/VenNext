import type { Check } from './admin';
export type OfferState = `Under negotiation · v${number}` | 'Pending' | 'Changes requested' | 'Accepted' | 'Rejected';
export interface ReceivedOffer {
    who: string;
    kind: string;
    status: OfferState;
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
