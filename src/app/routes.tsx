import { createBrowserRouter } from 'react-router';
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import ProfessionalProfile from './pages/ProfessionalProfile';
import Booking from './pages/Booking';
import UserDashboard from './pages/UserDashboard';
import ProfessionalDashboard from './pages/ProfessionalDashboard';
import AdminDashboard from './pages/AdminDashboard';
import NotFound from './pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: Home,
  },
  {
    path: '/search',
    Component: SearchResults,
  },
  {
    path: '/professional/:id',
    Component: ProfessionalProfile,
  },
  {
    path: '/booking/:professionalId',
    Component: Booking,
  },
  {
    path: '/dashboard',
    Component: UserDashboard,
  },
  {
    path: '/pro-dashboard',
    Component: ProfessionalDashboard,
  },
  {
    path: '/admin',
    Component: AdminDashboard,
  },
  {
    path: '*',
    Component: NotFound,
  },
]);
