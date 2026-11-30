import { ConflictException, ForbiddenException } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { HomeType, PetAdoptionStatus } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { AdoptionsService } from './adoptions.service';

describe('AdoptionsService', () => {
  let service: AdoptionsService;
  const mockPrisma = {
    pet: { findUnique: jest.fn() },
    adoptionApplication: { findFirst: jest.fn() },
    $transaction: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module = await Test.createTestingModule({
      providers: [AdoptionsService, { provide: PrismaService, useValue: mockPrisma }],
    }).compile();
    service = module.get(AdoptionsService);
  });

  it('prevents applying for unavailable pets', async () => {
    mockPrisma.pet.findUnique.mockResolvedValue({
      id: 'pet-1',
      adoptionStatus: PetAdoptionStatus.ADOPTED,
      provider: { userId: 'provider-1' },
    });

    await expect(
      service.submit('adopter-1', {
        petId: 'pet-1',
        contactNumber: '0771234567',
        location: 'Colombo',
        livingEnvironment: HomeType.APARTMENT,
        hasChildren: false,
        hasOtherPets: false,
        reasonForAdoption: 'I want a friendly pet companion at home.',
        petCareExperience: 'Had pets for 5 years.',
      })
    ).rejects.toThrow(ConflictException);
  });

  it('prevents providers from applying to their own pets', async () => {
    mockPrisma.pet.findUnique.mockResolvedValue({
      id: 'pet-1',
      adoptionStatus: PetAdoptionStatus.AVAILABLE,
      provider: { userId: 'provider-1' },
    });

    await expect(
      service.submit('provider-1', {
        petId: 'pet-1',
        contactNumber: '0771234567',
        location: 'Colombo',
        livingEnvironment: HomeType.APARTMENT,
        hasChildren: false,
        hasOtherPets: false,
        reasonForAdoption: 'I want a friendly pet companion at home.',
        petCareExperience: 'Had pets for 5 years.',
      })
    ).rejects.toThrow(ForbiddenException);
  });
});
