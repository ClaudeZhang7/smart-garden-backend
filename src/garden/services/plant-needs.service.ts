import { Injectable, NotFoundException, InternalServerErrorException, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpeciesNeed } from '../entities/species-need.entity';
import { PlantSpecies } from '../entities/plant-species.entity';
import { CreatePlantNeedDto } from '../dto/create-plant-need.dto';
import { UpdatePlantNeedDto } from '../dto/update-plant-need.dto';
import { PlantNeedResponseDto } from '../dto/plant-need-response.dto';
import {
  PlantNeedCreatedEvent,
  PlantNeedUpdatedEvent,
  PlantNeedDeletedEvent,
} from '../events/plant-need.events';

@Injectable()
export class PlantNeedsService {
  private readonly logger = new Logger(PlantNeedsService.name);

  constructor(
    @InjectRepository(SpeciesNeed)
    private readonly needRepo: Repository<SpeciesNeed>,
    @InjectRepository(PlantSpecies)
    private readonly plantRepo: Repository<PlantSpecies>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(gardenId: string, plantId: string, dto: CreatePlantNeedDto): Promise<PlantNeedResponseDto> {
    try {
      const plant = await this.plantRepo.findOne({
        where: { id: plantId, garden: { id: gardenId } },
      });
      if (!plant) throw new NotFoundException('Plant not found in this garden');

      const need = this.needRepo.create({ ...dto, plantSpecies: plant });
      const saved = await this.needRepo.save(need);

      this.eventEmitter.emit(
        'plant.need.created',
        new PlantNeedCreatedEvent(plantId, saved.id, saved.parameter),
      );

      return this.toDto(saved);
    } catch (error) {
      this.logger.error(`Erreur lors de la création d'un besoin pour la plante ${plantId}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de créer le besoin pour cette plante');
    }
  }

  async findAll(gardenId: string, plantId: string): Promise<PlantNeedResponseDto[]> {
    try {
      const needs = await this.needRepo.find({
        where: { plantSpecies: { id: plantId, garden: { id: gardenId } } },
        relations: ['plantSpecies'],
      });
      return needs.map(n => this.toDto(n));
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération des besoins pour la plante ${plantId}`, error.stack);
      throw new InternalServerErrorException('Impossible de récupérer les besoins de cette plante');
    }
  }

  async findOne(gardenId: string, plantId: string, id: string): Promise<PlantNeedResponseDto> {
    try {
      const need = await this.needRepo.findOne({
        where: { id, plantSpecies: { id: plantId, garden: { id: gardenId } } },
        relations: ['plantSpecies'],
      });
      if (!need) throw new NotFoundException('Need not found for this plant');
      return this.toDto(need);
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération du besoin ${id} pour la plante ${plantId}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de récupérer ce besoin');
    }
  }

  async update(gardenId: string, plantId: string, id: string, dto: UpdatePlantNeedDto): Promise<PlantNeedResponseDto> {
    try {
      const need = await this.needRepo.findOne({
        where: { id, plantSpecies: { id: plantId, garden: { id: gardenId } } },
        relations: ['plantSpecies'],
      });
      if (!need) throw new NotFoundException('Need not found for this plant');

      Object.assign(need, dto);
      const updated = await this.needRepo.save(need);

      this.eventEmitter.emit('plant.need.updated', new PlantNeedUpdatedEvent(plantId, updated.id, dto));

      return this.toDto(updated);
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour du besoin ${id} pour la plante ${plantId}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de mettre à jour ce besoin');
    }
  }

  async remove(gardenId: string, plantId: string, id: string): Promise<{ message: string }> {
    try {
      const need = await this.needRepo.findOne({
        where: { id, plantSpecies: { id: plantId, garden: { id: gardenId } } },
        relations: ['plantSpecies'],
      });
      if (!need) throw new NotFoundException('Need not found for this plant');

      await this.needRepo.remove(need);
      this.eventEmitter.emit('plant.need.deleted', new PlantNeedDeletedEvent(plantId, id));

      return { message: 'Plant need deleted successfully' };
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression du besoin ${id} pour la plante ${plantId}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de supprimer ce besoin');
    }
  }

  private toDto(entity: SpeciesNeed): PlantNeedResponseDto {
    return {
      id: entity.id,
      parameter: entity.parameter,
      minValue: entity.minValue,
      maxValue: entity.maxValue,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}