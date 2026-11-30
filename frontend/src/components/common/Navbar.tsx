import { useState } from 'react';
import { Heart, LayoutDashboard, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { useFavorites } from '@/hooks/useFavorites';
import { Logo } from './Logo';

const NAV_LINKS = [
  { to: APP_ROUTES.HOME, label: 'Home' },
  { to: APP_ROUTES.PETS, label: 'Browse Pets' },
  { to: APP_ROUTES.FIND_MY_PET, label: 'Find My Pet' },
  { to: APP_ROUTES.HOW_IT_WORKS, label: 'How It Works' },
  { to: APP_ROUTES.ABOUT, label: 'About' },
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { favoriteIds } = useFavorites();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const dashboardRoute =
    user?.role === 'PROVIDER'
      ? APP_ROUTES.PROVIDER_DASHBOARD
      : user?.role === 'ADMIN'
        ? APP_ROUTES.ADMIN_DASHBOARD
        : APP_ROUTES.MY_APPLICATIONS;

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate(APP_ROUTES.HOME);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#EAE4D8] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#E5EFE7] text-[#24352C]'
                    : 'text-[#586A60] hover:bg-[#FAF7F2] hover:text-[#24352C]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-2.5 lg:flex">
          {isAuthenticated && user ? (
            <>
              {user.role === 'ADOPTER' && (
                <Link
                  to={APP_ROUTES.FAVORITES}
                  aria-label="Saved favorites"
                  className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE4D8] bg-[#FAF7F2] text-[#24352C] hover:bg-[#E5EFE7]"
                >
                  <Heart className="h-4 w-4" />
                  {favoriteIds.length > 0 && (
                    <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#F4A261] px-1 text-[10px] font-bold text-white">
                      {favoriteIds.length}
                    </span>
                  )}
                </Link>
              )}
              <Button variant="soft" size="sm" asChild>
                <Link to={dashboardRoute}>
                  <LayoutDashboard className="h-4 w-4" />
                  {user.role === 'ADOPTER' ? 'My Applications' : 'Dashboard'}
                </Link>
              </Button>
              <Button variant="outline" size="sm" asChild>
                <Link to={APP_ROUTES.PROFILE}>
                  <UserIcon className="h-4 w-4" />
                  {(user.name || 'Account').split(' ')[0]}
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link to={APP_ROUTES.REGISTER}>Register</Link>
              </Button>
              <Button asChild>
                <Link to={APP_ROUTES.LOGIN}>
                  <UserIcon className="h-4 w-4" />
                  Login
                </Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#EAE4D8] text-[#24352C] lg:hidden"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#EAE4D8] bg-white px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                    isActive ? 'bg-[#E5EFE7] text-[#24352C]' : 'text-[#586A60]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="mt-4 flex flex-col gap-2 border-t border-[#EAE4D8] pt-4">
            {isAuthenticated && user ? (
              <>
                {user.role === 'ADOPTER' && (
                  <Button variant="soft" asChild onClick={() => setMobileOpen(false)}>
                    <Link to={APP_ROUTES.FAVORITES}>
                      Favorites ({favoriteIds.length})
                    </Link>
                  </Button>
                )}
                <Button variant="soft" asChild onClick={() => setMobileOpen(false)}>
                  <Link to={dashboardRoute}>
                    {user.role === 'ADOPTER' ? 'My Applications' : 'Dashboard'}
                  </Link>
                </Button>
                <Button variant="outline" asChild onClick={() => setMobileOpen(false)}>
                  <Link to={APP_ROUTES.PROFILE}>Profile ({user.name})</Link>
                </Button>
                <Button variant="ghost" onClick={handleLogout}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" asChild onClick={() => setMobileOpen(false)}>
                  <Link to={APP_ROUTES.REGISTER}>Register</Link>
                </Button>
                <Button asChild onClick={() => setMobileOpen(false)}>
                  <Link to={APP_ROUTES.LOGIN}>Login</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
