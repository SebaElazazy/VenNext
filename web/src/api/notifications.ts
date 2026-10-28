import type { Role } from '../types';
export interface AppNotification {
    text: string;
    when: string;
    unread: boolean;
}
export async function getNotifications(_role: Role): Promise<AppNotification[]> {
    return [];
}
