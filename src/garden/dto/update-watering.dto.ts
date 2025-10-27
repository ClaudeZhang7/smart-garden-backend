import { PartialType } from '@nestjs/swagger';
import { CreateWateringDto } from './create-watering.dto';

export class UpdateWateringDto extends PartialType(CreateWateringDto) {}