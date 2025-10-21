import { Injectable, NotFoundException, InternalServerErrorException, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { Repository } from 'typeorm';
import { Garden } from '../entities/garden.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { CreateGardenResponseDto } from '../dto/create-garden-response.dto';
import { UpdateGardenDto } from '../dto/update-garden.dto';
import { User } from '../../users/entities/user.entity';
import { GardenCreatedEvent, GardenUpdatedEvent, GardenDeletedEvent } from '../events';

@Injectable()
export class GardenService {
  private readonly logger = new Logger(GardenService.name);

  constructor(
    @InjectRepository(Garden)
    private readonly gardenRepo: Repository<Garden>,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async create(
    user: User,
    name: string,
    location?: string,
    description?: string,
  ): Promise<CreateGardenResponseDto> {
    try {
      const garden = this.gardenRepo.create({ name, location, description, owner: user });
      const saved = await this.gardenRepo.save(garden);

      this.eventEmitter.emit(
        'garden.created',
        new GardenCreatedEvent(saved.id, saved.name, user.uid),
      );

      return this.toDto(saved);
    } catch (error) {
      this.logger.error(`Erreur lors de la création du jardin pour l'utilisateur ${user.uid}`, error.stack);
      throw new InternalServerErrorException('Impossible de créer le jardin');
    }
  }

  async findOne(id: string): Promise<CreateGardenResponseDto> {
    try {
      const garden = await this.gardenRepo.findOne({
        where: { id },
        relations: ['owner'],
      });
      if (!garden) throw new NotFoundException('Garden not found');

      return this.toDto(garden);
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération du jardin ${id}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de récupérer le jardin');
    }
  }

  async findAll(): Promise<CreateGardenResponseDto[]> {
  try {
    const gardens = await this.gardenRepo.find({ relations: ['owner'] });
    return gardens.map(g => this.toDto(g));
  } catch (err) {
    this.logger.error(`Erreur lors de la récupération des jardins: ${err.message}`, err.stack);
    throw new InternalServerErrorException('Erreur lors de la récupération des jardins');
  }
}

  async update(id: string, data: UpdateGardenDto): Promise<CreateGardenResponseDto> {
    try {
      const gardenEntity = await this.gardenRepo.findOne({ where: { id }, relations: ['owner'] });
      if (!gardenEntity) throw new NotFoundException('Garden not found');

      Object.assign(gardenEntity, data);
      const updated = await this.gardenRepo.save(gardenEntity);

      this.eventEmitter.emit(
        'garden.updated',
        new GardenUpdatedEvent(updated.id, data, updated.updatedAt),
      );

      return this.toDto(updated);
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour du jardin ${id}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de mettre à jour le jardin');
    }
  }

  async remove(id: string): Promise<void> {
    try {
      const gardenEntity = await this.gardenRepo.findOne({ where: { id }, relations: ['owner'] });
      if (!gardenEntity) throw new NotFoundException('Garden not found');

      await this.gardenRepo.remove(gardenEntity);
      this.eventEmitter.emit('garden.deleted', new GardenDeletedEvent(id));
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression du jardin ${id}`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de supprimer le jardin');
    }
  }

  private toDto(garden: Garden): CreateGardenResponseDto {
    return {
      id: garden.id,
      name: garden.name,
      location: garden.location,
      description: garden.description,
      owner: { id: garden.owner.uid, email: garden.owner.email },
      createdAt: garden.createdAt,
      updatedAt: garden.updatedAt,
    };
  }
}