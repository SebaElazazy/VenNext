export type SentStatus = 'Under negotiation' | 'Changes requested' | 'Pending' | 'Accepted' | 'Expired' | 'Withdrawn' | 'Rejected';
export interface ThesisMatch {
    id: string;
    name: string;
    meta: string;
    ask: string;
    line: string;
    why: string;
}
export interface SentOffer {
    id: string;
    name: string;
    amt: string;
    terms: string;
    exp: string;
    status: SentStatus;
    href: string;
    cta: string;
}
export interface Favorite {
    id: string;
    n: string;
    m: string;
}
export interface PastDeal {
    name: string;
    meta: string;
    terms: string;
    amt: string;
}
export interface InvestorDashboardData {
    thesis: string | null;
    matches: ThesisMatch[] | null;
    sentOffers: SentOffer[];
    favorites: Favorite[] | null;
    history: PastDeal[] | null;
    committed: number | null;
}
