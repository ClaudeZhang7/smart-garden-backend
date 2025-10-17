// src/email/listeners/send-password-changed-email.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserPasswordUpdatedEvent } from '../../users/events/user-password-updated-event'
import { EmailService } from '../email.service';

@Injectable()
export class SendPasswordChangedEmailListener {
  private readonly logger = new Logger(SendPasswordChangedEmailListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('user.passwordUpdated')
  async handle(event: UserPasswordUpdatedEvent) {
    this.logger.log(`🧩 Envoi email mot de passe changé à ${event.email}`);
    await this.emailService.sendPasswordChangedEmail(event.email);
  }
}