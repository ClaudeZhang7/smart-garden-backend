// src/garden/dto/create-garden-response.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class CreateGardenResponseDto {
  @ApiProperty({ description: 'UUID du jardin' })
  id: string;

  @ApiProperty({ description: 'Nom du jardin' })
  name: string;

  @ApiProperty({ description: 'Localisation du jardin', required: false })
  location?: string;

  @ApiProperty({ description: 'Description du jardin', required: false })
  description?: string;

  @ApiProperty({ description: 'Propriétaire du jardin' })
  owner: {
    id: string;
    email: string;
  };

  @ApiProperty({ description: 'Date de création' })
  createdAt: Date;

  @ApiProperty({ description: 'Date de dernière mise à jour' })
  updatedAt: Date;
}