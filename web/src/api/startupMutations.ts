import { apiErrorFromResponse, apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';
import { parseAmount } from '../lib/startupDraft';
import { getCategories, getCountries } from './referenceData';
import { emptyDraft, type StartupDraft } from '../data/startupDraft';

const stageToApi: Record<string, string> = {
    'Pre-seed': 'PreSeed',
    Seed: 'Seed',
    'Series A': 'SeriesA',
    Growth: 'Growth',
};
const statusToApi: Record<string, string> = {
    Idea: 'Idea',
    'Building the product': 'BuildingTheProduct',
    'Launched, pre-revenue': 'LaunchedPreRevenue',
    'Generating revenue': 'GeneratingRevenue',
    Profitable: 'Profitable',
};
const partnershipToApi: Record<string, string> = {
    Equity: 'Equity',
    'Revenue share': 'RevenueShare',
    Buyout: 'Buyout',
    'Temporary partnership': 'TemporaryPartnership',
};
const statusFromApi: Record<string, StartupDraft['status']> = {
    Draft: 'draft',
    InReview: 'in-review',
    ChangesRequested: 'changes-requested',
    Rejected: 'rejected',
    Published: 'published',
};
const statusFromApiNumber: Record<number, StartupDraft['status']> = {
    0: 'draft',
    1: 'in-review',
    2: 'changes-requested',
    3: 'rejected',
    4: 'published',
};

export async function startupDraftToRequest(draft: StartupDraft, isCreate = true) {
    const [categories, countries] = await Promise.all([getCategories(), getCountries()]);
    const categoryId = categories.find(category => category.name === draft.industry)?.id;
    const countryId = countries.find(country => country.name === draft.country)?.id;
    if (categoryId === undefined)
        throw new Error('The selected startup industry is not available. Reload the page and choose it again.');
    if (countryId === undefined)
        throw new Error('The selected country is not available. Reload the page and choose it again.');
    const stage = draft.stage ? stageToApi[draft.stage] : null;
    const currentStatus = draft.current ? statusToApi[draft.current] : null;
    const partnership = draft.partnership ? partnershipToApi[draft.partnership] : null;
    if (draft.stage && !stage)
        throw new Error('The selected startup stage is not supported.');
    if (draft.current && !currentStatus)
        throw new Error('The selected startup status is not supported.');
    if (draft.partnership && !partnership)
        throw new Error('The selected partnership type is not supported.');
    return {
        name: draft.name,
        categoryId,
        foundedOn: draft.founded ? `${draft.founded}-01` : null,
        city: draft.city,
        countryId,
        website: draft.website,
        tagline: isCreate ? '' : undefined,
        description: draft.description,
        stage,
        employeeCount: draft.employees ? Number(draft.employees) : null,
        currentStatus,
        problem: draft.problem,
        solution: draft.solution,
        targetMarket: draft.market,
        businessModel: draft.model,
        userCount: draft.users ? Number(draft.users.replace(/,/g, '')) : null,
        growthPercent: draft.growth ? parseAmount(draft.growth) : null,
        canvas: {
            partners: draft.canvas.partners,
            activities: draft.canvas.activities,
            resources: draft.canvas.resources,
            valueProposition: draft.canvas.value,
            relationships: draft.canvas.relationships,
            segments: draft.canvas.segments,
            channels: draft.canvas.channels,
            costs: draft.canvas.costs,
            revenue: draft.canvas.revenue,
        },
        plan: {
            summary: draft.plan.summary,
            market: draft.plan.market,
            customers: draft.plan.customers,
            competitors: draft.plan.competitors,
            marketing: draft.plan.marketing,
            operations: draft.plan.operations,
            growth: draft.plan.growth,
        },
        financials: {
            revenueToDate: parseAmount(draft.fin.toDate),
            monthlyRevenue: parseAmount(draft.fin.monthly),
            annualRevenue: parseAmount(draft.fin.annual),
            monthlyExpenses: parseAmount(draft.fin.expenses),
            monthlyNet: parseAmount(draft.fin.net),
            expectedRevenue: parseAmount(draft.fin.expRevenue),
            expectedExpenses: parseAmount(draft.fin.expExpenses),
            expectedGrowthPercent: parseAmount(draft.fin.expGrowth),
            expectedProfit: parseAmount(draft.fin.expProfit),
        },
        terms: {
            requiredAmount: draft.required,
            minTicket: draft.minTicket,
            maxTicket: draft.maxTicket,
            purpose: draft.purpose,
            preferredInvestorType: draft.investorType,
            preferredExpertise: draft.expertise.reduce((mask, item) => {
                const index = ['Mentorship', 'Industry knowledge', 'Business connections', 'Marketing expertise', 'Technical expertise', 'Management experience', 'Customer access', 'Supplier access'].indexOf(item);
                return index >= 0 ? mask | (1 << index) : mask;
            }, 0),
            partnership,
            equityPercent: draft.partnership === 'Equity' ? parseAmount(draft.equity) : null,
            durationMonths: draft.partnership === 'Revenue share' || draft.partnership === 'Temporary partnership'
                ? Number(draft.duration)
                : null,
            termsNote: draft.terms,
        },
        team: draft.team,
        logoFileId: draft.logoFileId ?? null,
        deckFileId: draft.deckFileId ?? null,
    };
}

export async function getStartupDraft(): Promise<StartupDraft | undefined> {
    const token = getSessionToken();
    const startups = await apiJson<any[]>('/api/v1/startups/mine', { token });
    const startup = startups[0];
    if (!startup)
        return undefined;
    const status = typeof startup.status === 'number'
        ? statusFromApiNumber[startup.status]
        : statusFromApi[startup.status];
    if (!status)
        throw new Error('The server returned an unsupported startup status.');

    const pitchDeck = (startup.documents ?? []).find((document: any) =>
        document.purpose === 0 || document.purpose === 'PitchDeck');
    const stageFromApi: Record<string, StartupDraft['stage']> = {
        PreSeed: 'Pre-seed',
        Seed: 'Seed',
        SeriesA: 'Series A',
        Growth: 'Growth',
    };
    const currentStatusFromApi: Record<string, StartupDraft['current']> = {
        Idea: 'Idea',
        BuildingTheProduct: 'Building the product',
        LaunchedPreRevenue: 'Launched, pre-revenue',
        GeneratingRevenue: 'Generating revenue',
        Profitable: 'Profitable',
    };
    const partnershipFromApi: Record<string, StartupDraft['partnership']> = {
        Equity: 'Equity',
        RevenueShare: 'Revenue share',
        Buyout: 'Buyout',
        TemporaryPartnership: 'Temporary partnership',
    };

    return {
        ...emptyDraft,
        id: startup.id,
        status,
        logoFileId: startup.logoFileId ?? null,
        logoUrl: null,
        deckFileId: pitchDeck?.fileId ?? null,
        deckUrl: null,
        name: startup.name ?? '',
        industry: startup.categoryName ?? '',
        founded: startup.foundedOn ? String(startup.foundedOn).slice(0, 7) : '',
        city: startup.city ?? '',
        country: startup.countryName ?? '',
        website: startup.website ?? '',
        description: startup.description ?? '',
        stage: stageFromApi[startup.stage] ?? '',
        employees: startup.employeeCount != null ? String(startup.employeeCount) : '',
        current: currentStatusFromApi[startup.currentStatus] ?? '',
        problem: startup.problem ?? '',
        solution: startup.solution ?? '',
        market: startup.targetMarket ?? '',
        model: startup.businessModel ?? '',
        users: startup.userCount != null ? String(startup.userCount) : '',
        growth: startup.growthPercent != null ? String(startup.growthPercent) : '',
        team: (startup.team ?? []).map((member: any) => ({
            name: member.name ?? '',
            role: member.role ?? '',
            experience: member.experience ?? '',
        })),
        canvas: startup.canvas ? {
            partners: startup.canvas.partners ?? '',
            activities: startup.canvas.activities ?? '',
            resources: startup.canvas.resources ?? '',
            value: startup.canvas.valueProposition ?? '',
            relationships: startup.canvas.relationships ?? '',
            segments: startup.canvas.segments ?? '',
            channels: startup.canvas.channels ?? '',
            costs: startup.canvas.costs ?? '',
            revenue: startup.canvas.revenue ?? '',
        } : emptyDraft.canvas,
        plan: startup.plan ?? emptyDraft.plan,
        fin: startup.financials ? {
            toDate: startup.financials.revenueToDate != null ? String(startup.financials.revenueToDate) : '',
            monthly: startup.financials.monthlyRevenue != null ? String(startup.financials.monthlyRevenue) : '',
            annual: startup.financials.annualRevenue != null ? String(startup.financials.annualRevenue) : '',
            expenses: startup.financials.monthlyExpenses != null ? String(startup.financials.monthlyExpenses) : '',
            net: startup.financials.monthlyNet != null ? String(startup.financials.monthlyNet) : '',
            expRevenue: startup.financials.expectedRevenue != null ? String(startup.financials.expectedRevenue) : '',
            expExpenses: startup.financials.expectedExpenses != null ? String(startup.financials.expectedExpenses) : '',
            expGrowth: startup.financials.expectedGrowthPercent != null ? String(startup.financials.expectedGrowthPercent) : '',
            expProfit: startup.financials.expectedProfit != null ? String(startup.financials.expectedProfit) : '',
        } : emptyDraft.fin,
        required: Number(startup.terms?.requiredAmount ?? 0),
        minTicket: Number(startup.terms?.minTicket ?? 0),
        maxTicket: Number(startup.terms?.maxTicket ?? 0),
        purpose: startup.terms?.purpose ?? '',
        investorType: startup.terms?.preferredInvestorType ?? '',
        expertise: valueOptionsFromMask(Number(startup.terms?.preferredExpertise ?? 0)),
        partnership: partnershipFromApi[startup.terms?.partnership] ?? '',
        equity: startup.terms?.equityPercent != null ? String(startup.terms.equityPercent) : '',
        duration: startup.terms?.durationMonths != null ? String(startup.terms.durationMonths) : '',
        terms: startup.terms?.termsNote ?? '',
        deck: pitchDeck ? {
            name: pitchDeck.name ?? '',
            size: `${(Number(pitchDeck.sizeBytes ?? 0) / 1024 / 1024).toFixed(1)} MB`,
        } : null,
    };
}

function valueOptionsFromMask(mask: number) {
    const options = ['Mentorship', 'Industry knowledge', 'Business connections', 'Marketing expertise', 'Technical expertise', 'Management experience', 'Customer access', 'Supplier access'];
    return options.filter((_, index) => (mask & (1 << index)) !== 0) as StartupDraft['expertise'];
}

export async function createStartup(body: unknown) {
    const token = getSessionToken();
    const startup = await apiJson<any>('/api/v1/startups', {
        method: 'POST',
        body,
        token,
    });
    if (!startup || typeof startup.id !== 'string')
        throw new Error('The server did not confirm startup creation.');
    return startup;
}

export async function updateStartup(id: string, body: unknown) {
    const token = getSessionToken();
    const startup = await apiJson<any>(`/api/v1/startups/${id}`, {
        method: 'PUT',
        body,
        token,
    });
    if (!startup || startup.id !== id)
        throw new Error('The server did not confirm the startup update.');
    return startup;
}

export async function submitStartupForReview(id: string): Promise<void> {
    const token = getSessionToken();
    const response = await apiRequest(`/api/v1/startups/${id}/submit`, {
        method: 'POST',
        token,
    });
    if (!response.ok)
        throw await apiErrorFromResponse(response);
}