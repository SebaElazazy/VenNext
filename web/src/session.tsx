import { createContext, useContext, useState, type ReactNode } from 'react';
import type { Role, User } from './types';
interface Session {
    user: User | null;
    logIn: (user: User) => void;
    logOut: () => void;
    viewRole: Role;
    setViewRole: (role: Role) => void;
}
const SessionContext = createContext<Session | null>(null);
export function SessionProvider({ children }: {
    children: ReactNode;
}) {
    const [user, setUser] = useState<User | null>(null);
    const [viewRole, setViewRole] = useState<Role>('investor');
    const value: Session = {
        user,
        logIn: u => { setUser(u); setViewRole(u.role); },
        logOut: () => setUser(null),
        viewRole,
        setViewRole,
    };
    return <SessionContext value={value}>{children}</SessionContext>;
}
export function useSession() {
    const s = useContext(SessionContext);
    if (!s)
        throw new Error('useSession must be used inside SessionProvider');
    return s;
}
export function initials(name: string) {
    return name.split(/[\s._-]+/).filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('');
}
