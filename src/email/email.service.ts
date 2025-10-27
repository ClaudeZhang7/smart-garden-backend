import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get<string>('SMTP_HOST', 'smtp.gmail.com'),
      port: parseInt(this.configService.get<string>('SMTP_PORT', '587')),
      secure: false,
      auth: {
        user: this.configService.get<string>('SMTP_USER'),
        pass: this.configService.get<string>('SMTP_PASS'),
      },
    });
  }

  async sendMail(to: string, subject: string, html: string): Promise<void> {
    try {
      await this.transporter.sendMail({
        from: `"Smart Garden" <${this.configService.get<string>('SMTP_USER')}>`,
        to,
        subject,
        html,
      });
      this.logger.log(`📨 Email envoyé à ${to}`);
    } catch (error) {
      this.logger.error(
        `Erreur lors de l’envoi de l’email à ${to}: ${error.message}`,
      );
    }
  }

  async sendWelcomeEmail(email: string, firstName: string): Promise<void> {
    const html = `
      <h2>Bienvenue, ${firstName} !</h2>
      <p>Votre compte Smart Garden a bien été créé 🌱.</p>
      <p>Nous sommes ravis de vous compter parmi nous.</p>
    `;
    await this.sendMail(email, 'Bienvenue sur Smart Garden', html);
  }

  //  Email promotion admin
  async sendAdminPromotionEmail(
    email: string,
    firstName: string,
  ): Promise<void> {
    const html = `
      <h2>Félicitations, ${firstName} !</h2>
      <p>Vous avez été promu administrateur de Smart Garden.</p>
    `;
    await this.sendMail(email, 'Promotion Administrateur', html);
  }

  //  Email révocation admin
  async sendAdminRevocationEmail(
    email: string,
    firstName: string,
  ): Promise<void> {
    const html = `
      <h2>Bonjour ${firstName},</h2>
      <p>Votre rôle d’administrateur a été retiré.</p>
    `;
    await this.sendMail(email, 'Révocation du rôle Administrateur', html);
  }

  //  Email mot de passe changé
  async sendPasswordChangedEmail(email: string): Promise<void> {
    const html = `
      <h2>Changement de mot de passe</h2>
      <p>Votre mot de passe a été modifié avec succès. Si ce n’était pas vous, contactez immédiatement le support.</p>
    `;
    await this.sendMail(email, 'Mot de passe modifié', html);
  }

  // Email profil mis à jour
  async sendProfileUpdatedEmail(
    email: string,
    updatedFields: Record<string, any>,
  ): Promise<void> {
    const changes = Object.entries(updatedFields)
      .map(([key, value]) => `<li><b>${key}</b>: ${value}</li>`)
      .join('');
    const html = `
      <h2>Votre profil a été mis à jour</h2>
      <p>Les changements suivants ont été effectués :</p>
      <ul>${changes}</ul>
    `;
    await this.sendMail(email, 'Profil mis à jour', html);
  }

  //  Email suppression compte (optionnel)
  async sendAccountDeletionEmail(
    email: string,
    firstName: string,
  ): Promise<void> {
    const html = `
      <h2>Bonjour ${firstName},</h2>
      <p>Votre compte Smart Garden a été supprimé. Nous sommes désolés de vous voir partir.</p>
    `;
    await this.sendMail(email, 'Compte supprimé', html);
  }

  async sendResetPasswordEmail(
    email: string,
    firstName: string,
    resetLink: string,
  ): Promise<void> {
    const html = `
    <h2>Réinitialisation de mot de passe</h2>
    <p>Bonjour ${firstName},</p>
    <p>Pour réinitialiser votre mot de passe, cliquez sur le lien ci-dessous :</p>
    <a href="${resetLink}">Réinitialiser mon mot de passe</a>
    <p>Ce lien est valable 15 minutes.</p>
    <p>Si vous n'avez pas demandé cette réinitialisation, ignorez ce mail.</p>
  `;

    await this.sendMail(email, 'Réinitialisation de votre mot de passe', html);
  }
}
