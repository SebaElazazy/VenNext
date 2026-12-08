import { ApiError, apiJson } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';
import type { FounderDashboardData, OfferState, ReceivedOffer } from '../data/founderDashboard';
import type { InvestorDashboardData, SentOffer, SentStatus } from '../data/investorDashboard';
import type { AdminConsoleData, Check } from '../data/admin';
import { money, relativeTime } from '../lib/format';
import { getInvestorProfile } from './investorProfile';
import { investorThesisLine } from '../lib/investorThesis';

const offerStatuses = ['Pending', 'Under negotiation', 'Changes requested', 'Accepted', 'Rejected', 'Withdrawn', 'Expired'];
const valueAddedLabels = [
    'Mentorship',
    'Industry knowledge',
    'Business connections',
    'Marketing expertise',
    'Technical expertise',
    'Management experience',
    'Customer access',
    'Supplier access',
];

interface OfferSummaryDto {
    id: string;
    code: string;
    startupId: string;
    startupName: string;
    status: number | string;
    investorName?: string | null;
    currentAmount?: number | null;
    partnershipType?: string | null;
    percentage?: number | null;
    valueAdded?: number | null;
    expiresOn?: string | null;
    dealId?: string | null;
    versionNumber?: number;
    awaitingParty?: string | number | null;
}

interface FounderDashboardDto {
    startup: {
        id: string;
        name: string;
        categoryName?: string | null;
        stage?: string | null;
        terms?: { requiredAmount?: number | null; partnership?: string | null; purpose?: string | null } | null;
    } | null;
    profileViews: number;
    profileViewsByDay: number[];
    readiness: { step: string; percent: number }[];
    checks?: { type: number | string; status: number | string }[];
}

interface InvestorDashboardDto {
    sentOffers: OfferSummaryDto[];
    favorites: {
        startupId: string;
        name: string;
        categoryName: string | null;
        countryName: string | null;
        stage: string | null;
    }[];
}

interface AdminDashboardDto {
    stats: {
        users: number;
        startups: number;
        investors: number;
        offers: number;
        accepted: number;
    };
    industries: {
        id: number;
        name: string;
        startupCount: number;
        offerCount: number;
    }[];
    queue: {
        id: string;
        code: string;
        name: string;
        ownerName: string;
        categoryName: string | null;
        countryName: string | null;
        submittedAt: string | null;
        checks: { type: number | string; status: number | string }[];
    }[];
    offerMonitoring: {
        id: string;
        pair: string;
        amount: number | null;
        status: number | string;
    }[];
    reports: {
        id: string;
        reason: string;
        status: number | string;
        createdAt: string;
    }[];
}

export async function getFounderDashboard(): Promise<FounderDashboardData> {
    const token = getSessionToken();
    const raw = await apiJson<FounderDashboardDto>('/api/v1/dashboards/founder', { token });
    if (!Array.isArray(raw.profileViewsByDay) || raw.profileViewsByDay.length !== 30 ||
        raw.profileViewsByDay.some(value => !Number.isFinite(value) || value < 0))
        throw new Error('The server returned invalid profile-view statistics.');
    const offerDtos = raw.startup
        ? await apiJson<OfferSummaryDto[]>(`/api/v1/offers/startup/${raw.startup.id}`, { token })
        : [];
    return {
        startup: raw.startup ? {
            id: raw.startup.id,
            name: raw.startup.name,
            ask: Number(raw.startup.terms?.requiredAmount ?? 0),
            askTerms: raw.startup.terms?.partnership ?? 'Investment terms',
            tags: [raw.startup.categoryName, raw.startup.stage].filter((tag): tag is string => Boolean(tag)),
        } : null,
        views: raw.profileViewsByDay,
        offers: offerDtos.map(mapReceivedOffer),
        readiness: mapReadiness(raw.readiness),
        checks: mapChecks(raw.checks),
    };
}

export async function getInvestorDashboard(): Promise<InvestorDashboardData> {
    const token = getSessionToken();
    const [raw, profile] = await Promise.all([
        apiJson<InvestorDashboardDto>('/api/v1/dashboards/investor', { token }),
        getInvestorProfile().catch(error => {
            if (error instanceof ApiError && error.status === 404)
                return null;
            throw error;
        }),
    ]);
    return {
        thesis: profile
            ? investorThesisLine(profile.industries, profile.stages, profile.minTicket, profile.maxTicket, profile.geographies)
            : null,
        matches: null,
        sentOffers: raw.sentOffers.map(mapSentOffer),
        favorites: raw.favorites.map(favorite => ({
            id: favorite.startupId,
            n: favorite.name,
            m: [favorite.categoryName, favorite.countryName, favorite.stage].filter(Boolean).join(' · '),
        })),
        history: null,
        committed: null,
    };
}

export async function getAdminConsole(): Promise<AdminConsoleData> {
    const token = getSessionToken();
    const raw = await apiJson<AdminDashboardDto>('/api/v1/dashboards/admin', { token });
    if (!Array.isArray(raw.industries) ||
        raw.industries.some(industry => !Number.isInteger(industry.startupCount) || !Number.isInteger(industry.offerCount)) ||
        !Array.isArray(raw.offerMonitoring))
        throw new Error('The admin dashboard response is incomplete. Restart the API and try again.');
    return {
        stats: raw.stats,
        industries: raw.industries.map(industry => [
            industry.name,
            industry.offerCount,
            industry.startupCount,
        ] as [string, number, number]),
        queue: raw.queue.map(item => ({
            id: item.id,
            code: item.code,
            name: item.name,
            meta: [item.categoryName, item.countryName].filter(Boolean).join(' · '),
            rep: item.ownerName,
            submitted: item.submittedAt ? new Date(item.submittedAt) : null,
            checks: mapChecks(item.checks),
        })),
        offerMonitoring: raw.offerMonitoring.map(offer => ({
            id: offer.id,
            pair: offer.pair,
            amt: offer.amount == null ? '—' : money(Number(offer.amount)),
            status: statusName(offer.status) as AdminConsoleData['offerMonitoring'][number]['status'],
        })),
        reports: raw.reports.map(report => ({
            id: report.id,
            status: reportStatusName(report.status),
            open: reportStatusIsOpen(report.status),
            when: formatRelativeTime(report.createdAt),
            t: report.reason,
        })),
    };
}

function mapReceivedOffer(dto: OfferSummaryDto): ReceivedOffer {
    const status = statusName(dto.status);
    const amount = dto.currentAmount == null ? null : Number(dto.currentAmount);
    const percentage = dto.percentage == null ? null : Number(dto.percentage);
    const impliedValuation = status === 'Under negotiation' || status === 'Pending'
        ? (amount != null && percentage && dto.partnershipType === 'Equity' ? money(amount / (percentage / 100)) : '—')
        : '—';
    const expires = dto.expiresOn ? formatDate(dto.expiresOn) : '—';
    return {
        id: dto.id,
        who: dto.investorName ?? 'Investor',
        kind: 'Investment offer',
        status: (status === 'Under negotiation' ? `Under negotiation · v${dto.versionNumber ?? 1}` : status) as OfferState,
        awaitingParty: dto.awaitingParty === 0 ? 'Founder'
            : dto.awaitingParty === 1 ? 'Investor'
                : typeof dto.awaitingParty === 'string' ? dto.awaitingParty : null,
        amount: amount == null ? '—' : money(amount),
        type: displayPartnership(dto.partnershipType),
        share: percentage == null ? '—' : `${percentage}%`,
        valuation: impliedValuation,
        value: mapValueAdded(dto.valueAdded ?? 0),
        expires,
        deal: dto.dealId ?? undefined,
    };
}

function mapSentOffer(dto: OfferSummaryDto): SentOffer {
    const statusNameValue = statusName(dto.status);
    const status = (statusNameValue === 'Under negotiation' ? 'Under negotiation' : statusNameValue) as SentStatus;
    const hasDeal = Boolean(dto.dealId);
    const awaitingInvestor = dto.awaitingParty === 'Investor' || dto.awaitingParty === 1;
    return {
        id: dto.code,
        name: dto.startupName,
        amt: dto.currentAmount == null ? '—' : money(Number(dto.currentAmount)),
        terms: displayPartnership(dto.partnershipType),
        exp: dto.expiresOn ? formatDate(dto.expiresOn) : '—',
        status,
        href: hasDeal
            ? `/deals/${dto.dealId}`
            : awaitingInvestor
                ? `/startups/${dto.startupId}/offer?stage=counter&offerId=${dto.id}`
                : `/startups/${dto.startupId}`,
        cta: hasDeal ? 'Open Deal Room' : awaitingInvestor ? 'Respond' : 'View offer',
    };
}

function statusName(value: number | string): string {
    const name = typeof value === 'number'
        ? offerStatuses[value]
        : offerStatuses.find(status => status.toLowerCase() === value.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase());
    if (!name)
        throw new Error('The server returned an unsupported offer status.');
    return name;
}

function displayPartnership(value?: string | null): string {
    if (!value) return '—';
    return ({
        RevenueShare: 'Revenue share',
        TemporaryPartnership: 'Temporary partnership',
    } as Record<string, string>)[value] ?? value;
}

function mapValueAdded(mask: number): string {
    const labels = valueAddedLabels.filter((_, bit) => (mask & (1 << bit)) !== 0);
    return labels.length ? labels.join(', ') : '—';
}

function formatDate(value: string): string {
    const date = new Date(`${value}T00:00:00`);
    return Number.isNaN(date.getTime())
        ? '—'
        : date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

function mapReadiness(rows: FounderDashboardDto['readiness']): number[] {
    const byStep = new Map(rows.map(row => [row.step.toLowerCase(), row.percent]));
    return [
        byStep.get('company information') ?? 0,
        byStep.get('problem and solution') ?? 0,
        byStep.get('team') ?? 0,
        byStep.get('canvas') ?? 0,
        byStep.get('plan') ?? 0,
        byStep.get('financials') ?? 0,
        byStep.get('terms') ?? 0,
    ];
}

function mapChecks(rows: FounderDashboardDto['checks'] = []): [Check, Check, Check] {
    const checks: [Check, Check, Check] = ['n', 'n', 'n'];
    const typeIndex = (value: number | string) => typeof value === 'number'
        ? value
        : ['identity', 'business', 'documents'].indexOf(value.toLowerCase());
    const statusCode = (value: number | string): Check => {
        const index = typeof value === 'number'
            ? value
            : ['notsubmitted', 'pending', 'verified', 'rejected', 'requireschanges'].indexOf(value.toLowerCase());
        const status = (['n', 'p', 'v', 'r', 'c'] as const)[index];
        if (!status)
            throw new Error('The server returned an unsupported verification status.');
        return status;
    };
    for (const row of rows) {
        const index = typeIndex(row.type);
        if (index < 0 || index >= checks.length)
            throw new Error('The server returned an unsupported verification type.');
        checks[index] = statusCode(row.status);
    }
    return checks;
}

function reportStatusIsOpen(value: number | string): boolean {
    return reportStatusName(value) === 'Open';
}

function reportStatusName(value: number | string): 'Open' | 'Resolved' | 'Dismissed' {
    const statuses = ['Open', 'Resolved', 'Dismissed'] as const;
    const status = typeof value === 'number'
        ? statuses[value]
        : statuses.find(name => name.toLowerCase() === value.toLowerCase());
    if (!status)
        throw new Error('The server returned an unsupported report status.');
    return status;
}

function formatRelativeTime(value: string): string {
    const timestamp = Date.parse(value);
    if (!Number.isFinite(timestamp))
        return '—';
    return relativeTime(new Date(timestamp));
}
