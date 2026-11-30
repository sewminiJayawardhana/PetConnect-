import { Body, Controller, Get, Patch, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { ApplicationStatus, UserRole } from '@prisma/client';
import { CurrentUser, type AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { UpdateProviderDto } from './dto/update-provider.dto';
import { ProvidersService } from './providers.service';

@ApiTags('Providers')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.PROVIDER)
@Controller('providers')
export class ProvidersController {
  constructor(private readonly providersService: ProvidersService) {}

  @Get('me')
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.providersService.getProviderProfile(user.id);
  }

  @Patch('me')
  updateMe(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateProviderDto) {
    return this.providersService.updateProviderProfile(user.id, dto);
  }

  @Get('me/dashboard')
  getDashboard(@CurrentUser() user: AuthenticatedUser) {
    return this.providersService.getDashboard(user.id);
  }

  @Get('me/pets')
  getOwnedPets(@CurrentUser() user: AuthenticatedUser) {
    return this.providersService.getOwnedPets(user.id);
  }

  @Get('me/adoption-requests')
  @ApiQuery({ name: 'status', enum: ApplicationStatus, required: false })
  getRequests(
    @CurrentUser() user: AuthenticatedUser,
    @Query('status') status?: ApplicationStatus
  ) {
    return this.providersService.getAdoptionRequests(user.id, status);
  }
}
