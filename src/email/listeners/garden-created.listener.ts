import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { GardenCreatedEvent } from '../../garden/events';
import { EmailService } from '../email.service';

@Injectable()
export class GardenCreatedListener {
  private readonly logger = new Logger(GardenCreatedListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('garden.created')
  async handleGardenCreated(event: GardenCreatedEvent) {
    this.logger.log(`📧 Envoi d'email pour création du jardin ${event.name}`);

    const subject = `🌱 Votre nouveau jardin "${event.name}" a été créé !`;
    const html = `
      <h2>Bonjour !</h2>
      <p>Votre jardin <strong>${event.name}</strong> a été créé avec succès.</p>
      <p>Identifiant : ${event.id}</p>
      <p>Merci d’utiliser <strong>Smart Garden</strong> 🌿</p>
    `;

    await this.emailService.sendMail(event.ownerId, subject, html);
  }
}