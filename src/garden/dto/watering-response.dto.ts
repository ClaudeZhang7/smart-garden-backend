import { ApiProperty } from '@nestjs/swagger';
import { WateringMode } from '../enums/watering-mode.enum';

export class WateringResponseDto {
  @ApiProperty({ example: 'uuid-v4' })
  id: string;

  @ApiProperty({ enum: WateringMode })
  mode: WateringMode;

  @ApiProperty()
  quantity: number;

  @ApiProperty()
  duration: number;

  @ApiProperty({ required: false })
  scheduledAt?: string;

  @ApiProperty({ required: false })
  executedAt?: string;

  @ApiProperty()
  success: boolean;

  @ApiProperty({ required: false })
  failureReason?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}