import type { Industry, PartnershipType, Stage, Startup, Verification } from '../types';
import { apiJson, ApiError } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';
import { money } from '../lib/format';

const stages: Record<string, Stage> = {
    PreSeed: 'Pre-seed',
    'Pre-seed': 'Pre-seed',
    Seed: 'Seed',
    SeriesA: 'Series A',
    'Series A': 'Series A',
    Growth: 'Growth',
};
const partnerships: Record<string, PartnershipType> = {
    Equity: 'Equity',
    RevenueShare: 'Revenue share',
    'Revenue share': 'Revenue share',
    Buyout: 'Buyout',
    TemporaryPartnership: 'Temporary partnership',
    'Temporary partnership': 'Temporary partnership',
};
const verificationByNumber: Record<number, Verification> = {
    0: 'draft',
    1: 'in-review',
    2: 'changes-requested',
    3: 'rejected',
    4: 'verified',
};
const verificationByName: Record<string, Verification> = {
    Draft: 'draft',
    InReview: 'in-review',
    ChangesRequested: 'changes-requested',
    Rejected: 'rejected',
    Published: 'verified',
};

interface ApiStartup {
    id: string;
    name: string;
    tagline?: string | null;
    description?: string | null;
    category?: string | null;
    categoryName?: string | null;
    stage?: string | null;
    city?: string | null;
    country?: string | null;
    countryName?: string | null;
    terms?: {
        requiredAmount?: number | null;
        minTicket?: number | null;
        partnership?: string | null;
    } | null;
    financials?: { monthlyRevenue?: number | null } | null;
    status: number | string;
    foundedOn?: string | null;
    publishedAt?: string | null;
    employeeCount?: number | null;
}

export async function getStartups(): Promise<Startup[]> {
    const token = getSessionToken();
    const data = await apiJson<ApiStartup[]>('/api/v1/startups', { token });
    return data.map(mapStartup);
}

export async function getStartup(id: string): Promise<Startup | undefined> {
    const token = getSessionToken();
    try {
        const startup = await apiJson<ApiStartup>(`/api/v1/startups/${id}`, { token });
        return mapStartup(startup);
    } catch (error) {
        if (error instanceof ApiError && error.status === 404)
            return undefined;
        throw error;
    }
}

function mapStartup(startup: ApiStartup): Startup {
    const verification = typeof startup.status === 'number'
        ? verificationByNumber[startup.status]
        : verificationByName[startup.status];
    if (!verification)
        throw new Error('The server returned an unsupported startup status.');

    const revenue = nullableNumber(startup.financials?.monthlyRevenue);
    const published = startup.publishedAt ? Date.parse(startup.publishedAt) : 0;
    return {
        id: startup.id,
        name: startup.name,
        line: startup.tagline ?? '',
        pitch: startup.description ?? '',
        industry: (startup.categoryName ?? startup.category ?? '') as Industry | '',
        stage: startup.stage ? stages[startup.stage] ?? '' : '',
        city: startup.city ?? '',
        country: startup.countryName ?? startup.country ?? '',
        ask: nullableNumber(startup.terms?.requiredAmount),
        minTicket: nullableNumber(startup.terms?.minTicket),
        type: startup.terms?.partnership ? partnerships[startup.terms.partnership] ?? '' : '',
        verification,
        revenue: revenue === null ? '—' : money(revenue),
        founded: startup.foundedOn ?? '',
        team: startup.employeeCount ?? 0,
        published: Number.isFinite(published) ? published : 0,
    };
}

function nullableNumber(value: unknown): number | null {
    if (value === null || value === undefined)
        return null;
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}
