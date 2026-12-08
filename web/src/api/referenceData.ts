import { apiJson } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';

export interface ReferenceCategory {
    id: number;
    name: string;
    isActive?: boolean;
}

export interface ReferenceCountry {
    id: number;
    name: string;
}

export async function getCategories(): Promise<ReferenceCategory[]> {
    const token = getSessionToken();
    return apiJson<ReferenceCategory[]>('/api/v1/reference-data/categories', { token });
}

export async function getCountries(): Promise<ReferenceCountry[]> {
    const token = getSessionToken();
    return apiJson<ReferenceCountry[]>('/api/v1/reference-data/countries', { token });
}