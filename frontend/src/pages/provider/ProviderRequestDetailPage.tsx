import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, XCircle } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { ApplicationStatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { APP_ROUTES } from '@/constants';
import { adoptionService } from '@/services/adoption.service';
import type { AdoptionApplication, ApplicationStatus } from '@/types/adoption.types';
import { formatDate } from '@/utils/formatters';

export function ProviderRequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [req, setReq] = useState<AdoptionApplication | undefined>();
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    adoptionService
      .getApplicationById(id)
      .then((data) => {
        setReq(data);
        setNotes(data?.providerNotes ?? '');
      })
      .finally(() => setLoading(false));
  }, [id]);

  const transition = async (nextStatus: ApplicationStatus) => {
    if (!req) return;
    const updated = await adoptionService.updateStatus(req.id, nextStatus, notes);
    setReq(updated);
    toast.success(`Application marked as ${nextStatus.replace('_', ' ')}`);
  };

  if (loading) return <p className="text-sm text-[#586A60]">Loading request...</p>;
  if (!req) return <p className="text-sm text-[#586A60]">Request not found.</p>;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to={APP_ROUTES.PROVIDER_REQUESTS}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#586A60] hover:text-[#36745B]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Adoption Requests
      </Link>

      <div className="rounded-2xl border border-[#EAE4D8] bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE4D8] pb-4">
          <div className="flex items-center gap-3">
            <img src={req.petImage} alt={req.petName} className="h-14 w-14 rounded-xl object-cover" />
            <div>
              <h1 className="font-heading text-xl font-bold text-[#24352C]">
                {req.adopterName} — {req.petName}
              </h1>
              <p className="text-xs text-[#586A60]">Submitted {formatDate(req.submittedAt)}</p>
            </div>
          </div>
          <ApplicationStatusBadge status={req.status} />
        </div>

        <div className="grid gap-4 rounded-xl bg-[#FAF7F2] p-4 text-sm sm:grid-cols-2">
          <p>
            <span className="text-[#586A60]">Email:</span> <strong>{req.adopterEmail}</strong>
          </p>
          <p>
            <span className="text-[#586A60]">Phone:</span> <strong>{req.adopterPhone}</strong>
          </p>
          <p>
            <span className="text-[#586A60]">Location:</span> <strong>{req.adopterLocation}</strong>
          </p>
          <p>
            <span className="text-[#586A60]">Home Type:</span>{' '}
            <strong>{req.homeType === 'APARTMENT' ? 'Apartment' : 'House w/ Garden'}</strong>
          </p>
          <p>
            <span className="text-[#586A60]">Children:</span>{' '}
            <strong>{req.hasChildren ? 'Yes' : 'No'}</strong>
          </p>
          <p>
            <span className="text-[#586A60]">Other Pets:</span>{' '}
            <strong>{req.hasOtherPets ? 'Yes' : 'No'}</strong>
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <div>
            <p className="font-semibold text-[#24352C]">Reason for Adoption</p>
            <p className="mt-1 text-[#586A60]">{req.reasonForAdoption}</p>
          </div>
          <div>
            <p className="font-semibold text-[#24352C]">Experience &amp; Routine</p>
            <p className="mt-1 text-[#586A60]">{req.experienceNotes}</p>
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="provider-notes">Provider Notes (visible to adopter)</Label>
          <Textarea
            id="provider-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add meeting time, follow-up instructions, or decision notes..."
          />
        </div>

        <div className="flex flex-wrap gap-2.5 pt-2">
          {req.status === 'PENDING' && (
            <Button variant="soft" onClick={() => transition('UNDER_REVIEW')}>
              <Clock className="h-4 w-4" />
              Mark Under Review
            </Button>
          )}
          {(req.status === 'PENDING' || req.status === 'UNDER_REVIEW') && (
            <>
              <Button onClick={() => transition('APPROVED')}>
                <CheckCircle2 className="h-4 w-4" />
                Approve Application
              </Button>
              <Button variant="destructive" onClick={() => transition('REJECTED')}>
                <XCircle className="h-4 w-4" />
                Reject
              </Button>
            </>
          )}
          {req.status === 'APPROVED' && (
            <Button variant="secondary" onClick={() => transition('COMPLETED')}>
              <CheckCircle2 className="h-4 w-4" />
              Confirm Completed Adoption
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
