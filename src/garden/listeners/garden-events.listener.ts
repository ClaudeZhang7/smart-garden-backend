import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { GardenCreatedEvent, GardenUpdatedEvent, GardenDeletedEvent } from '../events';

@Injectable()
export class GardenEventsListener {
  private readonly logger = new Logger(GardenEventsListener.name);

  @OnEvent('garden.created')
  handleGardenCreated(event: GardenCreatedEvent) {
    this.logger.log(`🌱 Nouveau jardin créé : ${event.name} (id: ${event.id}) par ${event.ownerId}`);
  }

  @OnEvent('garden.updated')
  handleGardenUpdated(event: GardenUpdatedEvent) {
    this.logger.log(
      `🪴 Jardin ${event.id} mis à jour : ${Object.keys(event.changes).join(', ')} à ${event.updatedAt}`,
    );
  }

  @OnEvent('garden.deleted')
  handleGardenDeleted(event: GardenDeletedEvent) {
    this.logger.log(`🪓 Jardin supprimé : ${event.id} à ${event.deletedAt}`);
  }
}