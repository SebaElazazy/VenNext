import { apiRequest } from '../lib/apiClient';
import { signupProfileFromMetadata } from '../lib/signupMetadata';

export interface UserProfileDto {
    id: string;
    fullName: string;
    email: string;
    organization: string;
    countryId: number | null;
    countryName: string | null;
    role: string | number;
    notifications?: {
        offers: boolean;
        updates: boolean;
        meetings: boolean;
        messages: boolean;
        digest: boolean;
    };
}

export type UpdateUserProfileRequest = Partial<Pick<
    UserProfileDto,
    'fullName' | 'organization' | 'countryId'
>>;

export function buildProfileUpdateRequest(
    profile: UserProfileDto,
    values: { fullName: string; organization: string; countryId?: number },
): UpdateUserProfileRequest {
    const request: UpdateUserProfileRequest = {};
    if (values.fullName !== profile.fullName) request.fullName = values.fullName;
    if (values.organization !== profile.organization) request.organization = values.organization;
    if (values.countryId !== undefined && values.countryId !== profile.countryId) {
        request.countryId = values.countryId;
    }
    return request;
}

function isUserProfileDto(value: unknown): value is UserProfileDto {
    if (typeof value !== 'object' || value === null) return false;
    const profile = value as Record<string, unknown>;
    return typeof profile.fullName === 'string'
        && typeof profile.id === 'string'
        && typeof profile.email === 'string'
        && typeof profile.organization === 'string'
        && (typeof profile.role === 'string' || typeof profile.role === 'number')
        && (profile.countryId === null || typeof profile.countryId === 'number')
        && (profile.countryName === null || typeof profile.countryName === 'string');
}

async function readProfileResponse(response: Response, action: 'load' | 'save' | 'create'): Promise<UserProfileDto> {
    if (!response.ok) {
        const text = await response.text();
        let message = text;
        if (text) {
            try {
                const problem: unknown = JSON.parse(text);
                if (typeof problem === 'object' && problem !== null) {
                    const detail = problem as Record<string, unknown>;
                    if (typeof detail.message === 'string') message = detail.message;
                    else if (typeof detail.detail === 'string') message = detail.detail;
                }
            } catch {
                message = text;
            }
        }
        throw new Error(message || `Unable to ${action} profile (${response.status}).`);
    }

    let profile: unknown;
    try {
        profile = await response.json();
    } catch {
        throw new Error('The server returned an invalid profile response.');
    }
    if (!isUserProfileDto(profile)) {
        throw new Error('The server returned an invalid profile response.');
    }
    return profile;
}

export async function getProfile(): Promise<UserProfileDto> {
    const response = await apiRequest('/api/v1/Profiles/me');
    return readProfileResponse(response, 'load');
}

export async function createProfileFromSignup(
    token: string,
    metadata: unknown,
): Promise<UserProfileDto> {
    const response = await apiRequest('/api/v1/Profiles/me', {
        method: 'POST',
        token,
        body: signupProfileFromMetadata(metadata),
    });
    return readProfileResponse(response, 'create');
}

export async function updateProfile(body: UpdateUserProfileRequest): Promise<UserProfileDto> {
    const response = await apiRequest('/api/v1/Profiles/me', { method: 'PUT', body });
    const profile = await readProfileResponse(response, 'save');
    if (body.fullName !== undefined && profile.fullName !== body.fullName) {
        throw new Error('The server did not confirm the updated profile name.');
    }
    if (body.organization !== undefined && profile.organization !== body.organization) {
        throw new Error('The server did not confirm the updated organization.');
    }
    if (body.countryId !== undefined && profile.countryId !== body.countryId) {
        throw new Error('The server did not confirm the updated country.');
    }
    return profile;
}
