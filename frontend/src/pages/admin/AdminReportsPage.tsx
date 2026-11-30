import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ReportStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { adoptionService } from '@/services/adoption.service';
import type { PetReport, ReportStatus } from '@/types/adoption.types';
import { formatDate } from '@/utils/formatters';

export function AdminReportsPage() {
  const [reports, setReports] = useState<PetReport[]>([]);

  const load = () => adoptionService.getReports().then(setReports);

  useEffect(() => {
    load();
  }, []);

  const update = async (id: string, status: ReportStatus) => {
    await adoptionService.updateReportStatus(id, status);
    toast.success(`Report marked as ${status.toLowerCase()}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#24352C]">Reported Listings</h1>
        <p className="text-sm text-[#586A60]">Review and resolve flagged pet listings.</p>
      </div>

      <div className="space-y-4">
        {reports.map((rep) => (
          <div
            key={rep.id}
            className="flex flex-col justify-between gap-4 rounded-2xl border border-[#EAE4D8] bg-white p-5 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2.5">
                <p className="font-heading font-semibold text-[#24352C]">
                  {rep.petName} — {rep.reason}
                </p>
                <ReportStatusBadge status={rep.status} />
              </div>
              <p className="text-sm text-[#586A60]">{rep.details}</p>
              <p className="text-xs text-[#7D8C83]">
                Reported by {rep.reportedBy} on {formatDate(rep.createdAt)}
              </p>
            </div>

            {rep.status === 'OPEN' && (
              <div className="flex shrink-0 gap-2">
                <Button variant="soft" size="sm" onClick={() => update(rep.id, 'RESOLVED')}>
                  Resolve
                </Button>
                <Button variant="outline" size="sm" onClick={() => update(rep.id, 'DISMISSED')}>
                  Dismiss
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
