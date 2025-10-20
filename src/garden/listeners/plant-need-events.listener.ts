import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import {
  PlantNeedCreatedEvent,
  PlantNeedUpdatedEvent,
  PlantNeedDeletedEvent,
} from '../events/plant-need.events';

@Injectable()
export class PlantNeedEventsListener {
  private readonly logger = new Logger(PlantNeedEventsListener.name);

  /**
   * Lorsqu'un besoin de plante est créé
   */
  @OnEvent('plant.need.created')
  handlePlantNeedCreated(event: PlantNeedCreatedEvent) {
    this.logger.log(
      `✅ Besoin créé pour la plante ${event.plantId} : ${event.parameter} (needId: ${event.needId})`,
    );
    // Exemple : tu pourrais notifier une IA d'arrosage, recalculer un plan de soins, etc.
  }

  /**
   * Lorsqu'un besoin de plante est mis à jour
   */
  @OnEvent('plant.need.updated')
  handlePlantNeedUpdated(event: PlantNeedUpdatedEvent) {
    this.logger.log(
      `♻️ Besoin mis à jour pour la plante ${event.plantId} (needId: ${event.needId}) : ${JSON.stringify(event.changes)}`,
    );
    // Exemple : recalcul automatique des seuils ou mise à jour d’un dashboard en temps réel
  }

  /**
   * Lorsqu'un besoin de plante est supprimé
   */
  @OnEvent('plant.need.deleted')
  handlePlantNeedDeleted(event: PlantNeedDeletedEvent) {
    this.logger.log(
      `🗑️ Besoin supprimé pour la plante ${event.plantId} (needId: ${event.needId})`,
    );
    // Exemple : suppression de capteurs associés, libération de ressources, etc.
  }
}