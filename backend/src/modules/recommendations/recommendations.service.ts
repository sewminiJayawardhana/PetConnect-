import { Injectable } from '@nestjs/common';
import { CompatibilityFlag, HomeType, Pet, PetAdoptionStatus } from '@prisma/client';
import { MlClientService } from '@/integrations/ml/ml-client.service';
import { UpsertAdopterProfileDto } from '@/modules/adopter-profiles/dto/upsert-adopter-profile.dto';
import { PrismaService } from '@/prisma/prisma.service';
import { RuleBasedRecommendationStrategy } from './strategies/rule-based-recommendation.strategy';

@Injectable()
export class RecommendationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mlClient: MlClientService,
    private readonly ruleBased: RuleBasedRecommendationStrategy
  ) {}

  async recommendPets(preferences: UpsertAdopterProfileDto) {
    const availablePets = await this.prisma.pet.findMany({
      where: {
        adoptionStatus: PetAdoptionStatus.AVAILABLE,
        ...(preferences.preferredPetType !== 'ANY' ? { petType: preferences.preferredPetType } : {}),
      },
      include: { images: { orderBy: { isPrimary: 'desc' } } },
    });

    const eligible = this.applySafetyFilters(preferences, availablePets);

    const mlResults = await this.mlClient.predict(preferences, eligible);
    if (mlResults) {
      const petMap = new Map(eligible.map((p) => [p.id, p]));
      const recommendations = mlResults
        .filter((r) => petMap.has(r.petId))
        .map((r) => ({
          pet: petMap.get(r.petId)!,
          compatibilityScore: r.compatibilityScore,
          matchingReasons: r.matchingReasons,
        }));

      if (recommendations.length > 0) {
        return {
          source: 'ml-service',
          advisoryNotice:
            'Compatibility scores are recommendation estimates, not guarantees of adoption.',
          recommendations,
        };
      }
    }

    return {
      source: 'rule-based-fallback',
      advisoryNotice:
        'Compatibility scores are recommendation estimates, not guarantees of adoption.',
      recommendations: this.ruleBased.rank(preferences, eligible),
    };
  }

  private applySafetyFilters(preferences: UpsertAdopterProfileDto, pets: Pet[]): Pet[] {
    return pets.filter((pet) => {
      if (preferences.hasChildren && pet.goodWithChildren === CompatibilityFlag.NO) {
        return false;
      }
      if (preferences.hasOtherPets && pet.goodWithOtherPets === CompatibilityFlag.NO) {
        return false;
      }
      if (
        preferences.homeType === HomeType.APARTMENT &&
        pet.apartmentFriendly === CompatibilityFlag.NO
      ) {
        return false;
      }
      return true;
    });
  }
}
