import { apiErrorFromResponse, apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';

export interface FavoriteStartup {
    startupId: string;
    name: string;
    categoryName: string | null;
    countryName: string | null;
    stage: string | null;
}

export async function getFavorites(): Promise<FavoriteStartup[]> {
    const favorites = await apiJson<FavoriteStartup[]>('/api/v1/favorites', {
        token: getSessionToken(),
    });
    if (!Array.isArray(favorites) || favorites.some(favorite =>
        typeof favorite.startupId !== 'string' || typeof favorite.name !== 'string'))
        throw new Error('The server returned invalid favorites.');
    return favorites;
}

interface FavoriteState {
    startupId: string;
    isFavorite: boolean;
}

export async function getFavoriteState(startupId: string): Promise<boolean> {
    const state = await apiJson<FavoriteState>(`/api/v1/favorites/${startupId}`, {
        token: getSessionToken(),
    });
    if (state.startupId !== startupId || typeof state.isFavorite !== 'boolean')
        throw new Error('The server returned an invalid favorite status.');
    return state.isFavorite;
}

export async function addFavorite(startupId: string): Promise<FavoriteStartup> {
    const favorite = await apiJson<FavoriteStartup>(`/api/v1/favorites/${startupId}`, {
        method: 'PUT',
        token: getSessionToken(),
    });
    if (favorite.startupId !== startupId || typeof favorite.name !== 'string')
        throw new Error('The server did not confirm the favorite.');
    return favorite;
}

export async function removeFavorite(startupId: string): Promise<void> {
    const response = await apiRequest(`/api/v1/favorites/${startupId}`, {
        method: 'DELETE',
        token: getSessionToken(),
    });
    if (!response.ok)
        throw await apiErrorFromResponse(response);
}
