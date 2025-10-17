// src/email/listeners/send-welcome-email.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserCreatedEvent } from '../../users/events/user-created.event';
import { EmailService } from '../email.service';

@Injectable()
export class SendWelcomeEmailListener {
  private readonly logger = new Logger(SendWelcomeEmailListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('user.created')
  async handleUserCreatedEvent(event: UserCreatedEvent) {
    this.logger.log(`🧩 Événement user.created reçu pour ${event.email}`);

    try {
      await this.emailService.sendWelcomeEmail(event.email, event.first_name);
      this.logger.log(`✅ Email de bienvenue envoyé à ${event.email}`);
    } catch (error) {
      this.logger.error(
        `❌ Erreur lors de l’envoi de l’email à ${event.email}: ${error.message}`,
      );
    }
  }
}