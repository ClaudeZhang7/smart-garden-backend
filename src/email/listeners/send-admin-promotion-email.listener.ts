// src/email/listeners/send-admin-promotion-email.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserPromotedToAdminEvent } from '../../users/events/user-promoted-to-admin-event';
import { EmailService } from '../email.service';

@Injectable()
export class SendAdminPromotionEmailListener {
  private readonly logger = new Logger(SendAdminPromotionEmailListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('user.promotedToAdmin')
  async handle(event: UserPromotedToAdminEvent) {
    this.logger.log(`🧩 Envoi email promotion admin à ${event.email}`);
    await this.emailService.sendAdminPromotionEmail(event.email, event.first_name);
  }
}