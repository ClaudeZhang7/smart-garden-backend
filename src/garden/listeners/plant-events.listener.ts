import { OnEvent } from '@nestjs/event-emitter';
import { Injectable, Logger } from '@nestjs/common';
import {
  PlantCreatedEvent,
  PlantUpdatedEvent,
  PlantDeletedEvent,
} from '../events/plant.events';

@Injectable()
export class PlantEventsListener {
  private readonly logger = new Logger(PlantEventsListener.name);

  @OnEvent('plant.created')
  handlePlantCreated(event: PlantCreatedEvent) {
    this.logger.log(`✅ Plant created: ${event.name} (garden: ${event.gardenId})`);
  }

  @OnEvent('plant.updated')
  handlePlantUpdated(event: PlantUpdatedEvent) {
    this.logger.log(`♻️ Plant updated: ${event.plantId} -> ${JSON.stringify(event.changes)}`);
  }

  @OnEvent('plant.deleted')
  handlePlantDeleted(event: PlantDeletedEvent) {
    this.logger.log(`🗑️ Plant deleted: ${event.plantId}`);
  }
}