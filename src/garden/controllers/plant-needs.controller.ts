import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiParam,
} from '@nestjs/swagger';
import { PlantNeedsService } from '../services/plant-needs.service';
import { CreatePlantNeedDto } from '../dto/create-plant-need.dto';
import { UpdatePlantNeedDto } from '../dto/update-plant-need.dto';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { GardenOwnerOrAdminGuard } from '../guards/garden-owner-or-admin.guard';
import { PlantBelongsToGardenGuard } from '../guards/plant-belongs-to-garden.guard';
import { NeedBelongsToPlantGuard } from '../guards/need-belongs-to-plant.Guard';

@ApiTags('Plant Needs')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, GardenOwnerOrAdminGuard, PlantBelongsToGardenGuard)
@Controller('gardens/:gardenId/plants/:plantId/needs')
export class PlantNeedsController {
  constructor(private readonly needsService: PlantNeedsService) {}

  // -------------------- CREATE --------------------
  @Post()
  @ApiOperation({ summary: 'Créer un besoin pour une plante' })
  @ApiResponse({ status: 201, description: 'Besoin créé avec succès' })
  @ApiParam({ name: 'gardenId', description: 'UUID du jardin', example: 'a1b2c3d4-e5f6-7890-1234-56789abcdef0' })
  @ApiParam({ name: 'plantId', description: 'UUID de la plante', example: 'b2c3d4e5-f6a7-8901-2345-6789abcdef01' })
  async create(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
    @Body() dto: CreatePlantNeedDto,
  ) {
    return this.needsService.create(gardenId, plantId, dto);
  }

  // -------------------- FIND ALL --------------------
  @Get()
  @ApiOperation({ summary: 'Lister les besoins d’une plante' })
  @ApiParam({ name: 'gardenId', description: 'UUID du jardin', example: 'a1b2c3d4-e5f6-7890-1234-56789abcdef0' })
  @ApiParam({ name: 'plantId', description: 'UUID de la plante', example: 'b2c3d4e5-f6a7-8901-2345-6789abcdef01' })
  async findAll(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
  ) {
    return this.needsService.findAll(gardenId, plantId);
  }

  // -------------------- FIND ONE --------------------
  @Get(':needId')
  @UseGuards(NeedBelongsToPlantGuard)
  @ApiOperation({ summary: 'Obtenir un besoin spécifique d’une plante' })
  @ApiParam({ name: 'gardenId', description: 'UUID du jardin', example: 'a1b2c3d4-e5f6-7890-1234-56789abcdef0' })
  @ApiParam({ name: 'plantId', description: 'UUID de la plante', example: 'b2c3d4e5-f6a7-8901-2345-6789abcdef01' })
  @ApiParam({ name: 'needId', description: 'UUID du besoin de la plante', example: 'c3d4e5f6-a7b8-9012-3456-789abcdef012' })
  async findOne(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
    @Param('needId', new ParseUUIDPipe()) needId: string,
  ) {
    return this.needsService.findOne(gardenId, plantId, needId);
  }

  // -------------------- UPDATE --------------------
  @Patch(':needId')
  @UseGuards(NeedBelongsToPlantGuard)
  @ApiOperation({ summary: 'Mettre à jour un besoin de plante' })
  @ApiParam({ name: 'gardenId', description: 'UUID du jardin' })
  @ApiParam({ name: 'plantId', description: 'UUID de la plante' })
  @ApiParam({ name: 'needId', description: 'UUID du besoin' })
  async update(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
    @Param('needId', new ParseUUIDPipe()) needId: string,
    @Body() dto: UpdatePlantNeedDto,
  ) {
    return this.needsService.update(gardenId, plantId, needId, dto);
  }

  // -------------------- DELETE --------------------
  @Delete(':needId')
  @UseGuards(NeedBelongsToPlantGuard)
  @ApiOperation({ summary: 'Supprimer un besoin de plante' })
  @ApiResponse({ status: 200, description: 'Besoin supprimé avec succès' })
  @ApiParam({ name: 'gardenId', description: 'UUID du jardin' })
  @ApiParam({ name: 'plantId', description: 'UUID de la plante' })
  @ApiParam({ name: 'needId', description: 'UUID du besoin' })
  async remove(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
    @Param('needId', new ParseUUIDPipe()) needId: string,
  ) {
    return this.needsService.remove(gardenId, plantId, needId);
  }
}