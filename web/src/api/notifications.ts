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
    const token = getSessionToken();
    const data = await apiJson<any[]>('/api/v1/notifications', { token });

    return data.map((n) => ({
        id: n.id,
        type: String(n.type ?? ''),
        text: n.text ?? '',
        linkPath: n.linkPath ?? null,
        when: n.createdAt ?? '',
        unread: !n.isRead,
    }));
}

export async function getUnreadNotificationCount(): Promise<number> {
    const token = getSessionToken();
    const data = await apiJson<{ unreadCount: number }>(
        '/api/v1/notifications/unread-count',
        { token }
    );
    return data.unreadCount ?? 0;
}

export async function markNotificationRead(id: string): Promise<void> {
    const token = getSessionToken();
    await apiRequest(`/api/v1/notifications/${id}/read`, {
        method: 'POST',
        token,
    });
}

export async function markAllNotificationsRead(): Promise<void> {
    const token = getSessionToken();
    await apiRequest('/api/v1/notifications/read-all', {
        method: 'POST',
        token,
    });
}