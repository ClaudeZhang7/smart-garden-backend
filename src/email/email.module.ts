import { Module } from '@nestjs/common';
import { EmailService } from './email.service';
import { ConfigModule } from '@nestjs/config/dist/config.module';
import { EmailController } from './email.controller';
import { SendWelcomeEmailListener } from './listeners/send-welcome-email-on-user-created.listener';
import { SendAdminRevocationEmailListener } from './listeners/send-admin-revocation-email.listener';
import { SendProfileUpdatedEmailListener } from './listeners/send-profile-updated-email.listener';
import { SendAdminPromotionEmailListener } from './listeners/send-admin-promotion-email.listener';
import { SendAccountDeletionEmailListener } from './listeners/send-account-deletion-email.listener';
import { SendPasswordResetConfirmationEmailListener } from './listeners/send-password-reset-confirmation-email.listener';
import { SendForgotPasswordEmailListener } from './listeners/send-forgot-password-email.listener';
import { GardenCreatedListener } from './listeners/garden-created.listener';
import { GardenUpdatedListener } from './listeners/garden-updated.listener';
import { GardenDeletedListener } from './listeners/garden-deleted.listener';

@Module({
  providers: [EmailService, SendWelcomeEmailListener,
     SendProfileUpdatedEmailListener, 
     SendAdminRevocationEmailListener, 
     SendAdminPromotionEmailListener, 
     SendAccountDeletionEmailListener,
     SendForgotPasswordEmailListener,
     SendPasswordResetConfirmationEmailListener,
     GardenCreatedListener,
    GardenUpdatedListener,
    GardenDeletedListener,
   ],
  imports: [ConfigModule],
  exports: [EmailService],
  controllers: [EmailController]
})
export class EmailModule {}
