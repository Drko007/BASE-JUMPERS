import { lazy } from 'react';
import { createBrowserRouter } from 'react-router';
import AppLayout from './components/layout/AppLayout';
import RouteError from './components/layout/RouteError';
import RequireRole from './auth/RequireRole';
import Home from './pages/Home';

// Route-level code splitting keeps the first paint small on mobile data.
const SearchResults = lazy(() => import('./pages/SearchResults'));
const ProfessionalProfile = lazy(() => import('./pages/ProfessionalProfile'));
const Booking = lazy(() => import('./pages/Booking'));
const Login = lazy(() => import('./pages/Login'));
const UserDashboard = lazy(() => import('./pages/UserDashboard'));
const ProfessionalDashboard = lazy(() => import('./pages/ProfessionalDashboard'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const LegalPage = lazy(() => import('./pages/LegalPage'));
const NotFound = lazy(() => import('./pages/NotFound'));

export const router = createBrowserRouter([
  {
    Component: AppLayout,
    ErrorBoundary: RouteError,
    children: [
      { index: true, Component: Home },
      { path: 'search', Component: SearchResults },
      { path: 'professional/:id', Component: ProfessionalProfile },
      { path: 'login', Component: Login },
      { path: 'terms', Component: LegalPage },
      { path: 'privacy', Component: LegalPage },
      {
        element: <RequireRole roles={['customer']} />,
        children: [
          { path: 'booking/:professionalId', Component: Booking },
          { path: 'dashboard', Component: UserDashboard },
        ],
      },
      {
        element: <RequireRole roles={['professional']} />,
        children: [{ path: 'pro-dashboard', Component: ProfessionalDashboard }],
      },
      {
        element: <RequireRole roles={['admin']} />,
        children: [{ path: 'admin', Component: AdminDashboard }],
      },
      { path: '*', Component: NotFound },
    ],
  },
]);
