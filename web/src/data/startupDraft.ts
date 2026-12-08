import type { ValueAdded } from './investorProfile';
import type { Industry, PartnershipType, Stage } from '../types';
export const statusOptions = ['Idea', 'Building the product', 'Launched, pre-revenue', 'Generating revenue', 'Profitable'] as const;
export type CurrentStatus = (typeof statusOptions)[number];
export const investorTypeOptions = ['Any', 'Angel', 'Fund', 'Syndicate', 'Strategic'] as const;
export type InvestorType = (typeof investorTypeOptions)[number];
export const canvasFields = [
    ['partners', 'Key partners'],
    ['activities', 'Key activities'],
    ['resources', 'Key resources'],
    ['value', 'Value proposition'],
    ['relationships', 'Customer relationships'],
    ['segments', 'Customer segments'],
    ['channels', 'Channels'],
    ['costs', 'Cost structure'],
    ['revenue', 'Revenue streams'],
] as const;
export type CanvasKey = (typeof canvasFields)[number][0];
export const planFields = [
    ['summary', 'Executive summary'],
    ['market', 'Market analysis'],
    ['customers', 'Target customers'],
    ['competitors', 'Competitors'],
    ['marketing', 'Marketing strategy'],
    ['operations', 'Operations'],
    ['growth', 'Growth strategy'],
] as const;
export type PlanKey = (typeof planFields)[number][0];
export const finFields = [
    ['toDate', 'Revenue to date (USD)'],
    ['monthly', 'Monthly revenue (USD)'],
    ['annual', 'Annual revenue (USD)'],
    ['expenses', 'Monthly expenses (USD)'],
    ['net', 'Monthly profit or loss (USD)'],
    ['expRevenue', 'Expected revenue, next 12 months (USD)'],
    ['expExpenses', 'Expected expenses, next 12 months (USD)'],
    ['expGrowth', 'Expected growth, next 12 months (%)'],
    ['expProfit', 'Projected profit, next 12 months (USD)'],
] as const;
export type FinKey = (typeof finFields)[number][0];
export const signedFin: FinKey[] = ['net', 'expProfit'];
export interface TeamMember {
    name: string;
    role: string;
    experience: string;
}
export type ProfileStatus = 'draft' | 'in-review' | 'changes-requested' | 'rejected' | 'published';
export interface StartupDraft {
    id?: string;
    logoFileId?: string | null;
    logoUrl?: string | null;
    deckFileId?: string | null;
    deckUrl?: string | null;
    status: ProfileStatus;
    name: string;
    industry: Industry | '';
    founded: string;
    city: string;
    country: string;
    website: string;
    description: string;
    stage: Stage | '';
    employees: string;
    current: CurrentStatus | '';
    problem: string;
    solution: string;
    market: string;
    model: string;
    users: string;
    growth: string;
    team: TeamMember[];
    canvas: Record<CanvasKey, string>;
    plan: Record<PlanKey, string>;
    fin: Record<FinKey, string>;
    required: number;
    minTicket: number;
    maxTicket: number;
    purpose: string;
    investorType: InvestorType | '';
    expertise: ValueAdded[];
    partnership: PartnershipType | '';
    equity: string;
    duration: string;
    terms: string;
    deck: {
        name: string;
        size: string;
    } | null;
}
const blank = <K extends string>(fields: readonly (readonly [
    K,
    string
])[]) => Object.fromEntries(fields.map(([k]) => [k, ''])) as Record<K, string>;
export const emptyDraft: StartupDraft = {
    status: 'draft',
    logoFileId: null,
    logoUrl: null,
    deckFileId: null,
    deckUrl: null,
    name: '', industry: '', founded: '', city: '', country: '', website: '', description: '', stage: '', employees: '', current: '',
    problem: '', solution: '', market: '', model: '', users: '', growth: '',
    team: [{ name: '', role: '', experience: '' }],
    canvas: blank(canvasFields),
    plan: blank(planFields),
    fin: blank(finFields),
    required: 0, minTicket: 0, maxTicket: 0, purpose: '', investorType: '', expertise: [], partnership: '', equity: '', duration: '', terms: '',
    deck: null,
};
