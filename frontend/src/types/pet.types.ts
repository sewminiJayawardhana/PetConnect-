export type PetType = 'DOG' | 'CAT';
export type PetGender = 'MALE' | 'FEMALE' | 'UNKNOWN';
export type PetSize = 'SMALL' | 'MEDIUM' | 'LARGE';
export type EnergyLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type GroomingLevel = 'LOW' | 'MEDIUM' | 'HIGH';
export type ExperienceLevel = 'BEGINNER' | 'INTERMEDIATE' | 'EXPERIENCED';
export type CompatibilityFlag = 'YES' | 'NO' | 'UNKNOWN';
export type HealthStatus = 'GOOD' | 'SPECIAL_NEEDS' | 'TREATMENT_ONGOING' | 'UNKNOWN';
export type AdoptionStatus = 'AVAILABLE' | 'PENDING' | 'ADOPTED' | 'UNAVAILABLE';

export interface Pet {
  petId: string;
  name: string;
  petType: PetType;
  breed: string;
  ageMonths: number;
  gender: PetGender;
  color: string;
  size: PetSize;
  weightKg: number;
  vaccinated: CompatibilityFlag;
  healthCondition: HealthStatus;
  timeInShelterDays: number;
  adoptionFee: number;
  previousOwner: boolean | null;
  energyLevel: EnergyLevel;
  temperament: string[];
  apartmentFriendly: CompatibilityFlag;
  goodWithChildren: CompatibilityFlag;
  goodWithOtherPets: CompatibilityFlag;
  experienceRequired: ExperienceLevel;
  dailyExerciseHours: number;
  groomingLevel: GroomingLevel;
  trainingRequired: CompatibilityFlag;
  description: string;
  location: string;
  images: string[];
  providerId: string;
  providerName?: string;
  providerPhone?: string;
  providerEmail?: string;
  adoptionStatus: AdoptionStatus;
  createdAt: string;
}

export interface PetFilterParams {
  search?: string;
  petType?: PetType | 'ALL';
  size?: PetSize | 'ALL';
  energyLevel?: EnergyLevel | 'ALL';
  ageGroup?: 'ALL' | 'YOUNG' | 'ADULT' | 'SENIOR';
  apartmentFriendlyOnly?: boolean;
  goodWithChildrenOnly?: boolean;
  goodWithOtherPetsOnly?: boolean;
  status?: AdoptionStatus | 'ALL';
  sortBy?: 'newest' | 'fee_asc' | 'fee_desc' | 'age_asc';
}
