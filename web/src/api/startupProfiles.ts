import { apiJson, ApiError } from '../lib/apiClient';
import type { CanvasCell, Doc, StartupProfile } from '../data/startupProfile';
import { money } from '../lib/format';

interface StartupDto {
    id: string;
    ownerName: string;
    ownerOrganization: string;
    name: string;
    foundedOn: string | null;
    city: string;
    countryName: string | null;
    website: string;
    tagline: string;
    description: string;
    problem: string | null;
    solution: string | null;
    targetMarket: string | null;
    businessModel: string | null;
    userCount: number | null;
    growthPercent: number | null;
    employeeCount: number | null;
    canvas: {
        partners: string;
        activities: string;
        resources: string;
        valueProposition: string;
        relationships: string;
        segments: string;
        channels: string;
        costs: string;
        revenue: string;
    };
    plan: {
        summary: string;
        market: string;
        customers: string;
        competitors: string;
        marketing: string;
        operations: string;
        growth: string;
    };
    financials: {
        revenueToDate: number | null;
        monthlyRevenue: number | null;
        annualRevenue: number | null;
        monthlyExpenses: number | null;
        monthlyNet: number | null;
        expectedRevenue: number | null;
        expectedExpenses: number | null;
        expectedGrowthPercent: number | null;
        expectedProfit: number | null;
    };
    terms: {
        requiredAmount: number | null;
        minTicket: number | null;
        maxTicket: number | null;
        purpose: string;
        preferredInvestorType: string | null;
        partnership: string | null;
        equityPercent: number | null;
        durationMonths: number | null;
        termsNote: string;
    };
    team: { id: string; name: string; role: string; experience: string }[];
    documents: {
        fileId: string;
        name: string;
        contentType: string;
        sizeBytes: number;
        access: number | string;
    }[];
}

export async function getStartupProfile(id: string): Promise<StartupProfile | undefined> {
    try {
        const startup = await apiJson<StartupDto>(`/api/v1/startups/${id}`);
        return mapStartupProfile(startup);
    } catch (error) {
        if (error instanceof ApiError && error.status === 404)
            return undefined;
        throw error;
    }
}

function mapStartupProfile(startup: StartupDto): StartupProfile {
    const canvas: CanvasCell[] = [
        ['Key partners', startup.canvas.partners],
        ['Key activities', startup.canvas.activities],
        ['Key resources', startup.canvas.resources],
        ['Value proposition', startup.canvas.valueProposition],
        ['Customer relationships', startup.canvas.relationships],
        ['Customer segments', startup.canvas.segments],
        ['Channels', startup.canvas.channels],
        ['Cost structure', startup.canvas.costs],
        ['Revenue streams', startup.canvas.revenue],
    ].filter(([, body]) => Boolean(body)).map(([label, body]) => ({ label, body }));
    const plans = Object.values(startup.plan).filter(Boolean).length;
    const monthlyRevenue = startup.financials.monthlyRevenue;
    const first = startup.ownerName.trim().split(/\s+/)[0] ?? '';

    return {
        logo: startup.name.trim().charAt(0).toUpperCase() || '—',
        tagline: startup.tagline,
        location: [startup.city, startup.countryName].filter(Boolean).join(', '),
        founded: startup.foundedOn?.slice(0, 4) ?? '—',
        web: startup.website,
        overview: startup.description,
        pillars: [
            { title: 'Problem', body: startup.problem ?? '' },
            { title: 'Solution', body: startup.solution ?? '' },
            { title: 'Target market', body: startup.targetMarket ?? '' },
        ].filter(pillar => Boolean(pillar.body)),
        modelHeadline: startup.businessModel ?? '',
        canvas,
        planSections: `${plans} of 7 sections provided`,
        metrics: [
            startup.employeeCount == null ? null : { value: startup.employeeCount.toLocaleString('en-US'), label: 'Employees' },
            startup.userCount == null ? null : { value: startup.userCount.toLocaleString('en-US'), label: 'Users' },
            startup.growthPercent == null ? null : { value: `${startup.growthPercent}%`, label: 'Growth' },
        ].filter((metric): metric is { value: string; label: string } => metric !== null),
        revenue: {
            actual: monthlyRevenue == null ? [] : [Number(monthlyRevenue)],
            max: Math.max(Number(monthlyRevenue ?? 0), 1),
            labels: monthlyRevenue == null ? [] : ['Monthly'],
        },
        finance: [
            ['Revenue to date', formatMoney(startup.financials.revenueToDate)],
            ['Monthly revenue', formatMoney(monthlyRevenue)],
            ['Annual revenue', formatMoney(startup.financials.annualRevenue)],
            ['Monthly expenses', formatMoney(startup.financials.monthlyExpenses)],
            ['Monthly net', formatMoney(startup.financials.monthlyNet)],
            ['Expected revenue', formatMoney(startup.financials.expectedRevenue)],
            ['Expected expenses', formatMoney(startup.financials.expectedExpenses)],
            ['Expected growth', formatPercent(startup.financials.expectedGrowthPercent)],
            ['Expected profit', formatMoney(startup.financials.expectedProfit)],
        ],
        team: startup.team.map(member => ({
            name: member.name,
            initials: initials(member.name),
            role: member.role,
            bio: member.experience,
        })),
        funds: [],
        terms: [
            ['Funding purpose', startup.terms.purpose || '—'],
            ['Preferred investor type', startup.terms.preferredInvestorType ?? '—'],
            ['Partnership', formatPartnership(startup.terms.partnership)],
            ['Equity', formatPercent(startup.terms.equityPercent)],
            ['Duration', startup.terms.durationMonths == null ? '—' : `${startup.terms.durationMonths} months`],
            ['Terms note', startup.terms.termsNote || '—'],
        ],
        docs: startup.documents.map(mapDocument),
        verification: [],
        maxTicket: startup.terms.maxTicket,
        offersReceived: null,
        committedPct: null,
        rep: {
            name: startup.ownerName,
            first,
            initials: initials(startup.ownerName),
            role: startup.ownerOrganization,
        },
    };
}

function mapDocument(document: StartupDto['documents'][number]): Doc {
    const accessValue = typeof document.access === 'number'
        ? ['Download', 'After first contact', 'In Deal Room only'][document.access]
        : ({
            Download: 'Download',
            AfterFirstContact: 'After first contact',
            DealRoomOnly: 'In Deal Room only',
        } as Record<string, Doc['access']>)[document.access];
    if (!accessValue)
        throw new Error('The server returned an unsupported startup document access level.');
    const extension = document.name.split('.').pop()?.toUpperCase()
        || document.contentType.split('/').pop()?.toUpperCase()
        || 'FILE';
    return {
        fileId: document.fileId,
        ext: extension,
        name: document.name,
        size: `${(document.sizeBytes / 1024 / 1024).toFixed(1)} MB`,
        access: accessValue as Doc['access'],
    };
}

function formatMoney(value: number | null): string {
    return value == null ? '—' : money(Number(value));
}

function formatPercent(value: number | null): string {
    return value == null ? '—' : `${value}%`;
}

function formatPartnership(value: string | null): string {
    if (!value)
        return '—';
    return ({
        RevenueShare: 'Revenue share',
        TemporaryPartnership: 'Temporary partnership',
    } as Record<string, string>)[value] ?? value;
}

function initials(name: string): string {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('');
}
