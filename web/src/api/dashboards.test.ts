import { afterEach, describe, expect, it, vi } from 'vitest';
import { getAdminConsole, getFounderDashboard, getInvestorDashboard } from './dashboards';
import { apiJson } from '../lib/apiClient';
import { getInvestorProfile } from './investorProfile';

vi.mock('../lib/apiClient', () => ({ apiJson: vi.fn() }));
vi.mock('../lib/sessionToken', () => ({ getSessionToken: () => 'test-token' }));
vi.mock('./investorProfile', () => ({ getInvestorProfile: vi.fn() }));

const apiJsonMock = vi.mocked(apiJson);

afterEach(() => {
    apiJsonMock.mockReset();
    vi.mocked(getInvestorProfile).mockReset();
});

describe('dashboard API mapping', () => {
    it('loads all founder offers and maps backend fields into the dashboard model', async () => {
        const viewsByDay = Array(30).fill(0);
        viewsByDay[0] = 4;
        viewsByDay[29] = 8;
        apiJsonMock
            .mockResolvedValueOnce({
                startup: {
                    id: 'startup-1',
                    name: 'Northstar',
                    categoryName: 'Logistics',
                    stage: 'Seed',
                    terms: { requiredAmount: 500000, partnership: 'Equity' },
                },
                profileViews: 12,
                profileViewsByDay: viewsByDay,
                readiness: [
                    { step: 'Company information', percent: 50 },
                    { step: 'Team', percent: 100 },
                    { step: 'Plan', percent: 20 },
                ],
                checks: [{ type: 0, status: 2 }],
            } as never)
            .mockResolvedValueOnce([{
                id: 'offer-1',
                code: 'OF-1001',
                startupId: 'startup-1',
                startupName: 'Northstar',
                investorName: 'Amina Hassan',
                status: 0,
                currentAmount: 100000,
                partnershipType: 'Equity',
                percentage: 10,
                valueAdded: 3,
                expiresOn: null,
                dealId: null,
                versionNumber: 1,
                awaitingParty: 0,
            }] as never);

        const data = await getFounderDashboard();

        expect(data.startup).toMatchObject({ id: 'startup-1', ask: 500000 });
        expect(data.views).toEqual(viewsByDay);
        expect(data.views.reduce((total, views) => total + views, 0)).toBe(12);
        expect(data.readiness).toEqual([50, 0, 100, 0, 20, 0, 0]);
        expect(data.checks).toEqual(['v', 'n', 'n']);
        expect(data.offers[0]).toMatchObject({
            id: 'offer-1',
            who: 'Amina Hassan',
            status: 'Pending',
            awaitingParty: 'Founder',
            amount: '$100K',
            share: '10%',
            valuation: '$1M',
        });
        expect(apiJsonMock).toHaveBeenNthCalledWith(2, '/api/v1/offers/startup/startup-1', { token: 'test-token' });
    });

    it('maps investor offers to a real response link when the investor is next to act', async () => {
        apiJsonMock.mockResolvedValueOnce({
            sentOffers: [{
                id: 'offer-2',
                code: 'OF-1002',
                startupId: 'startup-2',
                startupName: 'Acorn',
                status: 1,
                currentAmount: 250000,
                partnershipType: 'RevenueShare',
                percentage: 5,
                expiresOn: '2027-01-30',
                dealId: null,
                awaitingParty: 1,
            }],
            favorites: [{
                startupId: 'startup-4',
                name: 'Cedar',
                categoryName: 'Energy',
                countryName: 'Oman',
                stage: 'Seed',
            }],
        } as never);
        vi.mocked(getInvestorProfile).mockResolvedValue({
            industries: ['Fintech'],
            stages: ['Seed'],
            minTicket: 100000,
            maxTicket: 500000,
            geographies: ['UAE'],
        } as never);

        const data = await getInvestorDashboard();

        expect(data.thesis).toBe('Fintech, Seed, $100K–$500K tickets across UAE.');
        expect(data.sentOffers[0]).toMatchObject({
            id: 'OF-1002',
            status: 'Under negotiation',
            href: '/startups/startup-2/offer?stage=counter&offerId=offer-2',
            cta: 'Respond',
        });
        expect(data.favorites).toEqual([{
            id: 'startup-4',
            n: 'Cedar',
            m: 'Energy · Oman · Seed',
        }]);
        expect(data.matches).toBeNull();
        expect(data.history).toBeNull();
        expect(data.committed).toBeNull();
    });

    it('surfaces offer-list failures instead of returning a success-shaped empty dashboard', async () => {
        apiJsonMock.mockResolvedValueOnce({
            startup: { id: 'startup-3', name: 'Pine', terms: {} },
            profileViews: 0,
            profileViewsByDay: Array(30).fill(0),
            readiness: [],
        } as never).mockRejectedValueOnce(new Error('Forbidden'));

        await expect(getFounderDashboard()).rejects.toThrow('Forbidden');
    });

    it('maps the admin dashboard using only returned metrics and records', async () => {
        apiJsonMock.mockResolvedValueOnce({
            stats: { users: 12, startups: 3, investors: 5, offers: 2, accepted: 1 },
            industries: [{ id: 4, name: 'Energy', startupCount: 2, offerCount: 1 }],
            queue: [{
                id: 'startup-5',
                code: 'VN-005',
                name: 'Solstice',
                ownerName: 'Founder',
                categoryName: 'Energy',
                countryName: 'Oman',
                status: 1,
                submittedAt: '2026-03-01T10:00:00Z',
                checks: [{ type: 0, status: 4 }],
            }],
            offerMonitoring: [{
                id: 'offer-9',
                pair: 'Solstice · Investor',
                amount: 250000,
                status: 1,
            }],
            reports: [{
                id: 'report-1',
                reason: 'Inaccurate information',
                status: 0,
                createdAt: '2026-03-01T10:00:00Z',
            }, {
                id: 'report-2',
                reason: 'Resolved issue',
                status: 2,
                createdAt: '2026-03-01T10:00:00Z',
            }],
        } as never);

        const data = await getAdminConsole();

        expect(data.stats).toEqual({ users: 12, startups: 3, investors: 5, offers: 2, accepted: 1 });
        expect(data.industries).toEqual([['Energy', 1, 2]]);
        expect(data.queue[0]).toMatchObject({
            id: 'startup-5',
            meta: 'Energy · Oman',
            rep: 'Founder',
            checks: ['c', 'n', 'n'],
        });
        expect(data.offerMonitoring).toEqual([{
            id: 'offer-9',
            pair: 'Solstice · Investor',
            amt: '$250K',
            status: 'Under negotiation',
        }]);
        expect(data.reports[0]).toMatchObject({
            id: 'report-1',
            open: true,
            status: 'Open',
            t: 'Inaccurate information',
        });
        expect(data.reports[1]).toMatchObject({ open: false, status: 'Dismissed' });
        expect(apiJsonMock).toHaveBeenCalledWith('/api/v1/dashboards/admin', { token: 'test-token' });
    });

    it('surfaces an outdated admin dashboard response instead of crashing or inventing metrics', async () => {
        apiJsonMock.mockResolvedValueOnce({
            stats: { users: 0, startups: 0, investors: 0, offers: 0, accepted: 0 },
            industries: [{ id: 1, name: 'Energy', isActive: true }],
            queue: [],
            reports: [],
        } as never);

        await expect(getAdminConsole()).rejects.toThrow('The admin dashboard response is incomplete. Restart the API and try again.');
    });
});
