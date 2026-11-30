import { Test } from '@nestjs/testing';
import {
  AgeRangePreference,
  CompatibilityFlag,
  EnergyLevel,
  ExperienceLevel,
  GroomingLevel,
  HomeType,
  PetSize,
  PetType,
} from '@prisma/client';
import { MlClientService } from '@/integrations/ml/ml-client.service';
import { PrismaService } from '@/prisma/prisma.service';
import { RecommendationsService } from './recommendations.service';
import { RuleBasedRecommendationStrategy } from './strategies/rule-based-recommendation.strategy';

describe('RecommendationsService', () => {
  let service: RecommendationsService;
  const mockPrisma = {
    pet: { findMany: jest.fn() },
  };
  const mockMlClient = {
    predict: jest.fn().mockResolvedValue(null),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [
        RecommendationsService,
        RuleBasedRecommendationStrategy,
        { provide: PrismaService, useValue: mockPrisma },
        { provide: MlClientService, useValue: mockMlClient },
      ],
    }).compile();
    service = module.get(RecommendationsService);
  });

  it('falls back to rule-based scoring and filters unsafe matches for children', async () => {
    mockPrisma.pet.findMany.mockResolvedValue([
      {
        id: 'safe-pet',
        petType: PetType.DOG,
        size: PetSize.MEDIUM,
        energyLevel: EnergyLevel.LOW,
        groomingLevel: GroomingLevel.LOW,
        apartmentFriendly: CompatibilityFlag.YES,
        goodWithChildren: CompatibilityFlag.YES,
        goodWithOtherPets: CompatibilityFlag.YES,
        experienceRequired: ExperienceLevel.BEGINNER,
      },
      {
        id: 'unsafe-pet',
        petType: PetType.DOG,
        size: PetSize.LARGE,
        energyLevel: EnergyLevel.HIGH,
        groomingLevel: GroomingLevel.LOW,
        apartmentFriendly: CompatibilityFlag.NO,
        goodWithChildren: CompatibilityFlag.NO,
        goodWithOtherPets: CompatibilityFlag.YES,
        experienceRequired: ExperienceLevel.EXPERIENCED,
      },
    ]);

    const res = await service.recommendPets({
      preferredPetType: 'ANY',
      preferredAgeRange: AgeRangePreference.ANY,
      preferredSize: 'ANY',
      homeType: HomeType.APARTMENT,
      preferredEnergyLevel: EnergyLevel.LOW,
      previousExperience: 'BEGINNER',
      hasChildren: true,
      hasOtherPets: false,
      dailyTimeAvailableHours: 2,
      preferredGroomingLevel: GroomingLevel.LOW,
    });

    expect(res.source).toBe('rule-based-fallback');
    expect(res.recommendations).toHaveLength(1);
    expect(res.recommendations[0].pet.id).toBe('safe-pet');
  });
});
