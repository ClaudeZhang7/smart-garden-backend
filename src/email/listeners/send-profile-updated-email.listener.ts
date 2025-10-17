// src/email/listeners/send-profile-updated-email.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserProfileUpdatedEvent } from '../../users/events/user-profile-updated-event';
import { EmailService } from '../email.service';

@Injectable()
export class SendProfileUpdatedEmailListener {
  private readonly logger = new Logger(SendProfileUpdatedEmailListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('user.profileUpdated')
  async handle(event: UserProfileUpdatedEvent) {
    this.logger.log(`🧩 Envoi email profil mis à jour à ${event.email}`);
    await this.emailService.sendProfileUpdatedEmail(event.email, event.updatedFields);
  }
}