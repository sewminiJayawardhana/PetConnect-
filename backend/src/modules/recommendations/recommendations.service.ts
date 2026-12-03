import { Injectable } from '@nestjs/common';
import { CompatibilityFlag, HomeType, Pet, PetAdoptionStatus } from '@prisma/client';
import { MlClientService } from '@/integrations/ml/ml-client.service';
import { UpsertAdopterProfileDto } from '@/modules/adopter-profiles/dto/upsert-adopter-profile.dto';
import { PrismaService } from '@/prisma/prisma.service';
import { RuleBasedRecommendationStrategy } from './strategies/rule-based-recommendation.strategy';

const ADVISORY_NOTICE =
  'Compatibility scores are recommendation estimates, not guarantees of adoption.';

@Injectable()
export class RecommendationsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mlClient: MlClientService,
    private readonly ruleBased: RuleBasedRecommendationStrategy
  ) {}

  async recommendPets(preferences: UpsertAdopterProfileDto, topK = 5) {
    const availablePets = await this.prisma.pet.findMany({
      where: {
        adoptionStatus: PetAdoptionStatus.AVAILABLE,
        ...(preferences.preferredPetType !== 'ANY' ? { petType: preferences.preferredPetType } : {}),
      },
      include: { images: { orderBy: { isPrimary: 'desc' } } },
    });

    const eligible = this.applySafetyFilters(preferences, availablePets);
    if (eligible.length === 0) {
      return {
        source: this.mlClient.isEnabled() ? 'ml-service' : 'rule-based-fallback',
        method: this.mlClient.isEnabled() ? 'nearest_neighbors' : 'rule-based-fallback',
        advisoryNotice: ADVISORY_NOTICE,
        recommendations: [],
      };
    }

    const eligibleIds = new Set(eligible.map((p) => p.id));
    const mlResponse = await this.mlClient.predict(preferences, eligible, topK);

    if (mlResponse) {
      const validIds = mlResponse.recommendations
        .map((r) => r.petId)
        .filter((id) => eligibleIds.has(id));

      if (validIds.length > 0) {
        // Re-check availability in PostgreSQL before returning final recommendations
        const freshPets = await this.prisma.pet.findMany({
          where: {
            id: { in: validIds },
            adoptionStatus: PetAdoptionStatus.AVAILABLE,
          },
          include: { images: { orderBy: { isPrimary: 'desc' } } },
        });
        const freshMap = new Map(freshPets.map((p) => [p.id, p]));

        const recommendations = mlResponse.recommendations
          .filter((r) => freshMap.has(r.petId))
          .map((r) => ({
            pet: freshMap.get(r.petId)!,
            compatibilityScore: r.compatibilityScore,
            matchingReasons: r.matchingReasons,
          }));

        if (recommendations.length > 0) {
          return {
            source: 'ml-service',
            method: mlResponse.method,
            algorithmVersion: mlResponse.algorithmVersion,
            advisoryNotice: ADVISORY_NOTICE,
            recommendations,
          };
        }
      }
    }

    return {
      source: 'rule-based-fallback',
      method: 'rule-based-fallback',
      advisoryNotice: ADVISORY_NOTICE,
      recommendations: this.ruleBased.rank(preferences, eligible).slice(0, topK),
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
