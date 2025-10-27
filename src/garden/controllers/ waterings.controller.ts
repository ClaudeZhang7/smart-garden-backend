import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiOperation, ApiParam, ApiResponse, ApiBody } from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { WateringsService } from '../services/waterings.service';
import { CreateWateringDto } from '../dto/create-watering.dto';
import { UpdateWateringDto } from '../dto/update-watering.dto';
import { WateringResponseDto } from '../dto/watering-response.dto';
import { GardenOwnerOrAdminGuard } from '../guards/garden-owner-or-admin.guard';
import { PlantBelongsToGardenGuard } from '../guards/plant-belongs-to-garden.guard';
import { WateringBelongsToPlantGuard } from '../guards/watering-belongs-to-plant.guard';

@ApiTags('Waterings')
@ApiBearerAuth()
@Controller('gardens/:gardenId/plants/:plantId/waterings')
@UseGuards(JwtAuthGuard, GardenOwnerOrAdminGuard, PlantBelongsToGardenGuard)
export class WateringsController {
  constructor(private readonly wateringService: WateringsService) {}

  // CREATE watering
  @Post()
  @ApiOperation({ summary: 'Créer un nouvel arrosage pour une plante dans un jardin' })
  @ApiParam({ name: 'gardenId', type: 'string', description: 'UUID du jardin' })
  @ApiParam({ name: 'plantId', type: 'string', description: 'UUID de la plante' })
  @ApiBody({ type: CreateWateringDto })
  @ApiResponse({ status: 201, description: 'Watering created successfully', type: WateringResponseDto })
  async create(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
    @Body() dto: CreateWateringDto,
  ): Promise<WateringResponseDto> {
      return await this.wateringService.create(gardenId, plantId, dto);  
  }

  // GET all waterings for a plant
  @Get()
  @ApiOperation({ summary: 'Lister les arrosages d’une plante spéficique dans un jardin' })
  @ApiParam({ name: 'gardenId', type: 'string', description: 'UUID du jardin' })
  @ApiParam({ name: 'plantId', type: 'string', description: 'UUID de la plante' })
  @ApiResponse({ status: 200, description: 'List of waterings', type: [WateringResponseDto] })
  async findAll(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
  ): Promise<WateringResponseDto[]> {
    return this.wateringService.findAll(gardenId, plantId);
  }

  //  GET one watering
  @Get(':wateringId')
  @ApiOperation({ summary: 'Obtenir un arrosage d’une plante spécifique dans un jardin' })
  @UseGuards(WateringBelongsToPlantGuard) 
  @ApiParam({ name: 'gardenId', type: 'string', description: 'UUID du jardin' })
  @ApiParam({ name: 'plantId', type: 'string', description: 'UUID de la plante' })
  @ApiParam({ name: 'wateringId', type: 'string', description: 'UUID de l’arrosage' })
  @ApiResponse({ status: 200, type: WateringResponseDto })
  async findOne(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
    @Param('wateringId', new ParseUUIDPipe()) wateringId: string,
  ): Promise<WateringResponseDto> {
    const watering = await this.wateringService.findOne(gardenId, plantId, wateringId);
    if (!watering) throw new NotFoundException('Watering not found');
    return watering;
  }

  //  UPDATE watering
  @Patch(':wateringId')
  @ApiOperation({ summary: 'Mettre à jour un arrosage d’une plante' })
  @UseGuards(WateringBelongsToPlantGuard)
  @ApiParam({ name: 'gardenId', type: 'string' })
  @ApiParam({ name: 'plantId', type: 'string' })
  @ApiParam({ name: 'wateringId', type: 'string' })
  @ApiBody({ type: UpdateWateringDto })
  @ApiResponse({ status: 200, description: 'Watering updated successfully', type: WateringResponseDto })
  async update(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
    @Param('wateringId', new ParseUUIDPipe()) wateringId: string,
    @Body() dto: UpdateWateringDto,
  ): Promise<WateringResponseDto> {
    return this.wateringService.update(gardenId, plantId, wateringId, dto);
  }

  // DELETE watering
  @Delete(':wateringId')
  @ApiOperation({ summary: 'Supprimer un arrosage d’une plante' })
  @UseGuards(WateringBelongsToPlantGuard)
  @ApiParam({ name: 'gardenId', type: 'string' })
  @ApiParam({ name: 'plantId', type: 'string' })
  @ApiParam({ name: 'wateringId', type: 'string' })
  @ApiResponse({ status: 200, description: 'Watering deleted successfully' })
  async remove(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
    @Param('wateringId', new ParseUUIDPipe()) wateringId: string,
  ): Promise<{ message: string }> {
    return this.wateringService.remove(gardenId, plantId, wateringId);
  }
}