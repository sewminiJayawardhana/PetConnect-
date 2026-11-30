import { Injectable, NotFoundException } from '@nestjs/common';
import { ReportStatus } from '@prisma/client';
import { PrismaService } from '@/prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(reporterId: string, dto: CreateReportDto) {
    const pet = await this.prisma.pet.findUnique({ where: { id: dto.petId } });
    if (!pet) throw new NotFoundException('Pet not found');

    return this.prisma.report.create({
      data: {
        reporterId,
        petId: dto.petId,
        reason: dto.reason,
        description: dto.description,
      },
    });
  }

  async findAll() {
    return this.prisma.report.findMany({
      include: {
        pet: { select: { id: true, name: true, breed: true } },
        reporter: { select: { id: true, email: true, fullName: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(id: string, status: ReportStatus) {
    const existing = await this.prisma.report.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Report not found');

    return this.prisma.report.update({
      where: { id },
      data: {
        status,
        resolvedAt: status === ReportStatus.OPEN ? null : new Date(),
      },
    });
  }
}
