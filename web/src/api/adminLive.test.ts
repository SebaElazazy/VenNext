import { afterEach, describe, expect, it, vi } from 'vitest';
import { apiErrorFromResponse, apiJson, apiRequest } from '../lib/apiClient';
import { createAdminCategory, reviewStartup } from './adminLive';

vi.mock('../lib/apiClient', () => ({
    apiErrorFromResponse: vi.fn(),
    apiJson: vi.fn(),
    apiRequest: vi.fn(),
}));
vi.mock('../lib/sessionToken', () => ({ getSessionToken: () => 'admin-token' }));

const apiJsonMock = vi.mocked(apiJson);
const apiRequestMock = vi.mocked(apiRequest);
const apiErrorMock = vi.mocked(apiErrorFromResponse);

afterEach(() => {
    apiJsonMock.mockReset();
    apiRequestMock.mockReset();
    apiErrorMock.mockReset();
});

describe('admin API actions', () => {
    it('creates a category through the authenticated admin endpoint', async () => {
        apiJsonMock.mockResolvedValueOnce({ id: 7, name: 'Climate', isActive: true } as never);

        await expect(createAdminCategory('Climate')).resolves.toEqual({
            id: 7,
            name: 'Climate',
            isActive: true,
        });
        expect(apiJsonMock).toHaveBeenCalledWith('/api/v1/admin/categories', {
            method: 'POST',
            body: { name: 'Climate' },
            token: 'admin-token',
        });
    });

    it('persists review decisions and reports non-success responses', async () => {
        const failedResponse = { ok: false, status: 403 } as Response;
        const forbidden = new Error('Forbidden');
        apiRequestMock.mockResolvedValueOnce(new Response(null, { status: 204 }))
            .mockResolvedValueOnce(failedResponse);
        apiErrorMock.mockResolvedValueOnce(forbidden as never);

        await expect(reviewStartup('startup-1', 4, null)).resolves.toBeUndefined();
        expect(apiRequestMock).toHaveBeenNthCalledWith(1, '/api/v1/admin/startups/startup-1/review', {
            method: 'POST',
            body: { status: 4, reviewNote: null },
            token: 'admin-token',
        });
        await expect(reviewStartup('startup-1', 3, 'Incomplete records')).rejects.toThrow('Forbidden');
        expect(apiErrorMock).toHaveBeenCalledWith(failedResponse);
    });
});
