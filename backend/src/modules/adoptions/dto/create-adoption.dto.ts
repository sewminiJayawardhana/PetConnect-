import { ApiProperty } from '@nestjs/swagger';
import { HomeType } from '@prisma/client';
import { IsBoolean, IsEnum, IsString, IsUUID, MinLength } from 'class-validator';

export class CreateAdoptionDto {
  @ApiProperty()
  @IsUUID()
  petId!: string;

  @ApiProperty()
  @IsString()
  @MinLength(7)
  contactNumber!: string;

  @ApiProperty()
  @IsString()
  @MinLength(2)
  location!: string;

  @ApiProperty({ enum: HomeType })
  @IsEnum(HomeType)
  livingEnvironment!: HomeType;

  @ApiProperty()
  @IsBoolean()
  hasChildren!: boolean;

  @ApiProperty()
  @IsBoolean()
  hasOtherPets!: boolean;

  @ApiProperty()
  @IsString()
  @MinLength(20)
  reasonForAdoption!: string;

  @ApiProperty()
  @IsString()
  @MinLength(10)
  petCareExperience!: string;
}
