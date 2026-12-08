import { apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';

export async function getOfferContext(startupId: string): Promise<any | undefined> {
    const token = getSessionToken();
    try {
        return await apiJson<any>(`/api/v1/offers/startup/${startupId}`, { token });
    } catch {
        return undefined;
    }
}

export async function createOffer(body: any, token: string) {
    return apiRequest('/api/v1/offers', { method: 'POST', body, token });
}

export async function respondOffer(offerId: string, body: any, token: string) {
    return apiRequest(`/api/v1/offers/${offerId}/respond`, { method: 'POST', body, token });
}

export async function withdrawOffer(offerId: string, token: string) {
    return apiRequest(`/api/v1/offers/${offerId}/withdraw`, { method: 'POST', token });
}
