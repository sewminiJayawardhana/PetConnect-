import { Body, Controller, Get, Put, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { CurrentUser, type AuthenticatedUser } from '@/common/decorators/current-user.decorator';
import { Roles } from '@/common/decorators/roles.decorator';
import { JwtAuthGuard } from '@/common/guards/jwt-auth.guard';
import { RolesGuard } from '@/common/guards/roles.guard';
import { AdopterProfilesService } from './adopter-profiles.service';
import { UpsertAdopterProfileDto } from './dto/upsert-adopter-profile.dto';

@ApiTags('Adopter Profiles')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADOPTER)
@Controller('adopter-profiles')
export class AdopterProfilesController {
  constructor(private readonly adopterProfilesService: AdopterProfilesService) {}

  @Get('me')
  getMe(@CurrentUser() user: AuthenticatedUser) {
    return this.adopterProfilesService.getMyProfile(user.id);
  }

  @Put('me')
  upsertMe(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpsertAdopterProfileDto) {
    return this.adopterProfilesService.upsertMyProfile(user.id, dto);
  }
}
