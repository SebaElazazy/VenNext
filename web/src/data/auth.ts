export const countries = ['Saudi Arabia', 'United Arab Emirates', 'Egypt', 'Jordan', 'Qatar', 'Bahrain', 'Oman', 'Kuwait', 'Morocco'];
export const roleOptions = [
    { value: 'founder', label: 'Founder', hint: 'Raise from verified investors' },
    { value: 'investor', label: 'Investor', hint: 'Find and back startups' },
] as const;
export const nextSteps = {
    founder: {
        note: 'For founders raising on VenNext.',
        steps: [
            { t: 'Verify your email', d: 'Open the confirmation link from your email to activate your account.' },
            { t: 'Build your startup profile', d: 'Overview, model, financials, team and terms. Save drafts anytime.' },
            { t: 'Review by VenNext', d: 'Identity, business and documents, usually 2–3 business days. Your profile stays hidden until it passes.' },
        ],
    },
    investor: {
        note: 'For investors looking for deals.',
        steps: [
            { t: 'Verify your email', d: 'Open the confirmation link from your email to activate your account.' },
            { t: 'Set your thesis', d: 'Industries, stages, ticket size and markets. Matches update as you edit.' },
            { t: 'Identity check', d: 'Required before you can send an offer. You can browse right away.' },
        ],
    },
};
