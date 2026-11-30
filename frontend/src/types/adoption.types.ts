export type ApplicationStatus =
  | 'PENDING'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'COMPLETED'
  | 'WITHDRAWN';

export interface AdoptionApplication {
  id: string;
  petId: string;
  petName: string;
  petBreed: string;
  petImage: string;
  adopterId: string;
  adopterName: string;
  adopterEmail: string;
  adopterPhone: string;
  adopterLocation: string;
  providerId: string;
  status: ApplicationStatus;
  homeType: 'APARTMENT' | 'HOUSE_WITH_GARDEN';
  hasChildren: boolean;
  hasOtherPets: boolean;
  reasonForAdoption: string;
  experienceNotes: string;
  providerNotes?: string;
  submittedAt: string;
  updatedAt: string;
}

export type ReportStatus = 'OPEN' | 'RESOLVED' | 'DISMISSED';

export interface PetReport {
  id: string;
  petId: string;
  petName: string;
  reportedBy: string;
  reason: string;
  details: string;
  status: ReportStatus;
  createdAt: string;
}
