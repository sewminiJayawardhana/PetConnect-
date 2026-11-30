import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  CompatibilityFlag,
  EnergyLevel,
  ExperienceLevel,
  GroomingLevel,
  HealthCondition,
  PetAdoptionStatus,
  PetGender,
  PetSize,
  PetType,
} from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';

export class CreatePetDto {
  @ApiProperty()
  @IsString()
  @MinLength(2)
  name!: string;

  @ApiProperty({ enum: PetType })
  @IsEnum(PetType)
  petType!: PetType;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  breed!: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(300)
  ageMonths!: number;

  @ApiPropertyOptional({ enum: PetGender, default: PetGender.UNKNOWN })
  @IsOptional()
  @IsEnum(PetGender)
  gender?: PetGender;

  @ApiProperty()
  @IsString()
  color!: string;

  @ApiProperty({ enum: PetSize })
  @IsEnum(PetSize)
  size!: PetSize;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  @Min(0.2)
  @Max(120)
  weightKg!: number;

  @ApiPropertyOptional({ enum: CompatibilityFlag, default: CompatibilityFlag.UNKNOWN })
  @IsOptional()
  @IsEnum(CompatibilityFlag)
  vaccinated?: CompatibilityFlag;

  @ApiPropertyOptional({ enum: HealthCondition, default: HealthCondition.UNKNOWN })
  @IsOptional()
  @IsEnum(HealthCondition)
  healthCondition?: HealthCondition;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  timeInShelterDays?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  adoptionFee?: number;

  @ApiPropertyOptional({ enum: CompatibilityFlag, default: CompatibilityFlag.UNKNOWN })
  @IsOptional()
  @IsEnum(CompatibilityFlag)
  previousOwner?: CompatibilityFlag;

  @ApiProperty({ enum: EnergyLevel })
  @IsEnum(EnergyLevel)
  energyLevel!: EnergyLevel;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  temperament?: string[];

  @ApiPropertyOptional({ enum: CompatibilityFlag, default: CompatibilityFlag.UNKNOWN })
  @IsOptional()
  @IsEnum(CompatibilityFlag)
  apartmentFriendly?: CompatibilityFlag;

  @ApiPropertyOptional({ enum: CompatibilityFlag, default: CompatibilityFlag.UNKNOWN })
  @IsOptional()
  @IsEnum(CompatibilityFlag)
  goodWithChildren?: CompatibilityFlag;

  @ApiPropertyOptional({ enum: CompatibilityFlag, default: CompatibilityFlag.UNKNOWN })
  @IsOptional()
  @IsEnum(CompatibilityFlag)
  goodWithOtherPets?: CompatibilityFlag;

  @ApiPropertyOptional({ enum: ExperienceLevel, default: ExperienceLevel.BEGINNER })
  @IsOptional()
  @IsEnum(ExperienceLevel)
  experienceRequired?: ExperienceLevel;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0.5)
  @Max(8)
  dailyExerciseHours?: number;

  @ApiPropertyOptional({ enum: GroomingLevel, default: GroomingLevel.LOW })
  @IsOptional()
  @IsEnum(GroomingLevel)
  groomingLevel?: GroomingLevel;

  @ApiPropertyOptional({ enum: CompatibilityFlag, default: CompatibilityFlag.UNKNOWN })
  @IsOptional()
  @IsEnum(CompatibilityFlag)
  trainingRequired?: CompatibilityFlag;

  @ApiProperty()
  @IsString()
  @MinLength(20)
  description!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  district?: string;

  @ApiProperty()
  @IsString()
  location!: string;

  @ApiPropertyOptional({ enum: PetAdoptionStatus, default: PetAdoptionStatus.AVAILABLE })
  @IsOptional()
  @IsEnum(PetAdoptionStatus)
  adoptionStatus?: PetAdoptionStatus;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  imageUrls?: string[];
}
