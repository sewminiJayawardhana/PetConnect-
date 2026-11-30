import { Module } from '@nestjs/common';
import { AdopterProfilesController } from './adopter-profiles.controller';
import { AdopterProfilesService } from './adopter-profiles.service';

@Module({
  controllers: [AdopterProfilesController],
  providers: [AdopterProfilesService],
})
export class AdopterProfilesModule {}
