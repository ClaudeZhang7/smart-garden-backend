import { PartialType } from '@nestjs/swagger';
import { CreatePlantNeedDto } from './create-plant-need.dto';

export class UpdatePlantNeedDto extends PartialType(CreatePlantNeedDto) {}