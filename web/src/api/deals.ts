import { apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';

export async function getDeal(_id: string): Promise<any | undefined> {
    const token = getSessionToken();
    try {
        return await apiJson<any>(`/api/v1/deals/${_id}`, { token });
    } catch {
        return undefined;
    }
}

export async function addDealMessage(dealId: string, body: any, token: string) {
    return apiRequest(`/api/v1/deals/${dealId}/messages`, { method: 'POST', body, token });
}

export async function createMeeting(dealId: string, body: any, token: string) {
    return apiRequest(`/api/v1/deals/${dealId}/meetings`, { method: 'POST', body, token });
}

export async function confirmMeeting(meetingId: string, slotId: string, token: string) {
    return apiRequest(`/api/v1/deals/meetings/${meetingId}/confirm?slotId=${slotId}`, { method: 'POST', token });
}
