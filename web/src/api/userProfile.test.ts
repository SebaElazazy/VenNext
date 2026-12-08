import { afterEach, describe, expect, it, vi } from 'vitest';
import {
    buildProfileUpdateRequest,
    createProfileFromSignup,
    updateProfile,
    type UserProfileDto,
} from './userProfile';

vi.mock('../lib/supabase', () => ({
    supabase: {
        auth: {
            getSession: vi.fn().mockResolvedValue({
                data: { session: { access_token: 'test-access-token' } },
                error: null,
            }),
        },
    },
}));

const currentProfile: UserProfileDto = {
    id: 'profile-id',
    fullName: 'Current Name',
    email: 'person@example.com',
    organization: 'Current Organization',
    countryId: 1,
    countryName: 'Saudi Arabia',
    role: 'Investor',
};

afterEach(() => {
    vi.unstubAllGlobals();
});

describe('profile updates', () => {
    it('sends only changed fields supported by the update endpoint', () => {
        expect(buildProfileUpdateRequest(currentProfile, {
            fullName: 'Updated Name',
            organization: 'Current Organization',
            countryId: 1,
        })).toEqual({ fullName: 'Updated Name' });
    });

    describe('signup profile recovery', () => {
        it('creates a missing backend profile from validated signup metadata', async () => {
            const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(currentProfile), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            }));
            vi.stubGlobal('fetch', fetchMock);

            await expect(createProfileFromSignup('signup-token', {
                full_name: 'New Founder',
                organization: 'New Co',
                country_id: 3,
                role: 'founder',
            })).resolves.toEqual(currentProfile);

            expect(fetchMock).toHaveBeenCalledWith(
                expect.stringMatching(/\/api\/v1\/Profiles\/me$/),
                expect.objectContaining({
                    method: 'POST',
                    headers: {
                        Authorization: 'Bearer test-access-token',
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        fullName: 'New Founder',
                        organization: 'New Co',
                        countryId: 3,
                        role: 'founder',
                    }),
                }),
            );
        });

        it('rejects invalid signup metadata without calling the API', async () => {
            const fetchMock = vi.fn();
            vi.stubGlobal('fetch', fetchMock);

            await expect(createProfileFromSignup('signup-token', {
                full_name: 'New Founder',
                organization: 'New Co',
                country_id: 3,
                role: 'admin',
            })).rejects.toThrow('Signup information is unavailable');
            expect(fetchMock).not.toHaveBeenCalled();
        });
    });

    it('sends the current access token and returns the confirmed profile', async () => {
        const updatedProfile = { ...currentProfile, fullName: 'Updated Name' };
        const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify(updatedProfile), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        }));
        vi.stubGlobal('fetch', fetchMock);

        await expect(updateProfile({ fullName: 'Updated Name' })).resolves.toEqual(updatedProfile);

        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringMatching(/\/api\/v1\/Profiles\/me$/),
            expect.objectContaining({
                method: 'PUT',
                headers: { Authorization: 'Bearer test-access-token', 'Content-Type': 'application/json' },
                body: JSON.stringify({ fullName: 'Updated Name' }),
            }),
        );
    });

    it('rejects failed and invalid API responses', async () => {
        vi.stubGlobal('fetch', vi.fn()
            .mockResolvedValueOnce(new Response(JSON.stringify({ message: 'Profile not found.' }), {
                status: 404,
                headers: { 'Content-Type': 'application/json' },
            }))
            .mockResolvedValueOnce(new Response(JSON.stringify({ fullName: 'Updated Name' }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            }))
            .mockResolvedValueOnce(new Response(JSON.stringify(currentProfile), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            })));

        await expect(updateProfile({ fullName: 'Updated Name' })).rejects.toThrow('Profile not found.');
        await expect(updateProfile({ fullName: 'Updated Name' })).rejects.toThrow('invalid profile response');
        await expect(updateProfile({ fullName: 'Updated Name' })).rejects.toThrow('did not confirm the updated profile name');
    });
});
