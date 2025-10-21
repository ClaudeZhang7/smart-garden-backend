import {
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Watering } from '../entities/watering.entity';
import { PlantSpecies } from '../entities/plant-species.entity';
import { CreateWateringDto } from '../dto/create-watering.dto';
import { UpdateWateringDto } from '../dto/update-watering.dto';
import { WateringResponseDto } from '../dto/watering-response.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import {
  WateringCreatedEvent,
  WateringUpdatedEvent,
  WateringDeletedEvent,
} from '../events/watering.events';

@Injectable()
export class WateringsService {
  private readonly logger = new Logger(WateringsService.name);

  constructor(
    @InjectRepository(Watering)
    private readonly wateringRepo: Repository<Watering>,

    @InjectRepository(PlantSpecies)
    private readonly plantRepo: Repository<PlantSpecies>,

    private readonly eventEmitter: EventEmitter2,
  ) {}

  // CREATE
  async create(gardenId: string, plantId: string, dto: CreateWateringDto): Promise<WateringResponseDto> {
    try {
      const plant = await this.plantRepo.findOne({
        where: { id: plantId, garden: { id: gardenId } },
      });
      if (!plant) throw new NotFoundException('Plant not found in this garden');

      const watering = this.wateringRepo.create({
        ...dto,
        plantSpecies: plant,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : undefined,
      } as Partial<Watering>);

      const saved = await this.wateringRepo.save(watering);
      this.eventEmitter.emit('watering.created', new WateringCreatedEvent(plantId, saved.id, saved.mode));

      return this.toDto(saved);
    } catch (err) {
      this.logger.error(` Failed to create watering: ${err.message}`, err.stack);
      throw new InternalServerErrorException('Error while creating watering');
    }
  }

  // READ ALL
  async findAll(gardenId: string, plantId: string): Promise<WateringResponseDto[]> {
    try {
      const waterings = await this.wateringRepo.find({
        where: { plantSpecies: { id: plantId, garden: { id: gardenId } } },
        order: { createdAt: 'DESC' },
      });

      return waterings.map(w => this.toDto(w));
    } catch (err) {
      this.logger.error(`Failed to list waterings: ${err.message}`, err.stack);
      throw new InternalServerErrorException('Error while fetching waterings');
    }
  }

  // READ ONE
  async findOne(gardenId: string, plantId: string, id: string): Promise<WateringResponseDto> {
    try {
      const watering = await this.wateringRepo.findOne({
        where: { id, plantSpecies: { id: plantId, garden: { id: gardenId } } },
      });

      if (!watering) throw new NotFoundException('Watering not found for this plant');
      return this.toDto(watering);
    } catch (err) {
      this.logger.error(` Failed to fetch watering ${id}: ${err.message}`, err.stack);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Error while fetching watering');
    }
  }

  // 🟣 UPDATE
 async update(gardenId: string, plantId: string, id: string, dto: UpdateWateringDto): Promise<WateringResponseDto> {
  try {
    const watering = await this.wateringRepo.findOne({
      where: { id, plantSpecies: { id: plantId, garden: { id: gardenId } } },
    });
    if (!watering) throw new NotFoundException('Watering not found for this plant');



    Object.assign(watering, {
     ...dto,
     scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : watering.scheduledAt,
    });
    const updated = await this.wateringRepo.save(watering);

    this.eventEmitter.emit('watering.updated', new WateringUpdatedEvent(plantId, id, dto));

    return this.toDto(updated);
  } catch (err) {
    this.logger.error(`Failed to update watering ${id}: ${err.message}`, err.stack);
    if (err instanceof NotFoundException) throw err;
    throw new InternalServerErrorException('Error while updating watering');
  }
}

  // DELETE
  async remove(gardenId: string, plantId: string, id: string): Promise<{ message: string }> {
    try {
      const watering = await this.wateringRepo.findOne({
        where: { id, plantSpecies: { id: plantId, garden: { id: gardenId } } },
      });
      if (!watering) throw new NotFoundException('Watering not found for this plant');

      await this.wateringRepo.remove(watering);
      this.eventEmitter.emit('watering.deleted', new WateringDeletedEvent(plantId, id));

      return { message: 'Watering deleted successfully' };
    } catch (err) {
      this.logger.error(` Failed to delete watering ${id}: ${err.message}`, err.stack);
      if (err instanceof NotFoundException) throw err;
      throw new InternalServerErrorException('Error while deleting watering');
    }
  }

  // MAPPER
  private toDto(entity: Watering): WateringResponseDto {
    return {
      id: entity.id,
      mode: entity.mode,
      quantity: entity.quantity,
      duration: entity.duration,
      scheduledAt: entity.scheduledAt?.toISOString(),
      executedAt: entity.executedAt?.toISOString(),
      success: entity.success,
      failureReason: entity.failureReason,
      createdAt: entity.createdAt,
      updatedAt: entity.updatedAt,
    };
  }
}