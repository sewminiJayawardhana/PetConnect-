import { useEffect, useState } from 'react';
import { ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { EmptyState } from '@/components/common/EmptyState';
import { ApplicationStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { adoptionService } from '@/services/adoption.service';
import type { AdoptionApplication } from '@/types/adoption.types';
import { formatDate } from '@/utils/formatters';

export function MyApplicationsPage() {
  const { user } = useAuth();
  const [applications, setApplications] = useState<AdoptionApplication[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    if (!user) return;
    setLoading(true);
    adoptionService
      .getMyApplications(user.id)
      .then(setApplications)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, [user?.id]);

  const handleWithdraw = async (id: string) => {
    await adoptionService.updateStatus(id, 'WITHDRAWN');
    toast.success('Application withdrawn');
    load();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-bold text-[#24352C] sm:text-3xl">
          My Adoption Applications
        </h1>
        <p className="mt-1 text-sm text-[#586A60]">
          Track the status of your adoption requests and provider updates.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-[#586A60]">Loading applications...</p>
      ) : applications.length === 0 ? (
        <EmptyState
          icon={<ClipboardList className="h-7 w-7" />}
          title="No applications submitted yet"
          description="Once you find a pet you love, submit an adoption application to track its progress here."
          action={
            <Button asChild>
              <Link to={APP_ROUTES.PETS}>Find a Pet</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE4D8] bg-white p-5 shadow-sm sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-4">
                <img
                  src={app.petImage}
                  alt={app.petName}
                  className="h-16 w-16 rounded-2xl object-cover"
                />
                <div>
                  <div className="flex items-center gap-2.5">
                    <Link
                      to={`/pets/${app.petId}`}
                      className="font-heading text-lg font-bold text-[#24352C] hover:text-[#36745B]"
                    >
                      {app.petName}
                    </Link>
                    <ApplicationStatusBadge status={app.status} />
                  </div>
                  <p className="text-xs text-[#586A60]">
                    {app.petBreed} · Submitted {formatDate(app.submittedAt)}
                  </p>
                  {app.providerNotes && (
                    <p className="mt-1.5 text-xs text-[#36745B]">
                      Provider note: {app.providerNotes}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link to={`/pets/${app.petId}`}>View Pet</Link>
                </Button>
                {app.status === 'PENDING' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleWithdraw(app.id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    Withdraw
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
