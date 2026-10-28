import { Suspense } from 'react';
import { Link, Outlet } from 'react-router';
import { Logo } from '../components/ui';
export default function AuthLayout() {
    return (<div className="flex min-h-screen flex-col">
      <header className="flex h-16 items-center justify-between gap-6 border-b border-white/8 px-[4vw]">
        <Logo />
        <Link to="/" className="text-sm text-white/72 transition-colors duration-200 ease-ui hover:text-white">‹ Back to site</Link>
      </header>
      <Suspense>
        <Outlet />
      </Suspense>
    </div>);
}
