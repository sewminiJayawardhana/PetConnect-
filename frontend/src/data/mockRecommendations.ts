import type { Pet } from '@/types/pet.types';
import type { LifestyleQuestionnaireInput, PetRecommendation } from '@/types/recommendation.types';

export function computeMockRecommendations(
  pets: Pet[],
  input: LifestyleQuestionnaireInput
): PetRecommendation[] {
  const availablePets = pets.filter((p) => p.adoptionStatus === 'AVAILABLE');

  return availablePets
    .map((pet) => {
      let score = 55;
      const reasons: string[] = [];

      if (input.preferredPetType === 'ANY' || pet.petType === input.preferredPetType) {
        score += 12;
        reasons.push(`Matches your ${pet.petType.toLowerCase()} preference`);
      } else {
        score -= 20;
      }

      if (input.homeType === 'APARTMENT') {
        if (pet.apartmentFriendly === 'YES') {
          score += 10;
          reasons.push('Apartment friendly');
        } else if (pet.apartmentFriendly === 'NO') {
          score -= 18;
        }
      } else {
        score += 6;
      }

      if (pet.energyLevel === input.preferredEnergyLevel) {
        score += 10;
        reasons.push(`${pet.energyLevel.toLowerCase()} energy level fits your routine`);
      } else {
        score += 2;
      }

      if (input.hasChildren) {
        if (pet.goodWithChildren === 'YES') {
          score += 8;
          reasons.push('Good with children');
        } else if (pet.goodWithChildren === 'NO') {
          score -= 22;
        }
      }

      if (input.hasOtherPets) {
        if (pet.goodWithOtherPets === 'YES') {
          score += 6;
          reasons.push('Gets along with other pets');
        } else if (pet.goodWithOtherPets === 'NO') {
          score -= 18;
        }
      }

      if (input.previousExperience === 'BEGINNER' && pet.experienceRequired === 'BEGINNER') {
        score += 7;
        reasons.push('Suitable for first-time owners');
      }

      if (input.preferredSize === 'ANY' || pet.size === input.preferredSize) {
        score += 4;
      }

      if (pet.groomingLevel === input.preferredGroomingLevel) {
        score += 4;
      }

      const clampedScore = Math.max(35, Math.min(98, score));
      if (reasons.length === 0) {
        reasons.push('Balanced temperament and care profile');
      }

      return {
        pet,
        compatibilityScore: clampedScore,
        matchingReasons: reasons.slice(0, 3),
      };
    })
    .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
}
