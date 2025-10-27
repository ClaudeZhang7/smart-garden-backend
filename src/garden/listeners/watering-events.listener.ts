import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { 
  WateringCreatedEvent, 
  WateringUpdatedEvent, 
  WateringDeletedEvent 
} from '../events/watering.events';

@Injectable()
export class WateringEventsListener {
  private readonly logger = new Logger(WateringEventsListener.name);

  @OnEvent('watering.created')
  handleWateringCreated(event: WateringCreatedEvent) {
    this.logger.log(
      `✅ Watering created for plant ${event.plantId}. Watering ID: ${event.wateringId}, Mode: ${event.mode}`,
    );
  }

  @OnEvent('watering.updated')
  handleWateringUpdated(event: WateringUpdatedEvent) {
    this.logger.log(
      `✏️ Watering ${event.wateringId} updated for plant ${event.plantId}. Updated fields: ${JSON.stringify(event.updatedFields)}`,
    );
  }

  @OnEvent('watering.deleted')
  handleWateringDeleted(event: WateringDeletedEvent) {
    this.logger.warn(
      `🗑️ Watering ${event.wateringId} deleted for plant ${event.plantId}.`,
    );
  }
}