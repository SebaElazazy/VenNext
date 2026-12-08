import { afterEach, describe, expect, it, vi } from 'vitest';
import { respondOffer } from './offersLive';
import { apiJson } from '../lib/apiClient';

vi.mock('../lib/apiClient', () => ({
    apiJson: vi.fn(),
    apiRequest: vi.fn(),
}));
vi.mock('../lib/sessionToken', () => ({ getSessionToken: () => 'current-access-token' }));

const apiJsonMock = vi.mocked(apiJson);

afterEach(() => {
    apiJsonMock.mockReset();
});

describe('offer responses', () => {
    it('sends authenticated responses to the existing endpoint and requires the same offer id', async () => {
        apiJsonMock.mockResolvedValueOnce({ id: 'offer-1', status: 3 } as never);

        await expect(respondOffer('offer-1', { status: 3 })).resolves.toEqual({ id: 'offer-1', status: 3 });
        expect(apiJsonMock).toHaveBeenCalledWith('/api/v1/offers/offer-1/respond', {
            method: 'POST',
            body: { status: 3 },
            token: 'current-access-token',
        });
    });

    it('rejects mismatched and failed responses', async () => {
        apiJsonMock.mockResolvedValueOnce({ id: 'different-offer' } as never)
            .mockRejectedValueOnce(new Error('Forbidden'));

        await expect(respondOffer('offer-1', { status: 4 }))
            .rejects.toThrow('The server did not confirm the offer response.');
        await expect(respondOffer('offer-1', { status: 4 })).rejects.toThrow('Forbidden');
    });
});
