import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { GardenUpdatedEvent } from '../../garden/events';
import { EmailService } from '../email.service';

@Injectable()
export class GardenUpdatedListener {
  private readonly logger = new Logger(GardenUpdatedListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('garden.updated')
  async handleGardenUpdated(event: GardenUpdatedEvent) {
    this.logger.log(`📧 Envoi d'email pour mise à jour du jardin ${event.id}`);

    const subject = `🪴 Votre jardin a été mis à jour`;
    const html = `
      <h2>Mise à jour du jardin</h2>
      <p>Les champs suivants ont été modifiés : <strong>${Object.keys(event.changes).join(', ')}</strong>.</p>
      <p>Date de modification : ${event.updatedAt.toLocaleString()}</p>
      <p>Merci d’utiliser <strong>Smart Garden</strong> 🌿</p>
    `;

    await this.emailService.sendMail(event.changes.ownerEmail, subject, html);
  }
}