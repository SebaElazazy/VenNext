import { Suspense, useEffect, useRef, useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { Button } from '../components/Button';
import { Avatar, Logo } from '../components/ui';
import { useSession } from '../session';
const nav = [
    { label: 'Home', to: '/', match: (p: string) => p === '/' },
    { label: 'How it works', to: '/#narrative', match: () => false },
    { label: 'Browse startups', to: '/startups', match: (p: string) => p.startsWith('/startups') },
    { label: 'Verification', to: '/#trust', match: () => false },
];
export default function PublicLayout() {
    const { pathname, hash } = useLocation();
    const { user } = useSession();
    const isHome = pathname === '/';
    const [scrolled, setScrolled] = useState(false);
    const here = pathname + hash;
    const [menuAt, setMenuAt] = useState<string | null>(null);
    const menuOpen = menuAt === here;
    const bar = useRef<HTMLElement>(null);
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
        const onDown = (e: MouseEvent) => { if (!bar.current?.contains(e.target as Node))
            setMenuAt(null); };
        document.addEventListener('keydown', onKey);
        document.addEventListener('mousedown', onDown);
        return () => {
            document.removeEventListener('keydown', onKey);
            document.removeEventListener('mousedown', onDown);
        };
    }, [menuOpen]);
    useEffect(() => {
        if (!isHome)
            return;
        const onScroll = () => setScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [isHome]);
    const header = isHome
        ? 'fixed inset-x-0 flex justify-center px-[5vw] py-3'
        : 'sticky border-b border-white/10 bg-[rgba(5,8,15,.86)] px-[4vw] py-3.5 backdrop-blur-[12px]';
    const inner = isHome
        ? `w-full max-w-[1440px] rounded-panel border py-2.5 pr-2.5 pl-6 transition-[translate,scale,background-color,border-color,backdrop-filter] duration-300 ease-ui ${scrolled ? 'border-white/16 bg-[rgba(14,20,32,.6)] backdrop-blur-[18px] backdrop-saturate-140' : 'translate-y-3.5 border-transparent'}`
        : '';
    return (<>
      <header ref={bar} className={`top-0 z-20 ${header}`}>
        <div className={`flex items-center justify-between gap-6 ${inner}`}>
          <Logo />
          <nav aria-label="Main" className="flex items-center gap-8 text-sm max-[900px]:hidden">
            {nav.map(n => {
            const current = n.match(pathname);
            return (<Link key={n.label} to={n.to} aria-current={current ? 'page' : undefined} className={current ? 'border-b border-white pb-1 text-white' : 'text-white/64 transition-colors duration-200 ease-ui hover:text-white'}>
                  {n.label}
                </Link>);
        })}
          </nav>
          {user ? (<div className="flex items-center gap-3 text-sm max-[900px]:ml-auto">
              <span>{user.name}</span>
              <Avatar initials={user.initials}/>
            </div>) : (<div className="flex items-center gap-4.5 text-sm max-[900px]:ml-auto">
              <Link to="/login" className="text-white/64 transition-colors duration-200 ease-ui hover:text-white max-[900px]:hidden">Log in</Link>
              {isHome ? (<Button to="/signup" size="sm" className="h-9! px-4!">Get started<span aria-hidden>›</span></Button>) : (<Button to="/signup" size="sm" className="px-5! font-normal">Get started</Button>)}
            </div>)}
          <button ref={menuBtn} type="button" aria-expanded={menuOpen} aria-controls="mobile-nav" onClick={() => setMenuAt(menuOpen ? null : here)} className="hidden h-11 rounded-panel border border-white/16 bg-ink-800 px-4.5 text-sm max-[900px]:block">
            {menuOpen ? 'Close' : 'Menu'}
          </button>
        </div>
        {menuOpen && (<nav id="mobile-nav" aria-label="Main" onClick={e => { if ((e.target as Element).closest('a'))
            setMenuAt(null); }} className={`absolute top-full flex flex-col rounded-panel border border-white/16 bg-ink-800 p-2 text-[17px] transition-[opacity,translate,scale] duration-200 ease-ui starting:-translate-y-1 starting:opacity-0 ${isHome ? 'inset-x-[5vw]' : 'inset-x-[4vw]'} ${isHome && !scrolled ? 'mt-5.5' : 'mt-2'}`}>
            {nav.map(n => (<Link key={n.label} to={n.to} aria-current={n.match(pathname) ? 'page' : undefined} className={`rounded-ui px-4 py-3.5 hover:bg-white/6 ${n.match(pathname) ? 'text-white' : 'text-white/80'}`}>
                {n.label}
              </Link>))}
            {!user && (<>
                <Link to="/login" className="border-t border-white/10 px-4 py-3.5 text-white/80 hover:bg-white/6">Log in</Link>
                <Link to="/signup" className="rounded-ui px-4 py-3.5 text-white hover:bg-white/6">Create account</Link>
              </>)}
          </nav>)}
      </header>
      <Suspense>
        <Outlet />
      </Suspense>
    </>);
}
