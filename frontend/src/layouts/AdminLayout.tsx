import { useState } from 'react';
import {
  AlertTriangle,
  ClipboardCheck,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  PawPrint,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import { Logo } from '@/components/common/Logo';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';

const ADMIN_LINKS = [
  { to: APP_ROUTES.ADMIN_DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { to: APP_ROUTES.ADMIN_USERS, label: 'Users', icon: Users },
  { to: APP_ROUTES.ADMIN_PETS, label: 'Pet Listings', icon: PawPrint },
  { to: APP_ROUTES.ADMIN_ADOPTIONS, label: 'Adoptions', icon: ClipboardCheck },
  { to: APP_ROUTES.ADMIN_REPORTS, label: 'Reports', icon: AlertTriangle },
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate(APP_ROUTES.HOME);
  };

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div>
        <div className="mb-8 flex items-center justify-between">
          <Logo />
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1 text-[#586A60] lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-[#7D8C83]">
          Admin Console
        </p>
        <nav className="space-y-1">
          {ADMIN_LINKS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === APP_ROUTES.ADMIN_DASHBOARD}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    isActive
                      ? 'bg-[#36745B] text-white shadow-sm'
                      : 'text-[#24352C] hover:bg-[#E5EFE7]'
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-[#EAE4D8] pt-4">
        <Link
          to={APP_ROUTES.HOME}
          className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm text-[#586A60] hover:bg-[#FAF7F2] hover:text-[#24352C]"
        >
          <ExternalLink className="h-4 w-4" />
          View Public Site
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-xl px-3.5 py-2 text-sm text-red-600 hover:bg-red-50"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF7F2]">
      <aside className="hidden w-64 shrink-0 border-r border-[#EAE4D8] bg-white lg:block">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-64 bg-white shadow-xl">{sidebarContent}</aside>
        </div>
      )}

      <div className="flex flex-1 flex-col">
        <header className="flex h-16 items-center justify-between border-b border-[#EAE4D8] bg-white px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="rounded-xl border border-[#EAE4D8] p-2 text-[#24352C] lg:hidden"
            aria-label="Open sidebar"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="ml-auto flex items-center gap-3">
            <div className="text-right">
              <p className="text-sm font-semibold text-[#24352C]">{user?.name || 'Admin'}</p>
              <p className="text-xs text-[#586A60]">Administrator</p>
            </div>
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#FEF0E4] font-heading text-sm font-bold text-[#9A4E12]">
              {(user?.name || 'A').charAt(0)}
            </div>
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
