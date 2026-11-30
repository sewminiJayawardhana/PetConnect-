import type { ApplicationStatus, ReportStatus } from '@/types/adoption.types';
import type { AdoptionStatus, CompatibilityFlag, EnergyLevel, GroomingLevel, HealthStatus, PetSize, PetType } from '@/types/pet.types';

export const APP_ROUTES = {
  HOME: '/',
  PETS: '/pets',
  PET_DETAILS: '/pets/:id',
  HOW_IT_WORKS: '/how-it-works',
  ABOUT: '/about',
  LOGIN: '/login',
  REGISTER: '/register',
  FIND_MY_PET: '/find-my-pet',
  RECOMMENDATIONS: '/recommendations',
  APPLY_PET: '/pets/:id/apply',
  FAVORITES: '/favorites',
  MY_APPLICATIONS: '/my-applications',
  PROFILE: '/profile',
  PROVIDER_DASHBOARD: '/provider/dashboard',
  PROVIDER_PETS: '/provider/pets',
  PROVIDER_NEW_PET: '/provider/pets/new',
  PROVIDER_EDIT_PET: '/provider/pets/:id/edit',
  PROVIDER_REQUESTS: '/provider/requests',
  PROVIDER_REQUEST_DETAIL: '/provider/requests/:id',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_PETS: '/admin/pets',
  ADMIN_ADOPTIONS: '/admin/adoptions',
  ADMIN_REPORTS: '/admin/reports',
  UNAUTHORIZED: '/unauthorized',
} as const;

export const PET_TYPE_LABELS: Record<PetType, string> = {
  DOG: 'Dog',
  CAT: 'Cat',
};

export const PET_SIZE_LABELS: Record<PetSize, string> = {
  SMALL: 'Small',
  MEDIUM: 'Medium',
  LARGE: 'Large',
};

export const ENERGY_LEVEL_LABELS: Record<EnergyLevel, string> = {
  LOW: 'Low (Calm)',
  MEDIUM: 'Medium (Moderate)',
  HIGH: 'High (Active)',
};

export const GROOMING_LEVEL_LABELS: Record<GroomingLevel, string> = {
  LOW: 'Low (Minimal)',
  MEDIUM: 'Medium (Regular)',
  HIGH: 'High (Frequent)',
};

export const HEALTH_STATUS_LABELS: Record<HealthStatus, string> = {
  GOOD: 'In Good Health',
  SPECIAL_NEEDS: 'Special Needs',
  TREATMENT_ONGOING: 'Treatment Ongoing',
  UNKNOWN: 'Not Specified',
};

export const COMPATIBILITY_LABELS: Record<CompatibilityFlag, string> = {
  YES: 'Yes',
  NO: 'No',
  UNKNOWN: 'Unknown',
};

export const ADOPTION_STATUS_LABELS: Record<AdoptionStatus, string> = {
  AVAILABLE: 'Available',
  PENDING: 'Pending',
  ADOPTED: 'Adopted',
  UNAVAILABLE: 'Unavailable',
};

export const APPLICATION_STATUS_LABELS: Record<ApplicationStatus, string> = {
  PENDING: 'Pending',
  UNDER_REVIEW: 'Under Review',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  COMPLETED: 'Completed',
  WITHDRAWN: 'Withdrawn',
};

export const REPORT_STATUS_LABELS: Record<ReportStatus, string> = {
  OPEN: 'Open',
  RESOLVED: 'Resolved',
  DISMISSED: 'Dismissed',
};
