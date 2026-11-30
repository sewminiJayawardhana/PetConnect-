import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ApplicationStatus, PetAdoptionStatus, Prisma } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateAdoptionDto } from './dto/create-adoption.dto';
import { UpdateAdoptionStatusDto } from './dto/update-adoption-status.dto';

const ALLOWED_PROVIDER_TRANSITIONS: Record<ApplicationStatus, ApplicationStatus[]> = {
  PENDING: [ApplicationStatus.UNDER_REVIEW, ApplicationStatus.APPROVED, ApplicationStatus.REJECTED],
  UNDER_REVIEW: [ApplicationStatus.APPROVED, ApplicationStatus.REJECTED],
  APPROVED: [],
  REJECTED: [],
  CANCELLED: [],
  COMPLETED: [],
};

@Injectable()
export class AdoptionsService {
  constructor(private readonly prisma: PrismaService) {}

  async submit(adopterId: string, dto: CreateAdoptionDto) {
    const pet = await this.prisma.pet.findUnique({
      where: { id: dto.petId },
      include: { provider: true },
    });
    if (!pet) throw new NotFoundException('Pet not found');

    if (pet.adoptionStatus !== PetAdoptionStatus.AVAILABLE) {
      throw new ConflictException('This pet is currently not available for adoption');
    }

    if (pet.provider.userId === adopterId) {
      throw new ForbiddenException('Providers cannot apply to adopt their own pets');
    }

    const duplicate = await this.prisma.adoptionApplication.findFirst({
      where: {
        petId: dto.petId,
        adopterId,
        status: {
          in: [
            ApplicationStatus.PENDING,
            ApplicationStatus.UNDER_REVIEW,
            ApplicationStatus.APPROVED,
          ],
        },
      },
    });
    if (duplicate) {
      throw new ConflictException('You already have an active application for this pet');
    }

    return this.prisma.$transaction(async (tx) => {
      const application = await tx.adoptionApplication.create({
        data: {
          petId: dto.petId,
          adopterId,
          contactNumber: dto.contactNumber,
          location: dto.location,
          livingEnvironment: dto.livingEnvironment,
          hasChildren: dto.hasChildren,
          hasOtherPets: dto.hasOtherPets,
          reasonForAdoption: dto.reasonForAdoption,
          petCareExperience: dto.petCareExperience,
          status: ApplicationStatus.PENDING,
        },
        include: { pet: { include: { images: true } } },
      });

      await tx.adoptionStatusHistory.create({
        data: {
          applicationId: application.id,
          previousStatus: null,
          newStatus: ApplicationStatus.PENDING,
          changedBy: adopterId,
          notes: 'Application submitted by adopter',
        },
      });

      return application;
    });
  }

  async getMyApplications(adopterId: string) {
    return this.prisma.adoptionApplication.findMany({
      where: { adopterId },
      include: {
        pet: { include: { images: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  async getById(id: string, userId: string, role: string) {
    const app = await this.prisma.adoptionApplication.findUnique({
      where: { id },
      include: {
        pet: { include: { images: true, provider: true } },
        adopter: { select: { id: true, fullName: true, email: true, phone: true, location: true } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!app) throw new NotFoundException('Adoption application not found');

    const isAdopterOwner = app.adopterId === userId;
    const isProviderOwner = app.pet.provider.userId === userId;
    if (role !== 'ADMIN' && !isAdopterOwner && !isProviderOwner) {
      throw new ForbiddenException('You do not have access to this application');
    }
    return app;
  }

  async updateStatusByProvider(id: string, providerUserId: string, dto: UpdateAdoptionStatusDto) {
    const app = await this.prisma.adoptionApplication.findUnique({
      where: { id },
      include: { pet: { include: { provider: true } } },
    });
    if (!app) throw new NotFoundException('Adoption application not found');
    if (app.pet.provider.userId !== providerUserId) {
      throw new ForbiddenException('Only the responsible provider can review this application');
    }

    const allowed = ALLOWED_PROVIDER_TRANSITIONS[app.status];
    if (!allowed.includes(dto.status)) {
      throw new BadRequestException(
        `Invalid status transition from ${app.status} to ${dto.status}`
      );
    }

    return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      if (dto.status === ApplicationStatus.APPROVED) {
        if (app.pet.adoptionStatus !== PetAdoptionStatus.AVAILABLE) {
          throw new ConflictException('Pet is no longer available for approval');
        }
        const existingApproved = await tx.adoptionApplication.findFirst({
          where: { petId: app.petId, status: ApplicationStatus.APPROVED },
        });
        if (existingApproved) {
          throw new ConflictException('Another application is already approved for this pet');
        }

        await tx.pet.update({
          where: { id: app.petId },
          data: { adoptionStatus: PetAdoptionStatus.RESERVED },
        });
      }

      const updated = await tx.adoptionApplication.update({
        where: { id },
        data: {
          status: dto.status,
          providerNotes: dto.providerNotes ?? app.providerNotes,
          reviewedAt: new Date(),
        },
        include: { pet: { include: { images: true } } },
      });

      await tx.adoptionStatusHistory.create({
        data: {
          applicationId: id,
          previousStatus: app.status,
          newStatus: dto.status,
          changedBy: providerUserId,
          notes: dto.providerNotes,
        },
      });

      return updated;
    });
  }

  async cancelByAdopter(id: string, adopterId: string) {
    const app = await this.prisma.adoptionApplication.findUnique({
      where: { id },
      include: { pet: true },
    });
    if (!app) throw new NotFoundException('Adoption application not found');
    if (app.adopterId !== adopterId) {
      throw new ForbiddenException('You can only cancel your own applications');
    }

    if (
      app.status !== ApplicationStatus.PENDING &&
      app.status !== ApplicationStatus.UNDER_REVIEW &&
      app.status !== ApplicationStatus.APPROVED
    ) {
      throw new BadRequestException(`Cannot cancel an application in ${app.status} status`);
    }

    return this.prisma.$transaction(async (tx) => {
      if (
        app.status === ApplicationStatus.APPROVED &&
        app.pet.adoptionStatus === PetAdoptionStatus.RESERVED
      ) {
        await tx.pet.update({
          where: { id: app.petId },
          data: { adoptionStatus: PetAdoptionStatus.AVAILABLE },
        });
      }

      const updated = await tx.adoptionApplication.update({
        where: { id },
        data: { status: ApplicationStatus.CANCELLED },
      });

      await tx.adoptionStatusHistory.create({
        data: {
          applicationId: id,
          previousStatus: app.status,
          newStatus: ApplicationStatus.CANCELLED,
          changedBy: adopterId,
          notes: 'Cancelled by adopter',
        },
      });

      return updated;
    });
  }

  async completeByProvider(id: string, providerUserId: string, providerNotes?: string) {
    const app = await this.prisma.adoptionApplication.findUnique({
      where: { id },
      include: { pet: { include: { provider: true } } },
    });
    if (!app) throw new NotFoundException('Adoption application not found');
    if (app.pet.provider.userId !== providerUserId) {
      throw new ForbiddenException('Only the responsible provider can complete this adoption');
    }
    if (app.status !== ApplicationStatus.APPROVED) {
      throw new BadRequestException('Only APPROVED applications can be marked as COMPLETED');
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.adoptionApplication.update({
        where: { id },
        data: {
          status: ApplicationStatus.COMPLETED,
          completedAt: new Date(),
          providerNotes: providerNotes ?? app.providerNotes,
        },
      });

      await tx.pet.update({
        where: { id: app.petId },
        data: { adoptionStatus: PetAdoptionStatus.ADOPTED },
      });

      await tx.adoptionStatusHistory.create({
        data: {
          applicationId: id,
          previousStatus: ApplicationStatus.APPROVED,
          newStatus: ApplicationStatus.COMPLETED,
          changedBy: providerUserId,
          notes: providerNotes ?? 'Adoption handover confirmed',
        },
      });

      // Resolve other pending/under-review applications for the adopted pet
      const competing = await tx.adoptionApplication.findMany({
        where: {
          petId: app.petId,
          id: { not: id },
          status: { in: [ApplicationStatus.PENDING, ApplicationStatus.UNDER_REVIEW] },
        },
      });

      for (const other of competing) {
        await tx.adoptionApplication.update({
          where: { id: other.id },
          data: {
            status: ApplicationStatus.REJECTED,
            providerNotes: 'Pet has been adopted by another applicant.',
            reviewedAt: new Date(),
          },
        });
        await tx.adoptionStatusHistory.create({
          data: {
            applicationId: other.id,
            previousStatus: other.status,
            newStatus: ApplicationStatus.REJECTED,
            changedBy: providerUserId,
            notes: 'Auto-closed because pet was adopted',
          },
        });
      }

      return updated;
    });
  }
}
