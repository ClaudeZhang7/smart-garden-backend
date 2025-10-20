import { ApiProperty } from '@nestjs/swagger';
import { EnvironmentParameter } from '../enums/environment-parameter.enum';

export class PlantNeedResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty({ enum: EnvironmentParameter })
  parameter: EnvironmentParameter;

  @ApiProperty()
  minValue: number;

  @ApiProperty()
  maxValue: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}