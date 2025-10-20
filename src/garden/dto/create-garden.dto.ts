// src/garden/dto/create-garden.dto.ts
import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateGardenDto {
  @ApiProperty({ description: 'Nom du jardin' })
  @IsString()
  @MaxLength(255)
  name: string;

  @ApiPropertyOptional({ description: 'Localisation du jardin' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  location?: string;

  @ApiPropertyOptional({ description: 'Description du jardin' })
  @IsOptional()
  @IsString()
  description?: string;
}