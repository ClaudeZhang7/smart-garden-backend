// src/email/listeners/send-password-reset-confirmation-email.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EmailService } from '../email.service';
import { UserPasswordResetEvent } from '../../auth/events/user-password-reset.event';

@Injectable()
export class SendPasswordResetConfirmationEmailListener {
  private readonly logger = new Logger(SendPasswordResetConfirmationEmailListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('user.passwordUpdated')
  async handle(event: UserPasswordResetEvent) {
    this.logger.log(`🧩 Envoi email confirmation mot de passe changé à ${event.email}`);
    await this.emailService.sendPasswordChangedEmail(event.email);
  }
}