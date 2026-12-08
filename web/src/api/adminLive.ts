import { apiErrorFromResponse, apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';

export interface AdminCategory {
    id: number;
    name: string;
    isActive: boolean;
}

export type StartupReviewStatus = 2 | 3 | 4;

export async function reviewStartup(
    startupId: string,
    status: StartupReviewStatus,
    reviewNote: string | null,
): Promise<void> {
    const response = await apiRequest(
        `/api/v1/admin/startups/${encodeURIComponent(startupId)}/review`,
        {
            method: 'POST',
            body: { status, reviewNote },
            token: getSessionToken(),
        },
    );
    if (!response.ok)
        throw await apiErrorFromResponse(response);
}

export async function createAdminCategory(name: string): Promise<AdminCategory> {
    const category = await apiJson<AdminCategory>('/api/v1/admin/categories', {
        method: 'POST',
        body: { name },
        token: getSessionToken(),
    });
    if (!Number.isInteger(category.id) || category.name !== name || typeof category.isActive !== 'boolean')
        throw new Error('The server returned an invalid category.');
    return category;
}
