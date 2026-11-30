import { PawPrint } from 'lucide-react';
import { Link } from 'react-router-dom';
import { APP_ROUTES } from '@/constants';

export function Logo({ className = '' }: { className?: string }) {
  return (
    <Link to={APP_ROUTES.HOME} className={`inline-flex items-center gap-2 ${className}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#36745B] text-white shadow-sm">
        <PawPrint className="h-5 w-5" />
      </span>
      <span className="font-heading text-xl font-bold tracking-tight">
        <span className="text-[#36745B]">Pet</span>
        <span className="text-[#24352C]">Connect</span>
      </span>
    </Link>
  );
}
