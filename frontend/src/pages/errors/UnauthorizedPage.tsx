import { ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';

export function UnauthorizedPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-100 text-red-600">
        <ShieldAlert className="h-8 w-8" />
      </div>
      <h1 className="font-heading text-3xl font-bold text-[#24352C]">Access Restricted</h1>
      <p className="mt-2 max-w-md text-sm text-[#586A60]">
        You do not have permission to view this page with your current account role.
      </p>
      <Button className="mt-6" asChild>
        <Link to={APP_ROUTES.HOME}>Return Home</Link>
      </Button>
    </div>
  );
}
