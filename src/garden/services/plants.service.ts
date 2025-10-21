import { Injectable, NotFoundException, InternalServerErrorException, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlantSpecies } from '../entities/plant-species.entity';
import { Garden } from '../../garden/entities/garden.entity';
import { CreatePlantDto } from '../dto/create-plant.dto';
import { UpdatePlantDto } from '../dto/update-plant.dto';
import { PlantResponseDto } from '../dto/plant-response.dto';
import { PlantCreatedEvent, PlantUpdatedEvent, PlantDeletedEvent } from '../events/plant.events';

@Injectable()
export class PlantsService {
  private readonly logger = new Logger(PlantsService.name);

  constructor(
    @InjectRepository(PlantSpecies) private readonly plantRepo: Repository<PlantSpecies>,
    @InjectRepository(Garden) private readonly gardenRepo: Repository<Garden>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async findAllByGarden(gardenId: string, { page, limit }: { page: number; limit: number }) {
    try {
      const [items, total] = await this.plantRepo.findAndCount({
        where: { garden: { id: gardenId } },
        skip: (page - 1) * limit,
        take: limit,
        relations: ['waterings', 'needs', 'states'],
      });
      return { items, total, page, limit };
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération des plantes pour le jardin ${gardenId}`, error.stack);
      throw new InternalServerErrorException('Impossible de récupérer les plantes');
    }
  }

  async findOneByGarden(gardenId: string, id: string) {
    try {
      const plant = await this.plantRepo.findOne({
        where: { id, garden: { id: gardenId } },
        relations: ['waterings', 'needs', 'states'],
      });
      if (!plant) throw new NotFoundException('Plant not found');
      return plant;
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération de la plante ${id} pour le jardin ${gardenId}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de récupérer la plante');
    }
  }

  async create(gardenId: string, dto: CreatePlantDto): Promise<PlantResponseDto> {
    try {
      const garden = await this.gardenRepo.findOneBy({ id: gardenId });
      if (!garden) throw new NotFoundException('Garden not found');

      const plantData: Partial<PlantSpecies> = {
        ...dto,
        plantedAt: dto.plantedAt ? new Date(dto.plantedAt) : undefined,
        garden,
      };

      const plant = this.plantRepo.create(plantData);
      const saved = await this.plantRepo.save(plant);

      this.eventEmitter.emit('plant.created', new PlantCreatedEvent(gardenId, saved.id, saved.name));

      return this.toDto(saved);
    } catch (error) {
      this.logger.error(`Erreur lors de la création de la plante dans le jardin ${gardenId}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de créer la plante');
    }
  }

  async update(gardenId: string, id: string, dto: UpdatePlantDto): Promise<PlantResponseDto> {
    try {
      const plant = await this.findOneByGarden(gardenId, id);
      Object.assign(plant, {
      ...dto,
      plantedAt: dto.plantedAt ? new Date(dto.plantedAt) : plant.plantedAt,
    });
      const updated = await this.plantRepo.save(plant);

      this.eventEmitter.emit('plant.updated', new PlantUpdatedEvent(gardenId, updated.id, dto));

      return this.toDto(updated);
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour de la plante ${id} dans le jardin ${gardenId}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de mettre à jour la plante');
    }
  }

  async remove(gardenId: string, id: string): Promise<void> {
    try {
      const plant = await this.findOneByGarden(gardenId, id);
      await this.plantRepo.remove(plant);
      this.eventEmitter.emit('plant.deleted', new PlantDeletedEvent(gardenId, id));
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression de la plante ${id} dans le jardin ${gardenId}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de supprimer la plante');
    }
  }

  private toDto(entity: PlantSpecies): PlantResponseDto {
    return {
      id: entity.id,
      name: entity.name,
      scientificName: entity.scientificName,
      plantedAt: entity.plantedAt?.toISOString(),
      gardenId: entity.garden?.id,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}