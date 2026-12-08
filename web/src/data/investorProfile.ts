import type { Industry, PartnershipType, Stage } from '../types';
export const experienceOptions = ['Under 2 years', '2–5 years', '5–10 years', '10+ years'] as const;
export type Experience = (typeof experienceOptions)[number];
export const stageOptions: Stage[] = ['Pre-seed', 'Seed', 'Series A', 'Growth'];
export const partnershipOptions: PartnershipType[] = ['Equity', 'Revenue share', 'Buyout', 'Temporary partnership'];
export const valueOptions = [
    'Mentorship',
    'Industry knowledge',
    'Business connections',
    'Marketing expertise',
    'Technical expertise',
    'Management experience',
    'Customer access',
    'Supplier access',
] as const;
export type ValueAdded = (typeof valueOptions)[number];
export interface PastInvestment {
    company: string;
    year: string;
    amount: string;
}
export interface InvestorProfile {
    photoFileId?: string | null;
    photoUrl?: string | null;
    background: string;
    experience: Experience | '';
    expertise: Industry[];
    industries: Industry[];
    stages: Stage[];
    minTicket: number;
    maxTicket: number;
    partnerships: PartnershipType[];
    geographies: string[];
    investments: PastInvestment[];
    valueAdded: ValueAdded[];
    valueNote: string;
}
export const emptyInvestorProfile: InvestorProfile = {
    photoFileId: null,
    photoUrl: null,
    background: '',
    experience: '',
    expertise: [],
    industries: [],
    stages: [],
    minTicket: 0,
    maxTicket: 0,
    partnerships: [],
    geographies: [],
    investments: [],
    valueAdded: [],
    valueNote: '',
};
