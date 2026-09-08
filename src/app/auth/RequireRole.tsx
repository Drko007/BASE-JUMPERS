import { Navigate, Outlet, useLocation } from 'react-router';
import type { UserRole } from '../data/types';
import { homeForRole, useAuth } from './AuthContext';
import PageLoader from '../components/layout/PageLoader';

/**
 * Route guard. Unauthenticated users go to /login and come back afterwards.
 * Authenticated users with the wrong role are sent to their own home.
 */
export default function RequireRole({ roles }: { roles: UserRole[] }) {
  const { user, status } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <PageLoader />;
  if (!user) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  if (!roles.includes(user.role)) return <Navigate to={homeForRole(user.role)} replace />;
  return <Outlet />;
}
