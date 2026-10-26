import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Role, User } from './types'

const users: Record<Role, User> = {
  founder: { name: 'Omar Al-Rashid', initials: 'OA', org: 'Qafla · Representative', role: 'founder' },
  investor: { name: 'Layla Haddad', initials: 'LH', org: 'Meridian Gulf Partners', role: 'investor' },
  admin: { name: 'Reem Khalil', initials: 'RK', org: 'Review lead', role: 'admin' },
}

interface Session {
  user: User | null
  logIn: (role: Role) => void
  logOut: () => void
}

const SessionContext = createContext<Session | null>(null)

// ponytail: mock session; replace with Supabase auth in TASKS section 5
export function SessionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const value: Session = {
    user,
    logIn: role => setUser(users[role]),
    logOut: () => setUser(null),
  }
  return <SessionContext value={value}>{children}</SessionContext>
}

export function useSession() {
  const s = useContext(SessionContext)
  if (!s) throw new Error('useSession must be used inside SessionProvider')
  return s
}

export const mockUser = (role: Role) => users[role]
