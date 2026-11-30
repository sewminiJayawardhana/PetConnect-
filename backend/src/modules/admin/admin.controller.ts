import { Body, Controller, Get, Param, ParseUUIDPipe, Patch, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { AccountStatus, PetAdoptionStatus, ReportStatus, UserRole } from '@prisma/client';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { AdminService } from './admin.service';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboard();
  }

  @Get('users')
  getUsers() {
    return this.adminService.getUsers();
  }

  @Patch('users/:id/status')
  updateUserStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: AccountStatus
  ) {
    return this.adminService.updateUserStatus(id, status);
  }

  @Get('pets')
  getPets() {
    return this.adminService.getPets();
  }

  @Patch('pets/:id/status')
  updatePetStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('adoptionStatus') adoptionStatus: PetAdoptionStatus
  ) {
    return this.adminService.updatePetStatus(id, adoptionStatus);
  }

  @Get('adoptions')
  getAdoptions() {
    return this.adminService.getAdoptions();
  }

  @Get('reports')
  getReports() {
    return this.adminService.getReports();
  }

  @Patch('reports/:id/status')
  updateReportStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: ReportStatus
  ) {
    return this.adminService.updateReportStatus(id, status);
  }
}
