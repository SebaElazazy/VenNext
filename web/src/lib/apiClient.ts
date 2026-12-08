import { supabase } from './supabase';
import {
    clearSessionToken,
    getSessionToken,
    setSessionToken,
} from './sessionToken';

const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:5180';

type ApiOptions = {
    method?: string;
    body?: unknown;
    token?: string | null;
};

export class ApiError extends Error {
    public readonly status: number;

    constructor(message: string, status: number) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

async function resolveAccessToken(fallbackToken?: string | null): Promise<string | null> {
    try {
        const { data, error } = await supabase.auth.getSession();

        if (error) {
            throw error;
        }

        const accessToken = data.session?.access_token;

        if (accessToken) {
            setSessionToken(accessToken);
            return accessToken;
        }

        const availableToken = fallbackToken ?? getSessionToken();
        if (availableToken) {
            setSessionToken(availableToken);
            return availableToken;
        }

        clearSessionToken();
        return null;
    } catch (error) {
        console.error('Unable to retrieve current Supabase session:', error);
        return fallbackToken ?? getSessionToken();
    }
}

export async function apiRequest(
    path: string,
    { method = 'GET', body, token }: ApiOptions = {},
): Promise<Response> {
    const headers: Record<string, string> = {};
    const accessToken = await resolveAccessToken(token);

    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
    }

    if (accessToken) {
        headers['Authorization'] = `Bearer ${accessToken}`;
    }

    return fetch(`${API_URL}${path}`, {
        method,
        headers,
        body: body === undefined ? undefined : JSON.stringify(body),
    });
}

export async function apiJson<T>(
    path: string,
    opts: ApiOptions = {},
): Promise<T> {
    const res = await apiRequest(path, opts);

    if (!res.ok)
        throw await apiErrorFromResponse(res);

    return (await res.json()) as T;
}

export async function apiErrorFromResponse(response: Response): Promise<ApiError> {
    const text = await response.text();
    let message = '';
    if (text) {
        try {
            const payload: unknown = JSON.parse(text);
            if (typeof payload === 'string') {
                message = payload;
            } else if (typeof payload === 'object' && payload !== null) {
                const details = payload as Record<string, unknown>;
                for (const key of ['message', 'detail', 'title']) {
                    if (typeof details[key] === 'string' && details[key]) {
                        message = details[key] as string;
                        break;
                    }
                }
                if (!message && typeof details.errors === 'object' && details.errors !== null) {
                    const validationMessages = Object.values(details.errors)
                        .flatMap(value => Array.isArray(value) ? value : [value])
                        .filter((value): value is string => typeof value === 'string');
                    message = validationMessages.join(' ');
                }
            }
        } catch {
            message = '';
        }
    }

    return new ApiError(message || `Request failed (${response.status}).`, response.status);
}