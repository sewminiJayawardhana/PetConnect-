import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'Amaya Perera' })
  @IsString()
  @MinLength(2)
  fullName!: string;

  @ApiProperty({ example: 'amaya@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'secret123' })
  @IsString()
  @MinLength(6)
  password!: string;

  @ApiProperty({ enum: ['ADOPTER', 'PROVIDER'], default: 'ADOPTER' })
  @IsIn(['ADOPTER', 'PROVIDER'])
  role!: 'ADOPTER' | 'PROVIDER';

  @ApiPropertyOptional({ example: 'Colombo' })
  @IsOptional()
  @IsString()
  location?: string;
}
