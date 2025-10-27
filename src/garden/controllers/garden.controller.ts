import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Param,
  Body,
  UseGuards,
  Req,
  ParseUUIDPipe,
  HttpCode,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';
import { GardenService } from '../services/garden.service';
import { JwtAuthGuard } from '../../auth/jwt-auth.guard';
import { GardenOwnerOrAdminGuard } from '../guards/garden-owner-or-admin.guard';
import { CreateGardenResponseDto } from '../dto/create-garden-response.dto';
import { UpdateGardenDto } from '../dto/update-garden.dto';
import { CreateGardenDto } from '../dto/create-garden.dto';

@ApiTags('Gardens')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('gardens')
export class GardenController {
  constructor(private readonly gardenService: GardenService) {}

  // -------------------- CREATE --------------------
  @Post()
  @ApiOperation({ summary: 'Créer un nouveau jardin' })
  @ApiResponse({
    status: 201,
    description: 'Jardin créé avec succès',
    type: CreateGardenResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Requête invalide — données manquantes ou incorrectes',
  })
  create(@Body() createDto: CreateGardenDto, @Req() req: any): Promise<CreateGardenResponseDto> {
    const user = req.user;
    return this.gardenService.create(user, createDto.name, createDto.location, createDto.description);
  }

  // -------------------- FIND ONE --------------------
  @Get(':gardenId')
  @UseGuards(GardenOwnerOrAdminGuard)
  @ApiOperation({ summary: 'Récupérer un jardin par son identifiant (UUID)' })
  @ApiParam({
    name: 'gardenId',
    required: true,
    description: 'Identifiant unique du jardin à récupérer',
    example: '8f14e45f-ea7b-4a8a-9e52-2a8c72b344df',
  })
  @ApiResponse({
    status: 200,
    description: 'Jardin trouvé',
    type: CreateGardenResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Jardin non trouvé',
  })
  findOne(@Param('gardenId', new ParseUUIDPipe()) gardenId: string): Promise<CreateGardenResponseDto> {
    return this.gardenService.findOne(gardenId);
  }
  

  // -------------------- FIND ALL --------------------
@Get()
@ApiOperation({ summary: 'Lister tous les jardins' })
@ApiResponse({
  status: 200,
  description: 'Liste des jardins',
  type: [CreateGardenResponseDto],
})
@ApiResponse({
  status: 500,
  description: 'Erreur lors de la récupération des jardins',
})
async findAll(): Promise<CreateGardenResponseDto[]> {
    return await this.gardenService.findAll();
  
}

  // -------------------- UPDATE --------------------
  @Patch(':gardenId')
  @UseGuards(GardenOwnerOrAdminGuard)
  @ApiOperation({ summary: 'Mettre à jour un jardin existant' })
  @ApiParam({
    name: 'gardenId',
    required: true,
    description: 'Identifiant du jardin à modifier',
    example: '8f14e45f-ea7b-4a8a-9e52-2a8c72b344df',
  })
  @ApiResponse({
    status: 200,
    description: 'Jardin mis à jour avec succès',
    type: CreateGardenResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Jardin non trouvé',
  })
  update(
    @Param('gardenId', new ParseUUIDPipe()) gardenId: string,
    @Body() updateDto: UpdateGardenDto,
  ): Promise<CreateGardenResponseDto> {
    return this.gardenService.update(gardenId, updateDto);
  }

  // -------------------- DELETE --------------------
  @Delete(':gardenId')
  @UseGuards(GardenOwnerOrAdminGuard)
  @HttpCode(200)
  @ApiOperation({ summary: 'Supprimer un jardin' })
  @ApiParam({
    name: 'gardenId',
    required: true,
    description: 'Identifiant unique du jardin à supprimer',
    example: '8f14e45f-ea7b-4a8a-9e52-2a8c72b344df',
  })
  @ApiResponse({
    status: 200,
    description: 'Jardin supprimé avec succès',
    schema: { example: { message: 'Garden deleted successfully' } },
  })
  @ApiResponse({
    status: 404,
    description: 'Jardin non trouvé',
  })
  async remove(@Param('gardenId', new ParseUUIDPipe()) gardenId: string) {
    await this.gardenService.remove(gardenId);
    return { message: 'Garden deleted successfully' };
  }
}