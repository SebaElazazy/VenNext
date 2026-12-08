import { lazy, Suspense, useEffect } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router';
import { useSession } from './session';
import AppLayout from './layouts/AppLayout';
import AuthLayout from './layouts/AuthLayout';
import PublicLayout from './layouts/PublicLayout';
const AdminConsole = lazy(() => import('./pages/AdminConsole'));
const Auth = lazy(() => import('./pages/Auth'));
const Browse = lazy(() => import('./pages/Browse'));
const DealRoom = lazy(() => import('./pages/DealRoom'));
const FounderDashboard = lazy(() => import('./pages/FounderDashboard'));
const Home = lazy(() => import('./pages/Home'));
const Notifications = lazy(() => import('./pages/Notifications'));
const InvestorDashboard = lazy(() => import('./pages/InvestorDashboard'));
const InvestorProfile = lazy(() => import('./pages/InvestorProfile'));
const Offer = lazy(() => import('./pages/Offer'));
const Settings = lazy(() => import('./pages/Settings'));
const StartupDetails = lazy(() => import('./pages/StartupDetails'));
const StartupWizard = lazy(() => import('./pages/StartupWizard'));
function ScrollManager() {
    const { pathname, hash } = useLocation();
    useEffect(() => {
        if (!hash) {
            window.scrollTo(0, 0);
            return;
        }
        let raf = 0, tries = 60;
        const find = () => {
            const el = document.getElementById(hash.slice(1));
            if (el)
                el.scrollIntoView();
            else if (tries-- > 0)
                raf = requestAnimationFrame(find);
        };
        find();
        return () => cancelAnimationFrame(raf);
    }, [pathname, hash]);
    return null;
}
function AuthenticatedLayout() {
    const { user, ready, sessionError } = useSession();
    const location = useLocation();

    if (!ready) return null;
    if (sessionError) {
        return <main className="px-[4vw] py-18">
          <p role="alert" className="text-sm text-danger">Unable to restore your account: {sessionError.message}</p>
        </main>;
    }
    if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;

    const rolePrefix = location.pathname.startsWith('/admin')
        ? 'admin'
        : location.pathname.startsWith('/founder')
            ? 'founder'
            : location.pathname.startsWith('/investor')
                ? 'investor'
                : null;

    if (rolePrefix && rolePrefix !== user.role)
        return <Navigate to={`/${user.role}`} replace />;

    return <Outlet />;
}

export default function App() {
    return (<>
      <ScrollManager />
      <Suspense>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<Home />}/>
            <Route path="startups" element={<Browse />}/>
            <Route path="startups/:id" element={<StartupDetails />}/>
          </Route>
          <Route element={<AuthLayout />}>
            {['login', 'signup', 'forgot-password', 'reset-password', 'verify'].map(p => (<Route key={p} path={p} element={<Auth />}/>))}
          </Route>
          <Route path="startups/:id/offer" element={<Offer />}/>
          <Route element={<AuthenticatedLayout />}>
          <Route element={<AppLayout />}>
            <Route path="founder" element={<FounderDashboard />}/>
            <Route path="founder/startup" element={<StartupWizard key="edit"/>}/>
            <Route path="founder/startup/new" element={<StartupWizard key="new" isNew/>}/>
            <Route path="investor" element={<InvestorDashboard />}/>
            <Route path="investor/profile" element={<InvestorProfile />}/>
            <Route path="admin" element={<AdminConsole />}/>
            <Route path="deals/:id" element={<DealRoom />}/>
            <Route path="notifications" element={<Notifications />}/>
            <Route path="settings" element={<Settings />}/>
          </Route>
          </Route>
          <Route path="*" element={<p className="px-[4vw] py-18 text-white/64">Page not found.</p>}/>
        </Routes>
      </Suspense>
    </>);
}
