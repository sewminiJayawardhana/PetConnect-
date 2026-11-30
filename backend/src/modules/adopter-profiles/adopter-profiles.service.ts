import { Injectable, NotFoundException } from '@nestjs/common';
import { ExperienceLevel, PetSize, PetType } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { UpsertAdopterProfileDto } from './dto/upsert-adopter-profile.dto';

@Injectable()
export class AdopterProfilesService {
  constructor(private readonly prisma: PrismaService) {}

  async getMyProfile(userId: string) {
    const profile = await this.prisma.adopterProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Adopter lifestyle profile not found');
    return profile;
  }

  async upsertMyProfile(userId: string, dto: UpsertAdopterProfileDto) {
    const data = {
      preferredPetType: dto.preferredPetType === 'ANY' ? null : (dto.preferredPetType as PetType),
      preferredAgeRange: dto.preferredAgeRange,
      preferredSize: dto.preferredSize === 'ANY' ? null : (dto.preferredSize as PetSize),
      homeType: dto.homeType,
      preferredEnergyLevel: dto.preferredEnergyLevel,
      experienceLevel:
        dto.previousExperience === 'EXPERIENCED'
          ? ExperienceLevel.EXPERIENCED
          : ExperienceLevel.BEGINNER,
      hasChildren: dto.hasChildren,
      hasOtherPets: dto.hasOtherPets,
      dailyAvailableHours: dto.dailyTimeAvailableHours,
      preferredGroomingLevel: dto.preferredGroomingLevel,
    };

    return this.prisma.adopterProfile.upsert({
      where: { userId },
      update: data,
      create: { userId, ...data },
    });
  }
}
