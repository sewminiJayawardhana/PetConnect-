import { Module } from '@nestjs/common';
import { CloudinaryService } from '@/integrations/cloudinary/cloudinary.service';
import { UploadsService } from './uploads.service';

@Module({
  providers: [CloudinaryService, UploadsService],
  exports: [UploadsService],
})
export class UploadsModule {}
