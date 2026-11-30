import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID, MinLength } from 'class-validator';

export class CreateReportDto {
  @ApiProperty()
  @IsUUID()
  petId!: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  reason!: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  description!: string;
}
