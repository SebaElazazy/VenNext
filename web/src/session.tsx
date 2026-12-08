import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    type ReactNode,
} from 'react';
import type { Role, User } from './types';
import { supabase } from './lib/supabase';
import { ApiError, apiJson } from './lib/apiClient';
import { clearSessionToken, setSessionToken } from './lib/sessionToken';
import type { UserProfileDto } from './api/userProfile';

interface Session {
    user: User | null;
    ready: boolean;
    sessionError: Error | null;
    logIn: (user: User) => void;
    updateUserProfile: (profile: UserProfileDto) => void;
    logOut: () => void;
    viewRole: Role;
    setViewRole: (role: Role) => void;
}

const SessionContext = createContext<Session | null>(null);

function mapRole(value: string | number): Role | null {
    if (typeof value === 'number') {
        return ({ 0: 'founder', 1: 'investor', 2: 'admin' } as Record<number, Role>)[value] ?? null;
    }

    const role = value.toLowerCase();
    if (role === 'founder' || role === 'investor' || role === 'admin') {
        return role;
    }

    return null;
}

export function SessionProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [viewRole, setViewRole] = useState<Role>('investor');
    const [ready, setReady] = useState(false);
    const [sessionError, setSessionError] = useState<Error | null>(null);
    const requestVersion = useRef(0);

    useEffect(() => {
        let active = true;

        const restoreUser = async (session: {
            access_token: string;
        } | null) => {
            const version = ++requestVersion.current;

            if (!session) {
                clearSessionToken();
                if (active) {
                    setUser(null);
                    setSessionError(null);
                    setReady(true);
                }
                return;
            }

            setSessionToken(session.access_token);

            try {
                const profile = await apiJson<UserProfileDto>('/api/v1/Profiles/me', {
                    token: session.access_token,
                });

                if (!active || version !== requestVersion.current) return;

                const role = mapRole(profile.role);
                if (!role) throw new Error('Unsupported account role.');

                const name = profile.fullName || profile.email.split('@')[0];

                const restoredUser: User = {
                    name,
                    initials: initials(name),
                    org: profile.organization || '',
                    role,
                };

                setUser(restoredUser);
                setViewRole(role);
                setSessionError(null);
                setReady(true);
            } catch (error) {
                if (!active || version !== requestVersion.current) return;

                console.error('Unable to restore user profile:', error);
                setUser(null);
                if (error instanceof ApiError && error.status === 401) {
                    await supabase.auth.signOut({ scope: 'local' });
                    clearSessionToken();
                    setSessionError(null);
                } else {
                    setSessionError(error instanceof Error ? error : new Error(String(error)));
                }
                setReady(true);
            }
        };

        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((event, session) => {
            if (event === 'INITIAL_SESSION') return;

            void Promise.resolve().then(() => {
                if (active) return restoreUser(session);
            });
        });

        void supabase.auth.getSession().then(({ data, error }) => {
            if (!active) return;

            if (error) {
                console.error('Unable to restore Supabase session:', error);
                clearSessionToken();
                setUser(null);
                setSessionError(new Error('Unable to restore your Supabase session.'));
                setReady(true);
                return;
            }

            return restoreUser(data.session);
        });

        return () => {
            active = false;
            requestVersion.current++;
            subscription.unsubscribe();
        };
    }, []);

    const value: Session = {
        user,
        ready,
        sessionError,
        logIn: u => {
            requestVersion.current++;
            setUser(u);
            setViewRole(u.role);
            setSessionError(null);
        },
        updateUserProfile: profile => {
            const role = mapRole(profile.role);
            if (!role) throw new Error('Unsupported account role.');

            const name = profile.fullName || profile.email.split('@')[0];
            setUser({
                name,
                initials: initials(name),
                org: profile.organization,
                role,
            });
            setSessionError(null);
        },
        logOut: () => {
            requestVersion.current++;
            setUser(null);
            setSessionError(null);
            clearSessionToken();
            void supabase.auth.signOut().catch(error => {
                console.error('Supabase sign out failed:', error);
            });
        },
        viewRole,
        setViewRole,
    };

    return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession() {
    const s = useContext(SessionContext);
    if (!s) {
        throw new Error('useSession must be used inside SessionProvider');
    }
    return s;
}

export function initials(name: string) {
    return name
        .split(/[\s._-]+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(w => w[0].toUpperCase())
        .join('');
}