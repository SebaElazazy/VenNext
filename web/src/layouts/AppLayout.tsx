import { Suspense, useEffect } from 'react'
import { LogOut } from 'lucide-react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router'
import { Button } from '../components/Button'
import { Avatar, CountBadge, Logo } from '../components/ui'
import { mockUser, useSession } from '../session'
import type { Role } from '../types'

const roles: { role: Role; label: string; to: string }[] = [
  { role: 'founder', label: 'Founder', to: '/founder' },
  { role: 'investor', label: 'Investor', to: '/investor' },
  { role: 'admin', label: 'Admin', to: '/admin' },
]

export const DEAL_ID = 'DR-0419'

/** Dashboard sidebar for Founder, Investor, Admin and Deal Room. */
export default function AppLayout() {
  const { pathname, search } = useLocation()
  const navigate = useNavigate()
  const { user, logIn, logOut } = useSession()
  const active: Role = roles.find(r => pathname.startsWith(r.to))?.role ?? user?.role ?? 'investor'
  const me = user ?? mockUser(active)
  const home = roles.find(r => r.role === active)!.to
  const deal = `/deals/${DEAL_ID}`

  useEffect(() => {
    if (roles.some(r => pathname.startsWith(r.to)) && user?.role !== active) logIn(active)
  }, [active, logIn, pathname, user?.role])

  const links = [
    { label: 'Dashboard', to: home, current: pathname === home },
    { label: 'My offers', to: `${home}#offers` },
    { label: 'Deal rooms', to: deal, badge: 2, current: pathname.startsWith('/deals') && !search },
    { label: 'Messages', to: `${deal}?tab=messages`, badge: 3, current: search === '?tab=messages' },
    { label: 'Meetings', to: `${deal}?tab=meetings`, current: search === '?tab=meetings' },
    { label: 'Notifications', to: '/notifications', current: pathname === '/notifications' },
    { label: 'Settings', to: '/settings', current: pathname === '/settings' },
  ]

  return (
    <div className="grid min-h-screen grid-cols-[212px_minmax(0,1fr)] max-[900px]:grid-cols-1">
      <aside className="sticky top-0 flex h-screen flex-col gap-5 border-r border-white/8 bg-ink-850 py-5 max-[900px]:relative max-[900px]:h-auto">
        <Logo className="px-5.5" />

        <div role="group" aria-label="View as" className="mx-2.5 flex gap-0.5 rounded-ui border border-white/10 p-0.75 text-[13px]">
          {roles.map(r => (
            <Link
              key={r.role}
              to={r.to}
              onClick={() => logIn(r.role)}
              aria-current={r.role === active ? 'true' : undefined}
              className={`flex h-7.5 flex-1 items-center justify-center rounded-[7px] transition-colors duration-200 ease-ui ${r.role === active ? 'bg-white font-medium text-ink-900' : 'text-white/72 hover:bg-white/6 hover:text-white'}`}
            >
              {r.label}
            </Link>
          ))}
        </div>

        <nav aria-label="Workspace" className="flex flex-col gap-0.5 text-sm max-[900px]:flex-row max-[900px]:overflow-x-auto">
          {links.map(l => (
            <Link
              key={l.label}
              to={l.to}
              aria-current={l.current ? 'page' : undefined}
              className={`mx-2.5 flex h-9 shrink-0 items-center justify-between gap-2 rounded-ui px-3 transition-colors duration-200 ease-ui ${l.current ? 'bg-white/8 text-white' : 'text-white/72 hover:bg-white/6 hover:text-white'}`}
            >
              {l.label}
              {l.badge ? <CountBadge n={l.badge} /> : null}
            </Link>
          ))}
        </nav>

        <Button to="/startups" variant="secondary" size="sm" className="mx-2.5 justify-start font-normal">Find startups</Button>

        <div className="mt-auto flex items-center gap-2.5 border-t border-white/8 px-5.5 pt-4">
          <Avatar initials={me.initials} />
          <div className="min-w-0 text-[13px] leading-[1.35]">
            <div className="whitespace-nowrap">{me.name}</div>
            <div className="text-white/58">{me.org}</div>
          </div>
          <button
            type="button"
            aria-label="Log out"
            title="Log out"
            onClick={() => { logOut(); navigate('/login') }}
            className="ml-auto grid size-8 shrink-0 place-items-center rounded-full text-white/64 transition-colors hover:bg-white/6 hover:text-white"
          >
            <LogOut size={16} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </aside>
      <main className="min-w-0">
        <Suspense>
          <Outlet />
        </Suspense>
      </main>
    </div>
  )
}
