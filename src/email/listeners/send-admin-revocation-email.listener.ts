// src/email/listeners/send-admin-revocation-email.listener.ts
import { Injectable, Logger } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { UserRevokedAdminRoleEvent } from '../../users/events/user-revoked-admin-role-event';
import { EmailService } from '../email.service';

@Injectable()
export class SendAdminRevocationEmailListener {
  private readonly logger = new Logger(SendAdminRevocationEmailListener.name);

  constructor(private readonly emailService: EmailService) {}

  @OnEvent('user.revokedAdminRole')
  async handle(event: UserRevokedAdminRoleEvent) {
    this.logger.log(`🧩 Envoi email révocation admin à ${event.email}`);
    await this.emailService.sendAdminRevocationEmail(event.email, event.first_name);
  }
}