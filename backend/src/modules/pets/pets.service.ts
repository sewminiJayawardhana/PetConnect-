import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  ApplicationStatus,
  CompatibilityFlag,
  PetAdoptionStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { CreatePetDto } from './dto/create-pet.dto';
import { PetQueryDto } from './dto/pet-query.dto';
import { UpdatePetDto } from './dto/update-pet.dto';

@Injectable()
export class PetsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PetQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? 12;
    const skip = (page - 1) * limit;

    const where: Prisma.PetWhereInput = {
      adoptionStatus: query.status ?? PetAdoptionStatus.AVAILABLE,
      ...(query.petType ? { petType: query.petType } : {}),
      ...(query.size ? { size: query.size } : {}),
      ...(query.energyLevel ? { energyLevel: query.energyLevel } : {}),
      ...(query.apartmentFriendlyOnly ? { apartmentFriendly: CompatibilityFlag.YES } : {}),
      ...(query.goodWithChildrenOnly ? { goodWithChildren: CompatibilityFlag.YES } : {}),
      ...(query.goodWithOtherPetsOnly ? { goodWithOtherPets: CompatibilityFlag.YES } : {}),
      ...(query.ageGroup === 'YOUNG'
        ? { ageMonths: { lt: 12 } }
        : query.ageGroup === 'ADULT'
          ? { ageMonths: { gte: 12, lt: 72 } }
          : query.ageGroup === 'SENIOR'
            ? { ageMonths: { gte: 72 } }
            : {}),
      ...(query.search?.trim()
        ? {
            OR: [
              { name: { contains: query.search.trim(), mode: 'insensitive' } },
              { breed: { contains: query.search.trim(), mode: 'insensitive' } },
              { location: { contains: query.search.trim(), mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const orderBy: Prisma.PetOrderByWithRelationInput =
      query.sortBy === 'age_asc'
        ? { ageMonths: 'asc' }
        : query.sortBy === 'fee_asc'
          ? { adoptionFee: 'asc' }
          : query.sortBy === 'fee_desc'
            ? { adoptionFee: 'desc' }
            : { createdAt: 'desc' };

    const [data, total] = await Promise.all([
      this.prisma.pet.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          images: { orderBy: { isPrimary: 'desc' } },
          provider: {
            select: {
              id: true,
              organizationName: true,
              contactNumber: true,
              user: { select: { fullName: true, email: true } },
            },
          },
        },
      }),
      this.prisma.pet.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(id: string) {
    const pet = await this.prisma.pet.findUnique({
      where: { id },
      include: {
        images: { orderBy: { isPrimary: 'desc' } },
        provider: {
          select: {
            id: true,
            organizationName: true,
            contactNumber: true,
            district: true,
            user: { select: { fullName: true, email: true } },
          },
        },
      },
    });
    if (!pet) throw new NotFoundException('Pet not found');
    return pet;
  }

  async create(userId: string, dto: CreatePetDto) {
    const provider = await this.prisma.providerProfile.findUnique({ where: { userId } });
    if (!provider) {
      throw new ForbiddenException('Only registered providers can create pet listings');
    }

    const { imageUrls, ...petData } = dto;
    return this.prisma.pet.create({
      data: {
        ...petData,
        providerId: provider.id,
        ...(imageUrls && imageUrls.length > 0
          ? {
              images: {
                create: imageUrls.map((url, idx) => ({
                  imageUrl: url,
                  isPrimary: idx === 0,
                })),
              },
            }
          : {}),
      },
      include: { images: true },
    });
  }

  async update(petId: string, userId: string, dto: UpdatePetDto) {
    const pet = await this.prisma.pet.findUnique({
      where: { id: petId },
      include: { provider: true },
    });
    if (!pet) throw new NotFoundException('Pet not found');
    if (pet.provider.userId !== userId) {
      throw new ForbiddenException('You can only edit your own pet listings');
    }

    const { imageUrls: _unused, ...updateData } = dto;
    return this.prisma.pet.update({
      where: { id: petId },
      data: updateData,
      include: { images: true },
    });
  }

  async updateStatus(petId: string, userId: string, status: PetAdoptionStatus) {
    const pet = await this.prisma.pet.findUnique({
      where: { id: petId },
      include: { provider: true },
    });
    if (!pet) throw new NotFoundException('Pet not found');
    if (pet.provider.userId !== userId) {
      throw new ForbiddenException('You can only update your own pet listings');
    }
    if (!Object.values(PetAdoptionStatus).includes(status)) {
      throw new BadRequestException('Invalid adoption status');
    }

    return this.prisma.pet.update({
      where: { id: petId },
      data: { adoptionStatus: status },
      include: { images: true },
    });
  }

  async remove(petId: string, userId: string) {
    const pet = await this.prisma.pet.findUnique({
      where: { id: petId },
      include: { provider: true },
    });
    if (!pet) throw new NotFoundException('Pet not found');
    if (pet.provider.userId !== userId) {
      throw new ForbiddenException('You can only delete your own pet listings');
    }

    const activeApps = await this.prisma.adoptionApplication.count({
      where: {
        petId,
        status: { in: [ApplicationStatus.PENDING, ApplicationStatus.UNDER_REVIEW, ApplicationStatus.APPROVED] },
      },
    });
    if (activeApps > 0) {
      throw new ConflictException('Cannot delete a pet with active adoption applications; archive it instead');
    }

    await this.prisma.pet.delete({ where: { id: petId } });
    return { deleted: true, id: petId };
  }
}
