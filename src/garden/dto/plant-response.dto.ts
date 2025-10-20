import { ApiProperty } from '@nestjs/swagger';

export class PlantResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  name: string;

  @ApiProperty({ required: false })
  scientificName?: string;

  @ApiProperty({ required: false })
  plantedAt?: string;

  @ApiProperty({ required: false })
  gardenId?: string;

  @ApiProperty({ required: false })
  speciesId?: string;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}