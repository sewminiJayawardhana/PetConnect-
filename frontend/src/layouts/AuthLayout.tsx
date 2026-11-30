import { ArrowLeft } from 'lucide-react';
import { Link, Outlet } from 'react-router-dom';
import { Logo } from '@/components/common/Logo';
import { APP_ROUTES } from '@/constants';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAF7F2]">
      <header className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6">
        <Logo />
        <Link
          to={APP_ROUTES.HOME}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#586A60] hover:text-[#36745B]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <Outlet />
      </main>
    </div>
  );
}
