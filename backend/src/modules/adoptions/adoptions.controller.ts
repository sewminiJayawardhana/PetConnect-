import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser, type AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { AdoptionsService } from './adoptions.service';
import { CreateAdoptionDto } from './dto/create-adoption.dto';
import { UpdateAdoptionStatusDto } from './dto/update-adoption-status.dto';

@ApiTags('Adoptions')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('adoptions')
export class AdoptionsController {
  constructor(private readonly adoptionsService: AdoptionsService) {}

  @Post()
  @Roles(UserRole.ADOPTER)
  submit(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateAdoptionDto) {
    return this.adoptionsService.submit(user.id, dto);
  }

  @Get('me')
  @Roles(UserRole.ADOPTER)
  getMine(@CurrentUser() user: AuthenticatedUser) {
    return this.adoptionsService.getMyApplications(user.id);
  }

  @Get(':id')
  getOne(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.adoptionsService.getById(id, user.id, user.role);
  }

  @Patch(':id/status')
  @Roles(UserRole.PROVIDER)
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateAdoptionStatusDto
  ) {
    return this.adoptionsService.updateStatusByProvider(id, user.id, dto);
  }

  @Patch(':id/cancel')
  @Roles(UserRole.ADOPTER)
  cancel(@Param('id', ParseUUIDPipe) id: string, @CurrentUser() user: AuthenticatedUser) {
    return this.adoptionsService.cancelByAdopter(id, user.id);
  }

  @Patch(':id/complete')
  @Roles(UserRole.PROVIDER)
  complete(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body('providerNotes') providerNotes?: string
  ) {
    return this.adoptionsService.completeByProvider(id, user.id, providerNotes);
  }
}
