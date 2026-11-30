import { Injectable } from '@nestjs/common';
import { CompatibilityFlag, ExperienceLevel, HomeType, Pet } from '@prisma/client';
import type { UpsertAdopterProfileDto } from '@/modules/adopter-profiles/dto/upsert-adopter-profile.dto';

export interface RankedRecommendation {
  pet: Pet;
  compatibilityScore: number;
  matchingReasons: string[];
}

@Injectable()
export class RuleBasedRecommendationStrategy {
  rank(preferences: UpsertAdopterProfileDto, pets: Pet[]): RankedRecommendation[] {
    return pets
      .map((pet) => {
        let score = 55;
        const reasons: string[] = [];

        if (preferences.preferredPetType === 'ANY' || pet.petType === preferences.preferredPetType) {
          score += 12;
          reasons.push(`Matches your ${pet.petType.toLowerCase()} preference`);
        }

        if (preferences.homeType === HomeType.APARTMENT) {
          if (pet.apartmentFriendly === CompatibilityFlag.YES) {
            score += 10;
            reasons.push('Apartment friendly');
          }
        } else {
          score += 6;
        }

        if (pet.energyLevel === preferences.preferredEnergyLevel) {
          score += 10;
          reasons.push(`${pet.energyLevel.toLowerCase()} energy level fits your routine`);
        }

        if (preferences.hasChildren && pet.goodWithChildren === CompatibilityFlag.YES) {
          score += 8;
          reasons.push('Good with children');
        }

        if (preferences.hasOtherPets && pet.goodWithOtherPets === CompatibilityFlag.YES) {
          score += 6;
          reasons.push('Gets along with other pets');
        }

        if (
          preferences.previousExperience === 'BEGINNER' &&
          pet.experienceRequired === ExperienceLevel.BEGINNER
        ) {
          score += 7;
          reasons.push('Suitable for first-time owners');
        }

        if (preferences.preferredSize === 'ANY' || pet.size === preferences.preferredSize) {
          score += 4;
        }

        if (pet.groomingLevel === preferences.preferredGroomingLevel) {
          score += 4;
        }

        const clamped = Math.max(35, Math.min(98, score));
        if (reasons.length === 0) {
          reasons.push('Balanced temperament and care profile');
        }

        return {
          pet,
          compatibilityScore: clamped,
          matchingReasons: reasons.slice(0, 3),
        };
      })
      .sort((a, b) => b.compatibilityScore - a.compatibilityScore);
  }
}
