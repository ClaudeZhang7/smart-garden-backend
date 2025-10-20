import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsOptional, IsUUID, IsDateString } from 'class-validator';

export class CreatePlantDto {
  @ApiProperty({ example: 'Tomate', description: 'Nom de la plante' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'Solanum lycopersicum', description: 'Nom scientifique de la plante', required: false })
  @IsOptional()
  @IsString()
  scientificName?: string;

  @ApiProperty({ example: '2025-03-01', description: 'Date de plantation', required: false })
  @IsOptional()
  @IsDateString()
  plantedAt?: string;
}