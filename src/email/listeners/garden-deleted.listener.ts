import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { GardenDeletedEvent } from '../../garden/events';
import { EmailService } from '../email.service';

@Injectable()
export class GardenDeletedListener {
  private readonly logger = new Logger(GardenDeletedListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('garden.deleted')
  async handleGardenDeleted(event: GardenDeletedEvent) {
    this.logger.log(`📧 Envoi d'email pour suppression du jardin ${event.id}`);

    const subject = `🪓 Votre jardin a été supprimé`;
    const html = `
      <h2>Suppression de jardin</h2>
      <p>Votre jardin (ID : ${event.id}) a été supprimé le ${event.deletedAt.toLocaleString()}.</p>
      <p>Merci d’avoir utilisé <strong>Smart Garden</strong> 🌿</p>
    `;

    await this.emailService.sendMail('user@example.com', subject, html); // 🔧 À remplacer par le mail du propriétaire
  }
}