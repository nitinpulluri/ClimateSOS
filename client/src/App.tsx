import { lazy, Suspense, useEffect, type ReactNode } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import type { Role } from '@shared/types';
import { homeFor, useAuth } from '@/store/auth';
import { usePrefs } from '@/store/prefs';
import { SkeletonList } from '@/components/ui';
import Landing from '@/pages/public/Landing';
import AuthPage from '@/pages/public/AuthPage';
import LivePage from '@/pages/public/LivePage';

const CitizenLayout = lazy(() => import('@/components/layout/CitizenLayout'));
const CitizenHome = lazy(() => import('@/pages/citizen/CitizenHome'));
const RegisterWizard = lazy(() => import('@/pages/citizen/RegisterWizard'));
const Tracker = lazy(() => import('@/pages/citizen/Tracker'));
const VolunteerLayout = lazy(() => import('@/components/layout/VolunteerLayout'));
const VolunteerSetup = lazy(() => import('@/pages/volunteer/VolunteerSetup'));
const VolunteerHome = lazy(() => import('@/pages/volunteer/VolunteerHome'));
const Mission = lazy(() => import('@/pages/volunteer/Mission'));
const AdminLayout = lazy(() => import('@/components/layout/AdminLayout'));
const Dashboard = lazy(() => import('@/pages/admin/Dashboard'));
const LiveMapPage = lazy(() => import('@/pages/admin/LiveMapPage'));
const RequestsPage = lazy(() => import('@/pages/admin/RequestsPage'));
const PeoplePage = lazy(() => import('@/pages/admin/PeoplePage'));
const VolunteersPage = lazy(() => import('@/pages/admin/VolunteersPage'));
const SheltersPage = lazy(() => import('@/pages/admin/SheltersPage'));
const AlertsPage = lazy(() => import('@/pages/admin/AlertsPage'));
const AnalyticsPage = lazy(() => import('@/pages/admin/AnalyticsPage'));
const ActivityPage = lazy(() => import('@/pages/admin/ActivityPage'));

/** Client-side role guard (the server enforces the same rules). */
function RequireRole({ role, children }: { role: Role; children: ReactNode }) {
  const user = useAuth((s) => s.user);
  const loc = useLocation();
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(loc.pathname)}`} replace />;
  if (user.role !== role) return <Navigate to={homeFor(user)} replace />;
  return <>{children}</>;
}

export default function App() {
  const location = useLocation();
  const largeText = usePrefs((s) => s.largeText);
  useEffect(() => {
    document.documentElement.classList.toggle('large-text', largeText);
  }, [largeText]);
  // Animate between top-level sections; nested layouts animate their own outlets.
  const section = location.pathname.split('/')[1] || 'home';

  return (
    <Suspense fallback={<SkeletonList className="mx-auto max-w-3xl p-6" />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={section === 'login' || section === 'register' ? 'auth' : section}>
          <Route path="/" element={<Landing />} />
          <Route path="/live" element={<LivePage />} />
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/register" element={<AuthPage mode="register" />} />

          <Route path="/citizen" element={<RequireRole role="CITIZEN"><CitizenLayout /></RequireRole>}>
            <Route index element={<CitizenHome />} />
            <Route path="register" element={<RegisterWizard />} />
            <Route path="profiles/:id/edit" element={<RegisterWizard />} />
            <Route path="track" element={<Tracker />} />
            <Route path="track/:id" element={<Tracker />} />
          </Route>

          <Route path="/volunteer" element={<RequireRole role="VOLUNTEER"><VolunteerLayout /></RequireRole>}>
            <Route index element={<VolunteerHome />} />
            <Route path="setup" element={<VolunteerSetup />} />
            <Route path="mission/:id" element={<Mission />} />
          </Route>

          <Route path="/admin" element={<RequireRole role="ADMIN"><AdminLayout /></RequireRole>}>
            <Route index element={<Dashboard />} />
            <Route path="map" element={<LiveMapPage />} />
            <Route path="requests" element={<RequestsPage />} />
            <Route path="people" element={<PeoplePage />} />
            <Route path="volunteers" element={<VolunteersPage />} />
            <Route path="shelters" element={<SheltersPage />} />
            <Route path="alerts" element={<AlertsPage />} />
            <Route path="analytics" element={<AnalyticsPage />} />
            <Route path="activity" element={<ActivityPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
}
