import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ApplicationStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { adoptionService } from '@/services/adoption.service';
import type { AdoptionApplication, ApplicationStatus } from '@/types/adoption.types';
import { formatDate } from '@/utils/formatters';

export function ProviderRequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<AdoptionApplication[]>([]);
  const [statusFilter, setStatusFilter] = useState<'ALL' | ApplicationStatus>('ALL');

  useEffect(() => {
    if (!user) return;
    adoptionService.getProviderRequests(user.id).then(setRequests);
  }, [user?.id]);

  const filtered =
    statusFilter === 'ALL' ? requests : requests.filter((r) => r.status === statusFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-heading text-2xl font-bold text-[#24352C]">Adoption Requests</h1>
          <p className="text-sm text-[#586A60]">Review and process adopter applications.</p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'ALL' | ApplicationStatus)}
          className="h-10 rounded-xl border border-[#DDD6C7] bg-white px-3 text-sm text-[#24352C]"
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="APPROVED">Approved</option>
          <option value="COMPLETED">Completed</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EAE4D8] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE4D8] bg-[#FAF7F2] text-xs uppercase text-[#586A60]">
            <tr>
              <th className="px-4 py-3">Applicant</th>
              <th className="px-4 py-3">Pet</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE4D8]">
            {filtered.map((req) => (
              <tr key={req.id} className="hover:bg-[#FAF7F2]/60">
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#24352C]">{req.adopterName}</p>
                  <p className="text-xs text-[#586A60]">{req.adopterLocation}</p>
                </td>
                <td className="px-4 py-3 font-medium">{req.petName}</td>
                <td className="px-4 py-3 text-[#586A60]">{formatDate(req.submittedAt)}</td>
                <td className="px-4 py-3">
                  <ApplicationStatusBadge status={req.status} />
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="soft" size="sm" asChild>
                    <Link to={`/provider/requests/${req.id}`}>Review</Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
