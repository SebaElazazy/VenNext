export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
export const passwordRules = (v: string) => [
    { label: '8+ characters', ok: v.length >= 8 },
    { label: 'A number', ok: /\d/.test(v) },
    { label: 'A letter', ok: /[a-z]/i.test(v) },
];
export const isStrongPassword = (v: string) => passwordRules(v).every(r => r.ok);
