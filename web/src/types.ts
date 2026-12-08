export type Role = 'founder' | 'investor' | 'admin';
export type Verification = 'verified' | 'in-review' | 'changes-requested' | 'draft' | 'rejected';
export type Industry = 'Logistics' | 'Health' | 'Fintech' | 'Energy' | 'Education' | 'Proptech';
export type Stage = 'Pre-seed' | 'Seed' | 'Series A' | 'Growth';
export type PartnershipType = 'Equity' | 'Revenue share' | 'Buyout' | 'Temporary partnership';
export interface Startup {
    id: string;
    name: string;
    line: string;
    pitch: string;
    industry: Industry | '';
    stage: Stage | '';
    city: string;
    country: string;
    ask: number | null;
    minTicket: number | null;
    type: PartnershipType | '';
    verification: Verification;
    revenue: string;
    founded: string;
    team: number;
    published: number;
}
export interface User {
    name: string;
    initials: string;
    org: string;
    role: Role;
}
