import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsNumber, IsOptional, IsDateString, IsBoolean, IsString } from 'class-validator';
import { WateringMode } from '../enums/watering-mode.enum';

export class CreateWateringDto {
  @ApiProperty({ enum: WateringMode, description: 'Mode d’arrosage' })
  @IsEnum(WateringMode)
  mode: WateringMode;

  @ApiProperty({ example: 1.5, description: 'Quantité d’eau en litres' })
  @IsNumber()
  quantity: number;

  @ApiProperty({ example: 60, description: 'Durée d’arrosage en secondes ou minutes' })
  @IsNumber()
  duration: number;

  @ApiProperty({ example: '2025-10-21T10:00:00Z', required: false, description: 'Date prévue d’arrosage' })
  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @ApiProperty({ example: true, required: false })
  @IsOptional()
  @IsBoolean()
  success?: boolean;

  @ApiProperty({ example: 'Pompe hors service', required: false })
  @IsOptional()
  @IsString()
  failureReason?: string;
}