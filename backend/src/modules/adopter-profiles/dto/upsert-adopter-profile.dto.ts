import { ApiProperty } from '@nestjs/swagger';
import {
  AgeRangePreference,
  EnergyLevel,
  ExperienceLevel,
  GroomingLevel,
  HomeType,
  PetSize,
  PetType,
} from '@prisma/client';
import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsIn, IsNumber, Max, Min } from 'class-validator';

export class UpsertAdopterProfileDto {
  @ApiProperty({ enum: ['ANY', 'DOG', 'CAT'] })
  @IsIn(['ANY', 'DOG', 'CAT'])
  preferredPetType!: 'ANY' | PetType;

  @ApiProperty({ enum: AgeRangePreference })
  @IsEnum(AgeRangePreference)
  preferredAgeRange!: AgeRangePreference;

  @ApiProperty({ enum: ['ANY', 'SMALL', 'MEDIUM', 'LARGE'] })
  @IsIn(['ANY', 'SMALL', 'MEDIUM', 'LARGE'])
  preferredSize!: 'ANY' | PetSize;

  @ApiProperty({ enum: HomeType })
  @IsEnum(HomeType)
  homeType!: HomeType;

  @ApiProperty({ enum: EnergyLevel })
  @IsEnum(EnergyLevel)
  preferredEnergyLevel!: EnergyLevel;

  @ApiProperty({ enum: ['BEGINNER', 'EXPERIENCED'] })
  @IsIn(['BEGINNER', 'EXPERIENCED'])
  previousExperience!: 'BEGINNER' | 'EXPERIENCED';

  @ApiProperty()
  @IsBoolean()
  hasChildren!: boolean;

  @ApiProperty()
  @IsBoolean()
  hasOtherPets!: boolean;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  @Max(12)
  dailyTimeAvailableHours!: number;

  @ApiProperty({ enum: GroomingLevel })
  @IsEnum(GroomingLevel)
  preferredGroomingLevel!: GroomingLevel;
}
