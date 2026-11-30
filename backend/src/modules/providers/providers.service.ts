import { Injectable, NotFoundException } from '@nestjs/common';
import { ApplicationStatus, PetAdoptionStatus } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { UpdateProviderDto } from './dto/update-provider.dto';

@Injectable()
export class ProvidersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProviderProfile(userId: string) {
    const profile = await this.prisma.providerProfile.findUnique({
      where: { userId },
      include: { user: { select: { fullName: true, email: true, phone: true, location: true } } },
    });
    if (!profile) throw new NotFoundException('Provider profile not found');
    return profile;
  }

  async updateProviderProfile(userId: string, dto: UpdateProviderDto) {
    const profile = await this.getProviderProfile(userId);
    return this.prisma.providerProfile.update({
      where: { id: profile.id },
      data: dto,
    });
  }

  async getDashboard(userId: string) {
    const profile = await this.getProviderProfile(userId);
    const [totalPets, availablePets, adoptedPets, activeRequests, completedAdoptions] =
      await Promise.all([
        this.prisma.pet.count({ where: { providerId: profile.id } }),
        this.prisma.pet.count({
          where: { providerId: profile.id, adoptionStatus: PetAdoptionStatus.AVAILABLE },
        }),
        this.prisma.pet.count({
          where: { providerId: profile.id, adoptionStatus: PetAdoptionStatus.ADOPTED },
        }),
        this.prisma.adoptionApplication.count({
          where: {
            pet: { providerId: profile.id },
            status: { in: [ApplicationStatus.PENDING, ApplicationStatus.UNDER_REVIEW] },
          },
        }),
        this.prisma.adoptionApplication.count({
          where: { pet: { providerId: profile.id }, status: ApplicationStatus.COMPLETED },
        }),
      ]);

    return {
      totalPets,
      availablePets,
      adoptedPets,
      activeRequests,
      completedAdoptions,
    };
  }

  async getOwnedPets(userId: string) {
    const profile = await this.getProviderProfile(userId);
    return this.prisma.pet.findMany({
      where: { providerId: profile.id },
      include: { images: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getAdoptionRequests(userId: string, status?: ApplicationStatus) {
    const profile = await this.getProviderProfile(userId);
    return this.prisma.adoptionApplication.findMany({
      where: {
        pet: { providerId: profile.id },
        ...(status ? { status } : {}),
      },
      include: {
        pet: { include: { images: true } },
        adopter: { select: { id: true, fullName: true, email: true, phone: true, location: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }
}
