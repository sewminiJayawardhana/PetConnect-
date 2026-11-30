import type { CompatibilityFlag } from '@/types/pet.types';

export function formatPetAge(ageMonths: number): string {
  if (ageMonths < 1) return 'Under 1 month';
  if (ageMonths < 12) {
    return `${ageMonths} ${ageMonths === 1 ? 'month' : 'months'}`;
  }
  const years = Math.floor(ageMonths / 12);
  const remainingMonths = ageMonths % 12;
  if (remainingMonths === 0) {
    return `${years} ${years === 1 ? 'year' : 'years'}`;
  }
  return `${years} yr${years > 1 ? 's' : ''} ${remainingMonths} mo`;
}

export function formatAdoptionFee(fee: number): string {
  if (fee <= 0) return 'Free';
  return `Rs. ${fee.toLocaleString('en-LK')}`;
}

export function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatCompatibilityText(flag: CompatibilityFlag, label: string): string {
  if (flag === 'YES') return label;
  if (flag === 'NO') return `Not ${label.toLowerCase()}`;
  return `${label}: Unknown`;
}
