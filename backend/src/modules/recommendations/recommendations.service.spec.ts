import { Test } from '@nestjs/testing';
import {
  AgeRangePreference,
  CompatibilityFlag,
  EnergyLevel,
  ExperienceLevel,
  GroomingLevel,
  HomeType,
  PetAdoptionStatus,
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
    isEnabled: jest.fn().mockReturnValue(false),
    predict: jest.fn().mockResolvedValue(null),
  };

  const basePrefs = {
    preferredPetType: 'ANY' as const,
    preferredAgeRange: AgeRangePreference.ANY,
    preferredSize: 'ANY' as const,
    homeType: HomeType.APARTMENT,
    preferredEnergyLevel: EnergyLevel.LOW,
    previousExperience: 'BEGINNER' as const,
    hasChildren: true,
    hasOtherPets: false,
    dailyTimeAvailableHours: 2,
    preferredGroomingLevel: GroomingLevel.LOW,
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
        adoptionStatus: PetAdoptionStatus.AVAILABLE,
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
        adoptionStatus: PetAdoptionStatus.AVAILABLE,
      },
    ]);

    const res = await service.recommendPets(basePrefs);

    expect(res.source).toBe('rule-based-fallback');
    expect(res.recommendations).toHaveLength(1);
    expect(res.recommendations[0].pet.id).toBe('safe-pet');
  });

  it('uses ML service results and filters out non-eligible or newly unavailable IDs', async () => {
    const safePet = {
      id: 'safe-pet',
      petType: PetType.CAT,
      size: PetSize.SMALL,
      energyLevel: EnergyLevel.LOW,
      groomingLevel: GroomingLevel.LOW,
      apartmentFriendly: CompatibilityFlag.YES,
      goodWithChildren: CompatibilityFlag.YES,
      goodWithOtherPets: CompatibilityFlag.UNKNOWN,
      experienceRequired: ExperienceLevel.BEGINNER,
      adoptionStatus: PetAdoptionStatus.AVAILABLE,
    };

    mockPrisma.pet.findMany
      .mockResolvedValueOnce([safePet])
      .mockResolvedValueOnce([safePet]);
    mockMlClient.isEnabled.mockReturnValue(true);
    mockMlClient.predict.mockResolvedValue({
      method: 'nearest_neighbors',
      algorithmVersion: '1.0.0',
      recommendations: [
        { petId: 'safe-pet', compatibilityScore: 93, matchingReasons: ['Apartment friendly'] },
        { petId: 'tampered-id', compatibilityScore: 99, matchingReasons: ['Invalid'] },
      ],
    });

    const res = await service.recommendPets(basePrefs);
    expect(res.source).toBe('ml-service');
    expect(res.method).toBe('nearest_neighbors');
    expect(res.recommendations).toHaveLength(1);
    expect(res.recommendations[0].pet.id).toBe('safe-pet');
  });
});
