import { Badge } from '@/components/ui/badge';
import {
  ADOPTION_STATUS_LABELS,
  APPLICATION_STATUS_LABELS,
  REPORT_STATUS_LABELS,
} from '@/constants';
import type { ApplicationStatus, ReportStatus } from '@/types/adoption.types';
import type { AdoptionStatus } from '@/types/pet.types';

export function AdoptionStatusBadge({ status }: { status: AdoptionStatus }) {
  const variantMap: Record<AdoptionStatus, 'soft' | 'warning' | 'default' | 'neutral'> = {
    AVAILABLE: 'soft',
    PENDING: 'warning',
    ADOPTED: 'default',
    UNAVAILABLE: 'neutral',
  };
  return <Badge variant={variantMap[status]}>{ADOPTION_STATUS_LABELS[status]}</Badge>;
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const variantMap: Record<
    ApplicationStatus,
    'warning' | 'warm' | 'soft' | 'danger' | 'default' | 'neutral'
  > = {
    PENDING: 'warning',
    UNDER_REVIEW: 'warm',
    APPROVED: 'soft',
    REJECTED: 'danger',
    COMPLETED: 'default',
    WITHDRAWN: 'neutral',
  };
  return <Badge variant={variantMap[status]}>{APPLICATION_STATUS_LABELS[status]}</Badge>;
}

export function ReportStatusBadge({ status }: { status: ReportStatus }) {
  const variantMap: Record<ReportStatus, 'danger' | 'soft' | 'neutral'> = {
    OPEN: 'danger',
    RESOLVED: 'soft',
    DISMISSED: 'neutral',
  };
  return <Badge variant={variantMap[status]}>{REPORT_STATUS_LABELS[status]}</Badge>;
}
