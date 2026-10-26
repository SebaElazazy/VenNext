import { Suspense, useEffect, useState } from 'react'
import { Link, Outlet, useLocation } from 'react-router'
import { Button } from '../components/Button'
import { Avatar, Logo } from '../components/ui'
import { useSession } from '../session'

const nav = [
  { label: 'Home', to: '/', match: (p: string) => p === '/' },
  { label: 'How it works', to: '/#narrative', match: () => false },
  { label: 'Browse startups', to: '/startups', match: (p: string) => p.startsWith('/startups') },
  { label: 'Verification', to: '/#trust', match: () => false },
]

/** Top bar for Home, Browse and Startup Details. Home starts transparent and frosts after 40px. */
export default function PublicLayout() {
  const { pathname } = useLocation()
  const { user } = useSession()
  const isHome = pathname === '/'
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    if (!isHome) return
    const onScroll = () => setScrolled(window.scrollY > 40)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [isHome])

  // Home: a floating rounded bar that frosts after 40px. App pages: a flat sticky bar.
  const header = isHome
    ? `fixed inset-x-0 flex justify-center px-[5vw] transition-[padding] duration-600 ease-ui ${scrolled ? 'py-3' : 'py-6.5'}`
    : 'sticky border-b border-white/10 bg-[rgba(5,8,15,.86)] px-[4vw] py-3.5 backdrop-blur-[12px]'
  const inner = isHome
    ? `w-full max-w-[1440px] rounded-panel border py-2.5 pr-2.5 pl-6 backdrop-blur-[18px] backdrop-saturate-140 transition-colors duration-600 ${scrolled ? 'border-white/16 bg-[rgba(14,20,32,.6)]' : 'border-transparent'}`
    : ''

  return (
    <>
      <header className={`top-0 z-20 ${header}`}>
        <div className={`flex items-center justify-between gap-6 ${inner}`}>
          <Logo />
          <nav aria-label="Main" className="flex items-center gap-8 text-sm max-[900px]:hidden">
            {nav.map(n => {
              const current = n.match(pathname)
              return (
                <Link
                  key={n.label}
                  to={n.to}
                  aria-current={current ? 'page' : undefined}
                  className={current ? 'border-b border-white pb-1 text-white' : 'text-white/64 transition-colors hover:text-white'}
                >
                  {n.label}
                </Link>
              )
            })}
          </nav>
          {user ? (
            <div className="flex items-center gap-3 text-sm">
              <span>{user.name}</span>
              <Avatar initials={user.initials} />
            </div>
          ) : (
            <div className="flex items-center gap-4.5 text-sm">
              <Link to="/login" className="text-white/64 transition-colors hover:text-white">Log in</Link>
              {isHome ? (
                <Button to="/signup" size="sm" className="h-9! px-4!">Get started<span aria-hidden>›</span></Button>
              ) : (
                <Button to="/signup" size="sm" className="px-5! font-normal">Get started</Button>
              )}
            </div>
          )}
        </div>
      </header>
      <Suspense>
        <Outlet />
      </Suspense>
    </>
  )
}
