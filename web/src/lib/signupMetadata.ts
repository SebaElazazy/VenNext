export type SignupProfileDetails = {
    fullName: string;
    organization: string;
    countryId: number;
    role: 'founder' | 'investor';
};

export function signupProfileFromMetadata(metadata: unknown): SignupProfileDetails {
    if (!isRecord(metadata))
        throw new Error('Signup information is unavailable. Please register again.');

    const fullName = metadata.full_name;
    const organization = metadata.organization;
    const countryId = metadata.country_id;
    const role = metadata.role;

    if (typeof fullName !== 'string' || !fullName.trim() ||
        typeof organization !== 'string' || !organization.trim() ||
        typeof countryId !== 'number' || !Number.isInteger(countryId) || countryId < 1 ||
        (role !== 'founder' && role !== 'investor'))
        throw new Error('Signup information is unavailable. Please register again.');

    return {
        fullName: fullName.trim(),
        organization: organization.trim(),
        countryId,
        role,
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
