import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiErrorFromResponse, apiRequest, ApiError } from '../lib/apiClient';
import { getInvestorProfile } from './investorProfile';

vi.mock('../lib/apiClient', () => ({
    ApiError: class extends Error {
        readonly status: number;
        constructor(message: string, status: number) {
            super(message);
            this.status = status;
        }
    },
    apiErrorFromResponse: vi.fn(async (response: Response) => new Error(`Request failed (${response.status}).`)),
    apiJson: vi.fn(),
    apiRequest: vi.fn(),
}));
vi.mock('../lib/sessionToken', () => ({ getSessionToken: () => 'test-token' }));

const requestMock = vi.mocked(apiRequest);
const errorMock = vi.mocked(apiErrorFromResponse);

afterEach(() => {
    requestMock.mockReset();
    errorMock.mockReset();
});

describe('investor profile API', () => {
    it('keeps a missing investor profile distinct from an empty successful profile', async () => {
        requestMock.mockResolvedValue(new Response('', { status: 404 }));
        errorMock.mockResolvedValue(new ApiError('Not found', 404));

        await expect(getInvestorProfile()).rejects.toMatchObject({ status: 404 });
    });

    it('parses numeric industry-link enum values from the backend', async () => {
        requestMock.mockResolvedValue(new Response(JSON.stringify({
            id: 'profile-id',
            background: 'Investor background',
            industries: [
                { categoryName: 'Fintech', kind: 1 },
                { categoryName: 'Health', kind: 0 },
            ],
            stages: 2,
            partnerships: 1,
            geographies: [{ countryName: 'UAE' }],
            investments: [],
        }), { status: 200 }));

        const profile = await getInvestorProfile();

        expect(profile.industries).toEqual(['Fintech']);
        expect(profile.expertise).toEqual(['Health']);
    });
});
