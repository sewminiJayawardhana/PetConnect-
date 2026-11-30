import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AccountStatus, PetAdoptionStatus, ReportStatus } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { ReportsService } from '@/modules/reports/reports.service';

@Injectable()
export class AdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reportsService: ReportsService
  ) {}

  async getDashboard() {
    const [totalUsers, totalPets, dogsCount, catsCount, totalApplications, openReports] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.pet.count(),
        this.prisma.pet.count({ where: { petType: 'DOG' } }),
        this.prisma.pet.count({ where: { petType: 'CAT' } }),
        this.prisma.adoptionApplication.count(),
        this.prisma.report.count({ where: { status: ReportStatus.OPEN } }),
      ]);

    return {
      totalUsers,
      totalPets,
      dogsCount,
      catsCount,
      totalApplications,
      openReports,
    };
  }

  async getUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
        accountStatus: true,
        location: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUserStatus(userId: string, accountStatus: AccountStatus) {
    if (!Object.values(AccountStatus).includes(accountStatus)) {
      throw new BadRequestException('Invalid account status');
    }
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');

    return this.prisma.user.update({
      where: { id: userId },
      data: { accountStatus },
      select: { id: true, fullName: true, email: true, role: true, accountStatus: true },
    });
  }

  async getPets() {
    return this.prisma.pet.findMany({
      include: {
        images: true,
        provider: { select: { id: true, organizationName: true, user: { select: { fullName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updatePetStatus(petId: string, adoptionStatus: PetAdoptionStatus) {
    if (!Object.values(PetAdoptionStatus).includes(adoptionStatus)) {
      throw new BadRequestException('Invalid pet status');
    }
    const pet = await this.prisma.pet.findUnique({ where: { id: petId } });
    if (!pet) throw new NotFoundException('Pet not found');

    return this.prisma.pet.update({
      where: { id: petId },
      data: { adoptionStatus },
    });
  }

  async getAdoptions() {
    return this.prisma.adoptionApplication.findMany({
      include: {
        pet: { select: { id: true, name: true, breed: true } },
        adopter: { select: { id: true, fullName: true, email: true } },
      },
      orderBy: { submittedAt: 'desc' },
    });
  }

  getReports() {
    return this.reportsService.findAll();
  }

  updateReportStatus(id: string, status: ReportStatus) {
    if (!Object.values(ReportStatus).includes(status)) {
      throw new BadRequestException('Invalid report status');
    }
    return this.reportsService.updateStatus(id, status);
  }
}
