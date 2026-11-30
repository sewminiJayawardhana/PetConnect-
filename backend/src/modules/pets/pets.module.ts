import { Module } from '@nestjs/common';
import { UploadsModule } from '@/modules/uploads/uploads.module';
import { PetsController } from './pets.controller';
import { PetsService } from './pets.service';

@Module({
  imports: [UploadsModule],
  controllers: [PetsController],
  providers: [PetsService],
  exports: [PetsService],
})
export class PetsModule {}
