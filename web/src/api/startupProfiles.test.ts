import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError, apiJson } from '../lib/apiClient';
import { getStartupProfile } from './startupProfiles';

vi.mock('../lib/apiClient', () => ({
    ApiError: class extends Error {
        readonly status: number;
        constructor(message: string, status: number) {
            super(message);
            this.status = status;
        }
    },
    apiJson: vi.fn(),
}));

const apiJsonMock = vi.mocked(apiJson);

afterEach(() => apiJsonMock.mockReset());

describe('startup profile API mapping', () => {
    it('maps persisted DTO fields without inventing unsupported financial or deal data', async () => {
        apiJsonMock.mockResolvedValue({
            name: 'Northstar',
            ownerName: 'Amina Hassan',
            ownerOrganization: 'Northstar Ventures',
            foundedOn: '2021-06-15',
            city: 'Riyadh',
            countryName: 'Saudi Arabia',
            website: 'https://northstar.example',
            tagline: 'A logistics platform',
            description: 'Connecting regional suppliers.',
            problem: 'Fragmented supply chains.',
            solution: 'A shared logistics platform.',
            targetMarket: 'Regional suppliers.',
            businessModel: 'Transaction fees',
            userCount: 1250,
            growthPercent: 12.5,
            employeeCount: 18,
            canvas: {
                partners: 'Regional carriers',
                activities: '',
                resources: '',
                valueProposition: '',
                relationships: '',
                segments: '',
                channels: '',
                costs: '',
                revenue: '',
            },
            plan: {
                summary: 'Plan summary',
                market: '',
                customers: '',
                competitors: '',
                marketing: '',
                operations: '',
                growth: '',
            },
            financials: {
                revenueToDate: null,
                monthlyRevenue: 25000,
                annualRevenue: null,
                monthlyExpenses: null,
                monthlyNet: null,
                expectedRevenue: null,
                expectedExpenses: null,
                expectedGrowthPercent: null,
                expectedProfit: null,
            },
            terms: {
                requiredAmount: 500000,
                minTicket: 50000,
                maxTicket: 250000,
                purpose: 'Regional expansion',
                preferredInvestorType: null,
                partnership: 'Equity',
                equityPercent: 10,
                durationMonths: null,
                termsNote: '',
            },
            team: [{ id: 'team-1', name: 'Amina Hassan', role: 'Founder', experience: 'Ten years in logistics.' }],
            documents: [{
                fileId: 'file-1',
                name: 'pitch-deck.pdf',
                contentType: 'application/pdf',
                sizeBytes: 1048576,
                access: 0,
            }],
        } as never);

        const profile = await getStartupProfile('startup-1');

        expect(profile).toMatchObject({
            logo: 'N',
            location: 'Riyadh, Saudi Arabia',
            founded: '2021',
            metrics: [
                { value: '18', label: 'Employees' },
                { value: '1,250', label: 'Users' },
                { value: '12.5%', label: 'Growth' },
            ],
            revenue: { actual: [25000], labels: ['Monthly'] },
            funds: [],
            verification: [],
            offersReceived: null,
            committedPct: null,
            docs: [{ fileId: 'file-1', name: 'pitch-deck.pdf', access: 'Download' }],
        });
        expect(profile).not.toHaveProperty('dealId');
        expect(profile?.finance.find(([label]) => label === 'Revenue to date')?.[1]).toBe('—');
    });

    it('keeps 404 as not found but surfaces other API failures', async () => {
        apiJsonMock.mockRejectedValueOnce(new ApiError('Not found', 404));
        await expect(getStartupProfile('missing')).resolves.toBeUndefined();

        const failure = new ApiError('Forbidden', 403);
        apiJsonMock.mockRejectedValueOnce(failure);
        await expect(getStartupProfile('private')).rejects.toBe(failure);
    });

    it('rejects unknown document access values instead of displaying an incorrect permission', async () => {
        apiJsonMock.mockResolvedValue({
            name: 'Test',
            ownerName: 'Test User',
            ownerOrganization: '',
            foundedOn: null,
            city: '',
            countryName: null,
            website: '',
            tagline: '',
            description: '',
            problem: null,
            solution: null,
            targetMarket: null,
            businessModel: null,
            userCount: null,
            growthPercent: null,
            employeeCount: null,
            canvas: {
                partners: '', activities: '', resources: '', valueProposition: '',
                relationships: '', segments: '', channels: '', costs: '', revenue: '',
            },
            plan: {
                summary: '', market: '', customers: '', competitors: '',
                marketing: '', operations: '', growth: '',
            },
            financials: {
                revenueToDate: null, monthlyRevenue: null, annualRevenue: null,
                monthlyExpenses: null, monthlyNet: null, expectedRevenue: null,
                expectedExpenses: null, expectedGrowthPercent: null, expectedProfit: null,
            },
            terms: {
                requiredAmount: null, minTicket: null, maxTicket: null, purpose: '',
                preferredInvestorType: null, partnership: null, equityPercent: null,
                durationMonths: null, termsNote: '',
            },
            team: [],
            documents: [{ fileId: 'file-2', name: 'terms.pdf', contentType: 'application/pdf', sizeBytes: 10, access: 99 }],
        } as never);

        await expect(getStartupProfile('startup-2')).rejects.toThrow('unsupported startup document access level');
    });
});
