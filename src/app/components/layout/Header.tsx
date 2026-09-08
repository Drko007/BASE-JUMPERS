import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router';
import { LogOut, Menu, Shield, X } from 'lucide-react';
import { env } from '@/lib/env';
import { homeForRole, useAuth } from '../../auth/AuthContext';

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
    isActive ? 'bg-white/15' : 'hover:bg-white/10'
  }`;

export default function Header() {
  const { user, status, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    setOpen(false);
    navigate('/');
  };

  const links = (
    <>
      <NavLink to="/search" className={linkClass} onClick={() => setOpen(false)}>
        Find a fundi
      </NavLink>
      {user ? (
        <NavLink to={homeForRole(user.role)} className={linkClass} onClick={() => setOpen(false)}>
          {user.role === 'admin'
            ? 'Admin'
            : user.role === 'professional'
              ? 'My jobs'
              : 'My bookings'}
        </NavLink>
      ) : (
        <NavLink to="/login?role=professional" className={linkClass} onClick={() => setOpen(false)}>
          For professionals
        </NavLink>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-50 bg-primary text-white shadow-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="flex items-center gap-2" aria-label={`${env.appName} home`}>
          <span className="rounded-lg bg-secondary p-2">
            <Shield className="h-5 w-5" />
          </span>
          <span className="text-lg font-bold">{env.appName}</span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex" aria-label="Main">
          {links}
          {status === 'signed-in' && user ? (
            <div className="ml-2 flex items-center gap-2 border-l border-white/20 pl-3">
              <img src={user.avatar} alt="" className="h-8 w-8 rounded-full object-cover" />
              <span className="max-w-[10rem] truncate text-sm">{user.name}</span>
              <button
                onClick={handleSignOut}
                className="rounded-lg p-2 hover:bg-white/10"
                aria-label="Sign out"
                title="Sign out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : status === 'signed-out' ? (
            <Link
              to="/login"
              className="ml-2 rounded-lg bg-secondary px-4 py-2 text-sm font-medium hover:bg-orange-600"
            >
              Sign in
            </Link>
          ) : null}
        </nav>

        <button
          className="rounded-lg p-2 hover:bg-white/10 sm:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-label="Toggle menu"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav
          className="flex flex-col gap-1 border-t border-white/10 px-4 py-3 sm:hidden"
          aria-label="Mobile"
        >
          {links}
          {user ? (
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 rounded-lg px-4 py-2 text-left text-sm hover:bg-white/10"
            >
              <LogOut className="h-4 w-4" /> Sign out ({user.name})
            </button>
          ) : (
            <Link
              to="/login"
              onClick={() => setOpen(false)}
              className="rounded-lg bg-secondary px-4 py-2 text-sm font-medium"
            >
              Sign in
            </Link>
          )}
        </nav>
      )}
    </header>
  );
}
