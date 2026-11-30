import { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardList, PawPrint, PlusCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ApplicationStatusBadge } from '@/components/common/StatusBadge';
import { StatCard } from '@/components/dashboard/StatCard';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';
import { useAuth } from '@/context/AuthContext';
import { adoptionService } from '@/services/adoption.service';
import { petService } from '@/services/pet.service';
import type { AdoptionApplication } from '@/types/adoption.types';
import type { Pet } from '@/types/pet.types';
import { formatDate } from '@/utils/formatters';

export function ProviderDashboardPage() {
  const { user } = useAuth();
  const [pets, setPets] = useState<Pet[]>([]);
  const [requests, setRequests] = useState<AdoptionApplication[]>([]);

  useEffect(() => {
    if (!user) return;
    petService.getProviderPets(user.id).then(setPets);
    adoptionService.getProviderRequests(user.id).then(setRequests);
  }, [user?.id]);

  const availableCount = pets.filter((p) => p.adoptionStatus === 'AVAILABLE').length;
  const pendingRequests = requests.filter(
    (r) => r.status === 'PENDING' || r.status === 'UNDER_REVIEW'
  ).length;
  const completedCount = requests.filter((r) => r.status === 'COMPLETED').length;

  const chartData = [
    { name: 'Available', count: availableCount },
    { name: 'Pending Req', count: pendingRequests },
    { name: 'Adopted', count: pets.filter((p) => p.adoptionStatus === 'ADOPTED').length },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#24352C]">Provider Dashboard</h1>
          <p className="text-sm text-[#586A60]">
            Manage your pet listings and review incoming adoption applications.
          </p>
        </div>
        <Button asChild>
          <Link to={APP_ROUTES.PROVIDER_NEW_PET}>
            <PlusCircle className="h-4 w-4" />
            Add New Pet
          </Link>
        </Button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Listings" value={pets.length} icon={<PawPrint className="h-4 w-4" />} />
        <StatCard
          title="Available Pets"
          value={availableCount}
          icon={<PawPrint className="h-4 w-4" />}
        />
        <StatCard
          title="Active Requests"
          value={pendingRequests}
          icon={<ClipboardList className="h-4 w-4" />}
        />
        <StatCard
          title="Completed Adoptions"
          value={completedCount}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#EAE4D8] bg-white p-5">
          <h2 className="mb-4 font-heading text-base font-semibold text-[#24352C]">
            Listing &amp; Adoption Overview
          </h2>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D8" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#36745B" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl border border-[#EAE4D8] bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-base font-semibold text-[#24352C]">
              Recent Adoption Requests
            </h2>
            <Link
              to={APP_ROUTES.PROVIDER_REQUESTS}
              className="text-xs font-semibold text-[#36745B] hover:underline"
            >
              View All
            </Link>
          </div>
          <div className="space-y-3">
            {requests.slice(0, 4).map((req) => (
              <Link
                key={req.id}
                to={`/provider/requests/${req.id}`}
                className="flex items-center justify-between rounded-xl border border-[#EAE4D8] p-3 hover:bg-[#FAF7F2]"
              >
                <div>
                  <p className="text-sm font-semibold text-[#24352C]">
                    {req.adopterName} → {req.petName}
                  </p>
                  <p className="text-xs text-[#586A60]">{formatDate(req.submittedAt)}</p>
                </div>
                <ApplicationStatusBadge status={req.status} />
              </Link>
            ))}
            {requests.length === 0 && (
              <p className="text-sm text-[#586A60]">No adoption requests yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
