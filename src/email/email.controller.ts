import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiQuery, ApiResponse } from '@nestjs/swagger';
import { EmailService } from './email.service';

@ApiTags('Email')
@Controller('email')
export class EmailController {
  constructor(private readonly emailService: EmailService) {}

  @Get('test')
  @ApiOperation({ summary: 'Envoie un email de test via Mailtrap' })
  @ApiQuery({ name: 'to', required: false, example: 'user@example.com', description: 'Adresse email du destinataire' })
  @ApiQuery({ name: 'name', required: false, example: 'Lucas', description: 'Prénom du destinataire' })
  @ApiResponse({ status: 200, description: 'Email envoyé avec succès.' })
  @ApiResponse({ status: 500, description: 'Erreur lors de l’envoi de l’email.' })
  async sendTestEmail(
    @Query('to') to: string = 'test@example.com',
    @Query('name') name: string = 'Utilisateur',
  ) {
    await this.emailService.sendWelcomeEmail(to, name);
    return { message: `Email de test envoyé à ${to}` };
  }
}