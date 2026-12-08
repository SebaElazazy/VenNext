import { apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';
import type { OfferContext } from '../data/offer';
import type { PartnershipType, Startup } from '../types';
import { money } from '../lib/format';

const partnershipNames: Record<string, PartnershipType> = {
    Equity: 'Equity',
    RevenueShare: 'Revenue share',
    Buyout: 'Buyout',
    TemporaryPartnership: 'Temporary partnership',
};

export async function getOfferPageData(startupId: string, offerId?: string) {
    const token = getSessionToken();
    const rawStartup = await apiJson<any>(`/api/v1/startups/${startupId}`, { token });
    const startup: Startup = {
        id: rawStartup.id,
        name: rawStartup.name,
        line: rawStartup.tagline ?? '',
        pitch: rawStartup.description ?? '',
        industry: rawStartup.categoryName ?? 'Logistics',
        stage: rawStartup.stage ?? 'Pre-seed',
        city: rawStartup.city ?? '',
        country: rawStartup.countryName ?? '',
        ask: Number(rawStartup.terms?.requiredAmount ?? 0),
        minTicket: Number(rawStartup.terms?.minTicket ?? 0),
        type: partnershipNames[rawStartup.terms?.partnership] ?? 'Equity',
        verification: rawStartup.status === 2 || rawStartup.status === 'Published' ? 'verified' : 'in-review',
        revenue: rawStartup.financials?.monthlyRevenue
            ? money(Number(rawStartup.financials.monthlyRevenue))
            : '$0',
        founded: rawStartup.foundedOn ?? '',
        team: rawStartup.employeeCount ?? 0,
        published: rawStartup.status === 2 || rawStartup.status === 'Published' ? 1 : 0,
    };
    const context: OfferContext = {
        from: '',
        founder: rawStartup.ownerOrganization ?? rawStartup.ownerName ?? '',
        founderFull: rawStartup.ownerName ?? '',
        maxEquity: Number(rawStartup.terms?.equityPercent ?? 0),
        ticketMin: Number(rawStartup.terms?.minTicket ?? 0),
        ticketMax: Number(rawStartup.terms?.maxTicket ?? 0),
        lastRound: rawStartup.terms?.lastRoundValuation != null
            ? money(Number(rawStartup.terms.lastRoundValuation))
            : '—',
        returnCap: rawStartup.terms?.returnCapMultiple != null
            ? `${rawStartup.terms.returnCapMultiple}×`
            : '—',
        offerId: '',
        dealId: '',
    };

    if (!offerId)
        return { startup, context };

    const offer = await apiJson<any>(`/api/v1/offers/${offerId}`, { token });
    if (offer.startupId !== startupId)
        throw new Error('This offer does not belong to the selected startup.');
    context.offerId = offer.id;
    context.dealId = offer.dealId ?? '';
    const versions = [...(offer.versions ?? [])].sort((a: any, b: any) => a.versionNumber - b.versionNumber);
    if (versions.length > 1) {
        const previous = versions[versions.length - 2];
        const latest = versions[versions.length - 1];
        const rows = [
            ['Amount', money(previous.amount), money(latest.amount)],
            ['Structure', partnershipNames[previous.partnershipType] ?? previous.partnershipType, partnershipNames[latest.partnershipType] ?? latest.partnershipType],
            ['Percentage', previous.percentage != null ? `${previous.percentage}%` : '—', latest.percentage != null ? `${latest.percentage}%` : '—'],
            ['Duration', previous.durationMonths != null ? `${previous.durationMonths} months` : '—', latest.durationMonths != null ? `${latest.durationMonths} months` : '—'],
        ] as const;
        context.counter = {
            received: latest.createdAt ?? '',
            respondBy: offer.expiresOn ?? '—',
            quote: latest.message ?? '',
            rows: rows.map(([term, ours, theirs]) => ({
                term,
                ours,
                theirs,
                change: ours === theirs ? 'No change' : 'Changed',
                same: ours === theirs,
            })),
        };
    }

    return { startup, context, offer };
}

export async function createOffer(body: Record<string, unknown>) {
    const offer = await apiJson<any>('/api/v1/offers', {
        method: 'POST',
        body,
        token: getSessionToken(),
    });
    if (!offer || typeof offer.id !== 'string')
        throw new Error('The server did not confirm the offer.');
    return offer;
}

export async function respondOffer(offerId: string, body: Record<string, unknown>) {
    const offer = await apiJson<any>(`/api/v1/offers/${offerId}/respond`, {
        method: 'POST',
        body,
        token: getSessionToken(),
    });
    if (!offer || offer.id !== offerId)
        throw new Error('The server did not confirm the offer response.');
    return offer;
}

export async function withdrawOffer(offerId: string): Promise<void> {
    const response = await apiRequest(`/api/v1/offers/${offerId}/withdraw`, {
        method: 'POST',
        token: getSessionToken(),
    });
    if (!response.ok)
        throw new Error(await readError(response));
}

async function readError(response: Response): Promise<string> {
    const text = await response.text();
    if (text) {
        try {
            const payload = JSON.parse(text);
            if (typeof payload.message === 'string') return payload.message;
            if (typeof payload.title === 'string') return payload.title;
        } catch {
            return text;
        }
    }
    return `Request failed (${response.status}).`;
}
