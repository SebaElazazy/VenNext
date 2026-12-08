import { apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';

export interface AppNotification {
    id: string;
    type: string;
    text: string;
    linkPath?: string | null;
    when: string;
    unread: boolean;
}

export async function getNotifications(): Promise<AppNotification[]> {
    const data = await apiJson<any[]>('/api/v1/notifications', { token: getSessionToken() });
    return data.map(n => ({
        id: n.id,
        type: String(n.type ?? ''),
        text: n.text ?? '',
        linkPath: n.linkPath ?? null,
        when: n.createdAt ?? '',
        unread: !n.isRead,
    }));
}

export async function getUnreadNotificationCount(): Promise<number> {
    const data = await apiJson<{ unreadCount: number }>('/api/v1/notifications/unread-count', {
        token: getSessionToken(),
    });
    return data.unreadCount;
}

export async function markNotificationRead(id: string): Promise<void> {
    await expectSuccess(await apiRequest(`/api/v1/notifications/${id}/read`, {
        method: 'POST',
        token: getSessionToken(),
    }));
}

export async function markAllNotificationsRead(): Promise<void> {
    await expectSuccess(await apiRequest('/api/v1/notifications/read-all', {
        method: 'POST',
        token: getSessionToken(),
    }));
}

async function expectSuccess(response: Response): Promise<void> {
    if (response.ok) return;
    const text = await response.text();
    if (text) {
        let payload: any;
        try {
            payload = JSON.parse(text);
        } catch {
            throw new Error(text);
        }
        if (typeof payload.message === 'string') throw new Error(payload.message);
        if (typeof payload.title === 'string') throw new Error(payload.title);
    }
    throw new Error(`Request failed (${response.status}).`);
}
