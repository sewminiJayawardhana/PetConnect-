import { useEffect, useState } from 'react';
import { ApplicationStatusBadge } from '@/components/common/StatusBadge';
import { adoptionService } from '@/services/adoption.service';
import type { AdoptionApplication } from '@/types/adoption.types';
import { formatDate } from '@/utils/formatters';

export function AdminAdoptionsPage() {
  const [adoptions, setAdoptions] = useState<AdoptionApplication[]>([]);

  useEffect(() => {
    adoptionService.getAllAdoptions().then(setAdoptions);
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#24352C]">Adoption Activity</h1>
        <p className="text-sm text-[#586A60]">Monitor all adoption applications platform-wide.</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EAE4D8] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE4D8] bg-[#FAF7F2] text-xs uppercase text-[#586A60]">
            <tr>
              <th className="px-4 py-3">Adopter</th>
              <th className="px-4 py-3">Pet</th>
              <th className="px-4 py-3">Submitted</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE4D8]">
            {adoptions.map((a) => (
              <tr key={a.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#24352C]">{a.adopterName}</p>
                  <p className="text-xs text-[#586A60]">{a.adopterEmail}</p>
                </td>
                <td className="px-4 py-3">{a.petName}</td>
                <td className="px-4 py-3 text-[#586A60]">{formatDate(a.submittedAt)}</td>
                <td className="px-4 py-3">
                  <ApplicationStatusBadge status={a.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
