import { apiErrorFromResponse, apiJson, apiRequest } from '../lib/apiClient';
import { getSessionToken } from '../lib/sessionToken';
import type { InvestorProfile } from '../data/investorProfile';
import { emptyInvestorProfile, partnershipOptions, stageOptions, valueOptions } from '../data/investorProfile';
import { industries } from '../data/startups';
import { countries } from '../data/auth';

const experienceToApi: Record<string, string> = {
    'Under 2 years': 'UnderTwoYears',
    '2–5 years': 'TwoToFiveYears',
    '5–10 years': 'FiveToTenYears',
    '10+ years': 'TenPlusYears',
};

const experienceFromApi: Record<string, InvestorProfile['experience']> = {
    UnderTwoYears: 'Under 2 years',
    TwoToFiveYears: '2–5 years',
    FiveToTenYears: '5–10 years',
    TenPlusYears: '10+ years',
};

export async function getInvestorProfile(): Promise<InvestorProfile> {
    const token = getSessionToken();
    const response = await apiRequest('/api/v1/profiles/me/investor', { token });
    if (response.status === 404)
        throw await apiErrorFromResponse(response);
    if (!response.ok)
        throw await apiErrorFromResponse(response);

    const profile = await response.json();
    const investorIndustries = profile.industries ?? [];
    const stages = Number(profile.stages ?? 0);
    const partnerships = Number(profile.partnerships ?? 0);
    const valueAdded = Number(profile.valueAdded ?? 0);

    return {
        ...emptyInvestorProfile,
        photoFileId: profile.photoFileId ?? null,
        background: profile.background ?? '',
        experience: experienceFromApi[profile.experience] ?? '',
        minTicket: Number(profile.minTicket ?? 0),
        maxTicket: Number(profile.maxTicket ?? 0),
        industries: investorIndustries
            .filter((item: any) => item.kind === 'Preferred' || item.kind === 1)
            .map((item: any) => item.categoryName)
            .filter((name: string) => industries.includes(name as never)),
        expertise: investorIndustries
            .filter((item: any) => item.kind === 'Expertise' || item.kind === 0)
            .map((item: any) => item.categoryName)
            .filter((name: string) => industries.includes(name as never)),
        stages: stageOptions.filter((_, index) => (stages & (1 << index)) !== 0),
        partnerships: partnershipOptions.filter((_, index) => (partnerships & (1 << index)) !== 0),
        geographies: (profile.geographies ?? [])
            .map((item: any) => item.countryName)
            .filter((name: string) => countries.includes(name)),
        investments: (profile.investments ?? []).map((item: any) => ({
            company: item.company ?? '',
            year: String(item.year ?? ''),
            amount: item.amount ?? '',
        })),
        valueAdded: valueOptions.filter((_, index) => (valueAdded & (1 << index)) !== 0),
        valueNote: profile.valueNote ?? '',
    };
}

export async function saveInvestorProfile(body: Record<string, unknown>) {
    const profile = await apiJson<any>('/api/v1/profiles/me/investor', {
        method: 'PUT',
        body,
        token: getSessionToken(),
    });
    if (!profile || typeof profile.id !== 'string' || typeof profile.background !== 'string')
        throw new Error('The server returned an invalid investor profile response.');
    return profile;
}

export async function associateInvestorPhoto(fileId: string) {
    const profile = await apiJson<any>('/api/v1/profiles/me/investor/photo', {
        method: 'PUT',
        body: { fileId },
        token: getSessionToken(),
    });
    if (!profile || typeof profile.id !== 'string' || profile.photoFileId !== fileId)
        throw new Error('The server could not confirm the profile photo association.');
    return profile;
}

export async function registerInvestorFile(body: {
    path: string;
    originalName: string;
    contentType: string;
    sizeBytes: number;
}) {
    const asset = await apiJson<{ id: string; path: string }>('/api/v1/profiles/me/files', {
        method: 'POST',
        body,
        token: getSessionToken(),
    });
    if (typeof asset.id !== 'string' || asset.path !== body.path)
        throw new Error('The server could not confirm file metadata registration.');
    return asset;
}

export async function getOwnedFileUrl(fileId: string): Promise<string> {
    const result = await apiJson<{ url: string }>(`/api/v1/profiles/me/files/${fileId}/signed-url`, {
        token: getSessionToken(),
    });
    if (typeof result.url !== 'string' || !result.url.startsWith('https://'))
        throw new Error('The server returned an invalid file URL.');
    return result.url;
}

export function toInvestorProfileRequest(body: Record<string, unknown>, experience: InvestorProfile['experience']) {
    return {
        ...body,
        experience: experience ? experienceToApi[experience] ?? null : null,
    };
}

