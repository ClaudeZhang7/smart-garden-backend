// src/email/listeners/send-forgot-password-email.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { EmailService } from '../email.service';
import { UserForgotPasswordEvent } from '../../auth/events/user-forgot-password.event';

@Injectable()
export class SendForgotPasswordEmailListener {
  private readonly logger = new Logger(SendForgotPasswordEmailListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('user.forgotPassword')
  async handle(event: UserForgotPasswordEvent) {
    this.logger.log(`🧩 Envoi email réinitialisation mot de passe à ${event.email}`);
    await this.emailService.sendResetPasswordEmail(
      event.email,
      event.firstName,
      event.resetLink,
    );
  }
}