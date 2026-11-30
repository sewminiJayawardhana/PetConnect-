import { ApiPropertyOptional } from '@nestjs/swagger';
import { EnergyLevel, PetAdoptionStatus, PetSize, PetType } from '@prisma/client';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class PetQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ enum: PetType })
  @IsOptional()
  @IsEnum(PetType)
  petType?: PetType;

  @ApiPropertyOptional({ enum: PetSize })
  @IsOptional()
  @IsEnum(PetSize)
  size?: PetSize;

  @ApiPropertyOptional({ enum: EnergyLevel })
  @IsOptional()
  @IsEnum(EnergyLevel)
  energyLevel?: EnergyLevel;

  @ApiPropertyOptional({ enum: ['YOUNG', 'ADULT', 'SENIOR'] })
  @IsOptional()
  @IsIn(['YOUNG', 'ADULT', 'SENIOR'])
  ageGroup?: 'YOUNG' | 'ADULT' | 'SENIOR';

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  apartmentFriendlyOnly?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  goodWithChildrenOnly?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
  @IsBoolean()
  goodWithOtherPetsOnly?: boolean;

  @ApiPropertyOptional({ enum: PetAdoptionStatus })
  @IsOptional()
  @IsEnum(PetAdoptionStatus)
  status?: PetAdoptionStatus;

  @ApiPropertyOptional({ enum: ['newest', 'age_asc', 'fee_asc', 'fee_desc'] })
  @IsOptional()
  @IsIn(['newest', 'age_asc', 'fee_asc', 'fee_desc'])
  sortBy?: 'newest' | 'age_asc' | 'fee_asc' | 'fee_desc';

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number = 1;

  @ApiPropertyOptional({ default: 12 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number = 12;
}
