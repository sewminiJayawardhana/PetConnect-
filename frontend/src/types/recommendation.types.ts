import type { EnergyLevel, GroomingLevel, Pet, PetSize, PetType } from './pet.types';

export interface LifestyleQuestionnaireInput {
  preferredPetType: 'ANY' | PetType;
  preferredAgeRange: 'ANY' | 'PUPPY_KITTEN' | 'YOUNG' | 'ADULT' | 'SENIOR';
  preferredSize: 'ANY' | PetSize;
  homeType: 'APARTMENT' | 'HOUSE_WITH_GARDEN';
  preferredEnergyLevel: EnergyLevel;
  previousExperience: 'BEGINNER' | 'EXPERIENCED';
  hasChildren: boolean;
  hasOtherPets: boolean;
  dailyTimeAvailableHours: number;
  preferredGroomingLevel: GroomingLevel;
}

export interface PetRecommendation {
  pet: Pet;
  compatibilityScore: number;
  matchingReasons: string[];
}
