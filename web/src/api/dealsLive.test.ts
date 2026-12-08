import { afterEach, describe, expect, it, vi } from 'vitest';
import { addDealFile, getDealFileDownloadUrl } from './dealsLive';
import { apiJson } from '../lib/apiClient';

vi.mock('../lib/apiClient', () => ({
    apiJson: vi.fn(),
    apiRequest: vi.fn(),
}));
vi.mock('../lib/sessionToken', () => ({ getSessionToken: () => 'current-access-token' }));
vi.mock('../lib/supabase', () => ({ supabase: { auth: { getSession: vi.fn() } } }));

const apiJsonMock = vi.mocked(apiJson);

afterEach(() => {
    apiJsonMock.mockReset();
});

describe('deal file operations', () => {
    it('requires server confirmation when associating an uploaded private asset', async () => {
        apiJsonMock.mockResolvedValueOnce({ id: 'association-1', fileId: 'file-1' } as never);

        await expect(addDealFile('deal-1', 'file-1')).resolves.toBeUndefined();
        expect(apiJsonMock).toHaveBeenCalledWith('/api/v1/deals/deal-1/files', {
            method: 'POST',
            body: { fileId: 'file-1' },
            token: 'current-access-token',
        });
    });

    it('rejects invalid download URLs and propagates authorization errors', async () => {
        apiJsonMock.mockResolvedValueOnce({ url: 'javascript:alert(1)' } as never)
            .mockRejectedValueOnce(new Error('Forbidden'));

        await expect(getDealFileDownloadUrl('deal-1', 'file-1'))
            .rejects.toThrow('The server returned an invalid download URL.');
        await expect(getDealFileDownloadUrl('deal-1', 'file-1')).rejects.toThrow('Forbidden');
    });
});
