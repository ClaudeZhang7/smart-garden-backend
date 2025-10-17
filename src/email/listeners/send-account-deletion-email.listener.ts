// src/email/listeners/send-account-deletion-email.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserDeletedEvent } from '../../users/events/user-deleted-event';
import { EmailService } from '../email.service';

@Injectable()
export class SendAccountDeletionEmailListener {
  private readonly logger = new Logger(SendAccountDeletionEmailListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('user.deleted')
  async handle(event: UserDeletedEvent) {
    this.logger.log(`🧩 Envoi email suppression compte à ${event.email}`);
    await this.emailService.sendAccountDeletionEmail(event.email, event.firstName);
  }
}