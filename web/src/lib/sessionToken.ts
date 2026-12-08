export function getSessionToken(): string | null {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem('vennext_token');
}

export function setSessionToken(token: string) {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem('vennext_token', token);
}

export function clearSessionToken() {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem('vennext_token');
}
