import { Suspense, useEffect, useRef, useState } from 'react';
import { LogOut } from 'lucide-react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router';
import { Button } from '../components/Button';
import { Avatar, Logo } from '../components/ui';
import { useSession } from '../session';
import type { Role } from '../types';
const roles: {
    role: Role;
    label: string;
    to: string;
}[] = [
    { role: 'founder', label: 'Founder', to: '/founder' },
    { role: 'investor', label: 'Investor', to: '/investor' },
    { role: 'admin', label: 'Admin', to: '/admin' },
];
export default function AppLayout() {
    const { pathname, search, hash } = useLocation();
    const navigate = useNavigate();
    const { user, logOut, viewRole, setViewRole } = useSession();
    const routeRole = roles.find(r => pathname.startsWith(r.to))?.role;
    const active: Role = routeRole ?? viewRole;
    const home = roles.find(r => r.role === active)!.to;
    const here = pathname + search + hash;
    const [menuAt, setMenuAt] = useState<string | null>(null);
    const menuOpen = menuAt === here;
    const aside = useRef<HTMLElement>(null);
    const menuBtn = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!menuOpen)
            return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape')
                return;
            setMenuAt(null);
            menuBtn.current?.focus();
        };
        const onDown = (e: MouseEvent) => { if (!aside.current?.contains(e.target as Node))
            setMenuAt(null); };
        document.addEventListener('keydown', onKey);
        document.addEventListener('mousedown', onDown);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('mousedown', onDown);
        };
    }, [menuOpen]);
    useEffect(() => {
        if (routeRole)
            setViewRole(routeRole);
    }, [routeRole, setViewRole]);
    const links = [
        { label: 'Dashboard', to: home, current: pathname === home },
        ...(active === 'founder' ? [{ label: 'My startup', to: '/founder/startup', current: pathname.startsWith('/founder/startup') }] : []),
        { label: 'My offers', to: `${home}#offers` },
        { label: 'Notifications', to: '/notifications', current: pathname === '/notifications' },
        { label: 'Settings', to: '/settings', current: pathname === '/settings' },
    ];
    return (<div className="grid min-h-screen grid-cols-[212px_minmax(0,1fr)] max-[900px]:grid-cols-1">
      <aside ref={aside} className="sticky top-0 z-30 flex h-screen flex-col gap-5 border-r border-white/8 bg-ink-850 py-5 max-[900px]:h-auto max-[900px]:gap-0 max-[900px]:border-r-0 max-[900px]:border-b max-[900px]:py-0">
        <div className="flex items-center justify-between px-5.5 max-[900px]:h-16 max-[900px]:px-4">
          <Logo />
          <button ref={menuBtn} type="button" aria-expanded={menuOpen} aria-controls="app-menu" onClick={() => setMenuAt(menuOpen ? null : here)} className="hidden h-10 rounded-ui border border-white/16 bg-ink-800 px-4 text-sm max-[900px]:block">
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>

        <div id="app-menu" className={`contents ${menuOpen ? 'max-[900px]:flex max-[900px]:flex-col max-[900px]:gap-4 max-[900px]:pb-4' : 'max-[900px]:hidden'}`} onClick={e => { if ((e.target as Element).closest('a'))
            setMenuAt(null); }}>

        <div role="group" aria-label="View as" className="mx-2.5 flex gap-0.5 rounded-ui border border-white/10 p-0.75 text-[13px]">
          {roles.map(r => (<Link key={r.role} to={r.to} onClick={() => setViewRole(r.role)} aria-current={r.role === active ? 'true' : undefined} className={`flex h-7.5 flex-1 items-center justify-center rounded-[7px] transition-colors duration-200 ease-ui ${r.role === active ? 'bg-white font-medium text-ink-900' : 'text-white/72 hover:bg-white/6 hover:text-white'}`}>
              {r.label}
            </Link>))}
        </div>

        <nav aria-label="Workspace" className="flex flex-col gap-0.5 text-sm">
          {links.map(l => (<Link key={l.label} to={l.to} aria-current={l.current ? 'page' : undefined} className={`mx-2.5 flex h-9 shrink-0 items-center max-[900px]:h-11 justify-between gap-2 rounded-ui px-3 transition-colors duration-200 ease-ui ${l.current ? 'bg-white/8 text-white' : 'text-white/72 hover:bg-white/6 hover:text-white'}`}>
              {l.label}
            </Link>))}
        </nav>

        <Button to="/startups" variant="secondary" size="sm" className="mx-2.5 justify-start font-normal">Find startups</Button>

        <div className="mt-auto flex items-center gap-2.5 border-t border-white/8 px-5.5 pt-4 max-[900px]:px-4">
          {!user ? (<Link to="/login" className="text-[13px] text-white/72 hover:text-link-hover">Not signed in · Log in</Link>) : (<>

              {user.role === 'investor' ? (<Link to="/investor/profile" aria-current={pathname === '/investor/profile' ? 'page' : undefined} className="-m-1 flex min-w-0 items-center gap-2.5 rounded-ui p-1 transition-colors duration-200 ease-ui hover:bg-white/6">
                  <Avatar initials={user.initials}/>
                  <span className="min-w-0 text-[13px] leading-[1.35]">
                    <span className="block truncate" title={user.name}>{user.name}</span>
                    {user.org && <span className="block truncate text-white/58">{user.org}</span>}
                  </span>
                </Link>) : (<>
                  <Avatar initials={user.initials}/>
                  <div className="min-w-0 text-[13px] leading-[1.35]">
                    <div className="truncate" title={user.name}>{user.name}</div>
                    {user.org && <div className="truncate text-white/58">{user.org}</div>}
                  </div>
                </>)}
              <button type="button" aria-label="Log out" title="Log out" onClick={() => { logOut(); navigate('/login'); }} className="ml-auto grid size-8 shrink-0 place-items-center rounded-full text-white/64 transition-colors duration-200 ease-ui hover:bg-white/6 hover:text-white">
                <LogOut size={16} strokeWidth={1.5} aria-hidden/>
              </button>
            </>)}
        </div>
        </div>
      </aside>
      <main className="min-w-0">
        <Suspense>
          <Outlet />
        </Suspense>
      </main>
    </div>);
}
