import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  ParseIntPipe,
  ParseUUIDPipe,
  NotFoundException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { PlantsService } from '../services/plants.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { GardenOwnerOrAdminGuard } from '../guards/garden-owner-or-admin.guard';
import { CreatePlantDto } from '../dto/create-plant.dto';
import { UpdatePlantDto } from '../dto/update-plant.dto';
import { PlantResponseDto } from '../dto/plant-response.dto';
import { PlantBelongsToGardenGuard } from '../guards/plant-belongs-to-garden.guard';

@ApiTags('Plants')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, GardenOwnerOrAdminGuard)
@Controller('gardens/:gardenId/plants')
export class PlantsController {
  constructor(private readonly plantsService: PlantsService) {}

  // -------------------- CREATE --------------------
  @Post()
  @ApiOperation({ summary: 'Créer une nouvelle plante dans un jardin' })
  @ApiParam({
    name: 'gardenId',
    required: true,
    description: 'UUID du jardin dans lequel créer la plante',
    example: '7a6b1a5e-89b4-4b6c-95da-72a0c463f933',
  })
  @ApiResponse({ status: 201, description: 'Plante créée avec succès', type: PlantResponseDto })
  async create(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Body() createDto: CreatePlantDto,
  ): Promise<PlantResponseDto> {
    return this.plantsService.create(gardenId, createDto);
  }

  // -------------------- FIND ALL --------------------
  @Get()
  @ApiOperation({ summary: 'Lister les plantes d’un jardin avec pagination' })
  @ApiParam({ name: 'gardenId', description: 'UUID du jardin', example: '7a6b1a5e-89b4-4b6c-95da-72a0c463f933' })
  @ApiQuery({ name: 'page', required: false, type: Number, example: 1, description: 'Numéro de page (par défaut : 1)' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 20, description: 'Nombre de résultats par page (par défaut : 20)' })
  @ApiResponse({ status: 200, description: 'Liste paginée des plantes', type: [PlantResponseDto] })
  async findAll(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Query('page', new ParseIntPipe({ optional: true })) page = 1,
    @Query('limit', new ParseIntPipe({ optional: true })) limit = 20,
  ) {
    return this.plantsService.findAllByGarden(gardenId, { page, limit });
  }

  // -------------------- FIND ONE --------------------
  @Get(':plantId')
  @UseGuards(PlantBelongsToGardenGuard)
  @ApiOperation({ summary: 'Obtenir une plante spécifique dans un jardin' })
  @ApiParam({ name: 'gardenId', description: 'UUID du jardin', example: '7a6b1a5e-89b4-4b6c-95da-72a0c463f933' })
  @ApiParam({ name: 'plantId', description: 'UUID de la plante', example: 'b8e12345-6789-4cde-9012-f456789abcde' })
  @ApiResponse({ status: 200, description: 'Plante trouvée', type: PlantResponseDto })
  @ApiResponse({ status: 404, description: 'Plante introuvable dans ce jardin' })
  async findOne(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
  ) {
    const plant = await this.plantsService.findOneByGarden(gardenId, plantId);
    if (!plant) throw new NotFoundException('Plant not found in this garden');
    return plant;
  }

  // -------------------- UPDATE --------------------
  @Patch(':plantId')
  @UseGuards(PlantBelongsToGardenGuard)
  @ApiOperation({ summary: 'Mettre à jour une plante existante' })
  @ApiParam({ name: 'gardenId', description: 'UUID du jardin', example: '7a6b1a5e-89b4-4b6c-95da-72a0c463f933' })
  @ApiParam({ name: 'plantId', description: 'UUID de la plante', example: 'b8e12345-6789-4cde-9012-f456789abcde' })
  @ApiResponse({ status: 200, description: 'Plante mise à jour avec succès', type: PlantResponseDto })
  async update(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
    @Body() updateDto: UpdatePlantDto,
  ): Promise<PlantResponseDto> {
    return this.plantsService.update(gardenId, plantId, updateDto);
  }

  // -------------------- DELETE --------------------
  @Delete(':plantId')
  @UseGuards(PlantBelongsToGardenGuard)
  @ApiOperation({ summary: 'Supprimer une plante du jardin' })
  @ApiParam({ name: 'gardenId', description: 'UUID du jardin', example: '7a6b1a5e-89b4-4b6c-95da-72a0c463f933' })
  @ApiParam({ name: 'plantId', description: 'UUID de la plante', example: 'b8e12345-6789-4cde-9012-f456789abcde' })
  @ApiResponse({ status: 204, description: 'Plante supprimée avec succès' })
  async remove(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Param('plantId', new ParseUUIDPipe()) plantId: string,
  ): Promise<{ message: string }> {
    await this.plantsService.remove(gardenId, plantId);
    return { message: 'Plant deleted successfully' };
  }
}