import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Button } from './Button';

export function PublicHeader() {
  return (
    <header className="absolute inset-x-0 top-0 z-30 px-4 pt-5 sm:px-6">
      <div className="anim-slide-down relative mx-auto grid max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-3 lg:pl-10">
        <Link
          to="/"
          className="justify-self-start text-sm font-extrabold tracking-tight text-ink"
        >
          Lead<span className="text-sage">Flow</span>
        </Link>

        <nav className="pill-nav hidden justify-self-center sm:inline-flex">
          <a
            href="#how"
            className="rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition hover:text-ink"
          >
            How it works
          </a>
          <a
            href="#capture"
            className="rounded-full bg-sage px-4 py-2 text-sm font-semibold text-white transition hover:bg-sage-mid"
          >
            Get a quote
          </a>
        </nav>

        <div className="flex items-center justify-end gap-3 justify-self-end">
          <a
            href="#capture"
            className="rounded-full bg-sage px-4 py-2 text-sm font-semibold text-white sm:hidden"
          >
            Get a quote
          </a>
          <Link
            to="/login"
            className="rounded-full px-3 py-2 text-sm font-medium text-ink-soft transition hover:bg-white/70 hover:text-ink"
          >
            Team
          </Link>
        </div>
      </div>
    </header>
  );
}

export function DashboardHeader() {
  const { user, logout, isAdmin } = useAuth();

  return (
    <header className="sticky top-0 z-30 border-b border-line/60 bg-cream/80 backdrop-blur-md">
      <div className="anim-slide-down mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-5">
          <Link to="/dashboard" className="text-sm font-extrabold tracking-tight text-ink">
            Lead<span className="text-sage">Flow</span>
          </Link>
          <nav className="pill-nav hidden sm:inline-flex">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) =>
                `rounded-full px-3.5 py-1.5 text-sm transition ${
                  isActive ? 'bg-sage-mist font-semibold text-sage' : 'text-ink-soft hover:text-ink'
                }`
              }
            >
              Leads
            </NavLink>
            {isAdmin && (
              <NavLink
                to="/dashboard/users"
                className={({ isActive }) =>
                  `rounded-full px-3.5 py-1.5 text-sm transition ${
                    isActive ? 'bg-sage-mist font-semibold text-sage' : 'text-ink-soft hover:text-ink'
                  }`
                }
              >
                Users
              </NavLink>
            )}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden text-right sm:block">
            <p className="text-sm font-semibold text-ink">{user?.name}</p>
            <p className="label-caps">{user?.role}</p>
          </div>
          <Button variant="secondary" onClick={logout}>
            Log out
          </Button>
        </div>
      </div>
    </header>
  );
}
