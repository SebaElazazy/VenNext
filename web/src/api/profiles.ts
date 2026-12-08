import { apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';
import type { InvestorProfile as InvestorProfileShape } from '../data/investorProfile';
import { emptyInvestorProfile } from '../data/investorProfile';
import { partnershipOptions, stageOptions, valueOptions } from '../data/investorProfile';
import { industries } from '../data/startups';
import { countries } from '../data/auth';
import { emptyDraft, type StartupDraft } from '../data/startupDraft';

export async function getInvestorProfile(): Promise<InvestorProfileShape> {
    const token = getSessionToken();
    try {
        const profile = await apiJson<any>('/api/v1/profiles/me/investor', { token });
        const industryNames = (profile.industries ?? []);
        const preferred = industryNames
            .filter((item: any) => item.kind === 'Preferred')
            .map((item: any) => item.categoryName)
            .filter((name: string) => industries.includes(name as never));
        const expertise = industryNames
            .filter((item: any) => item.kind === 'Expertise')
            .map((item: any) => item.categoryName)
            .filter((name: string) => industries.includes(name as never));
        const stagesMask = Number(profile.stages ?? 0);
        const partnershipsMask = Number(profile.partnerships ?? 0);
        const valueAddedMask = Number(profile.valueAdded ?? 0);
        return {
            ...emptyInvestorProfile,
            background: profile.background ?? '',
            experience: profile.experience ?? '',
            minTicket: Number(profile.minTicket ?? 0),
            maxTicket: Number(profile.maxTicket ?? 0),
            industries: preferred as InvestorProfileShape['industries'],
            expertise: expertise as InvestorProfileShape['expertise'],
            stages: stageOptions.filter((_, index) => (stagesMask & (1 << index)) !== 0),
            partnerships: partnershipOptions.filter((_, index) => (partnershipsMask & (1 << index)) !== 0),
            geographies: (profile.geographies ?? [])
                .map((item: any) => item.countryName)
                .filter((name: string) => countries.includes(name)),
            investments: (profile.investments ?? []).map((item: any) => ({
                company: item.company ?? '',
                year: String(item.year ?? ''),
                amount: item.amount ?? '',
            })),
            valueAdded: valueOptions.filter((_, index) => (valueAddedMask & (1 << index)) !== 0),
            valueNote: profile.valueNote ?? '',
        };
    } catch {
        return emptyInvestorProfile;
    }
}

export async function getStartupDraft(): Promise<StartupDraft | undefined> {
    const token = getSessionToken();
    try {
        const startups = await apiJson<any[]>('/api/v1/startups/mine', { token });
        const s = startups[0];
        if (!s) return undefined;
        const team = (s.team ?? []).map((member: any) => ({
            name: member.name ?? '',
            role: member.role ?? '',
            experience: member.experience ?? '',
        }));
        const status = s.status === 'InReview' ? 'in-review'
            : s.status === 'Published' ? 'published'
            : 'draft';
        return {
            ...emptyDraft,
            id: s.id,
            status,
            name: s.name ?? '',
            industry: s.categoryName ?? '',
            founded: s.foundedOn ? String(s.foundedOn).slice(0, 7) : '',
            city: s.city ?? '',
            country: s.countryName ?? '',
            website: s.website ?? '',
            description: s.description ?? '',
            stage: s.stage ?? '',
            employees: s.employeeCount != null ? String(s.employeeCount) : '',
            current: s.currentStatus ?? '',
            problem: s.problem ?? '',
            solution: s.solution ?? '',
            market: s.targetMarket ?? '',
            model: s.businessModel ?? '',
            users: s.userCount != null ? String(s.userCount) : '',
            growth: s.growthPercent != null ? String(s.growthPercent) : '',
            team: team.length ? team : emptyDraft.team,
            canvas: s.canvas ? {
                partners: s.canvas.partners ?? '',
                activities: s.canvas.activities ?? '',
                resources: s.canvas.resources ?? '',
                value: s.canvas.valueProposition ?? '',
                relationships: s.canvas.relationships ?? '',
                segments: s.canvas.segments ?? '',
                channels: s.canvas.channels ?? '',
                costs: s.canvas.costs ?? '',
                revenue: s.canvas.revenue ?? '',
            } : emptyDraft.canvas,
            plan: s.plan ? {
                summary: s.plan.summary ?? '',
                market: s.plan.market ?? '',
                customers: s.plan.customers ?? '',
                competitors: s.plan.competitors ?? '',
                marketing: s.plan.marketing ?? '',
                operations: s.plan.operations ?? '',
                growth: s.plan.growth ?? '',
            } : emptyDraft.plan,
            fin: s.financials ? {
                toDate: s.financials.revenueToDate != null ? String(s.financials.revenueToDate) : '',
                monthly: s.financials.monthlyRevenue != null ? String(s.financials.monthlyRevenue) : '',
                annual: s.financials.annualRevenue != null ? String(s.financials.annualRevenue) : '',
                expenses: s.financials.monthlyExpenses != null ? String(s.financials.monthlyExpenses) : '',
                net: s.financials.monthlyNet != null ? String(s.financials.monthlyNet) : '',
                expRevenue: s.financials.expectedRevenue != null ? String(s.financials.expectedRevenue) : '',
                expExpenses: s.financials.expectedExpenses != null ? String(s.financials.expectedExpenses) : '',
                expGrowth: s.financials.expectedGrowthPercent != null ? String(s.financials.expectedGrowthPercent) : '',
                expProfit: s.financials.expectedProfit != null ? String(s.financials.expectedProfit) : '',
            } : emptyDraft.fin,
            required: Number(s.terms?.requiredAmount ?? 0),
            minTicket: Number(s.terms?.minTicket ?? 0),
            maxTicket: Number(s.terms?.maxTicket ?? 0),
            purpose: s.terms?.purpose ?? '',
            investorType: s.terms?.preferredInvestorType ?? '',
            partnership: s.terms?.partnership ?? '',
            equity: s.terms?.equityPercent != null ? String(s.terms.equityPercent) : '',
            duration: s.terms?.durationMonths != null ? String(s.terms.durationMonths) : '',
            terms: s.terms?.termsNote ?? '',
            deck: null,
        };
    } catch {
        return undefined;
    }
}

export async function updateProfile(body: any, token: string) {
    return apiRequest('/api/v1/profiles/me', { method: 'PUT', body, token });
}

export async function upsertInvestorProfile(body: any, token: string) {
    return apiRequest('/api/v1/profiles/me/investor', { method: 'PUT', body, token });
}

export async function registerFileAsset(body: {
    path: string;
    originalName: string;
    contentType: string;
    sizeBytes: number;
}) {
    return apiJson('/api/v1/profiles/me/files', {
        method: 'POST',
        body,
    });
}
