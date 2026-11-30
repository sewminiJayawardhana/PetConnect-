import { Module } from '@nestjs/common';
import { ReportsModule } from '@/modules/reports/reports.module';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [ReportsModule],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}
