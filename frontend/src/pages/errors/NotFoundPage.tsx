import { PawPrint } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';

export function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E5EFE7] text-[#36745B]">
        <PawPrint className="h-8 w-8" />
      </div>
      <h1 className="font-heading text-3xl font-bold text-[#24352C]">Page Not Found</h1>
      <p className="mt-2 max-w-md text-sm text-[#586A60]">
        Oops! The page you&apos;re looking for doesn&apos;t exist or may have been moved.
      </p>
      <div className="mt-6 flex gap-3">
        <Button asChild>
          <Link to={APP_ROUTES.HOME}>Go Home</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link to={APP_ROUTES.PETS}>Browse Pets</Link>
        </Button>
      </div>
    </div>
  );
}
