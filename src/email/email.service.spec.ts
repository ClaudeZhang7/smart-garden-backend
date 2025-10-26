import { Test, TestingModule } from '@nestjs/testing';
import { EmailService } from './email.service';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

jest.mock('nodemailer'); // on empêche tout envoi réel

describe('EmailService', () => {
  let service: EmailService;
  let sendMailMock: jest.Mock;

  beforeEach(async () => {
    sendMailMock = jest.fn().mockResolvedValue(true);

    (nodemailer.createTransport as jest.Mock).mockReturnValue({
      sendMail: sendMailMock,
    });

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        EmailService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string, defaultValue?: string) => {
              const config = {
                SMTP_HOST: 'smtp.test.com',
                SMTP_PORT: '587',
                SMTP_USER: 'noreply@test.com',
                SMTP_PASS: 'password123',
              };
              return config[key] ?? defaultValue;
            },
          },
        },
      ],
    }).compile();

    service = module.get<EmailService>(EmailService);
  });

  it('devrait être défini', () => {
    expect(service).toBeDefined();
  });

  it('devrait envoyer un email avec succès', async () => {
    await service.sendMail('user@test.com', 'Sujet', '<b>Message</b>');
    expect(sendMailMock).toHaveBeenCalledTimes(1);
    expect(sendMailMock).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'user@test.com',
        subject: 'Sujet',
      }),
    );
  });

  it('devrait gérer une erreur SMTP proprement', async () => {
    sendMailMock.mockRejectedValueOnce(new Error('SMTP Error'));

    const loggerSpy = jest
      .spyOn<any, any>(service['logger'], 'error')
      .mockImplementation(() => {});

    await service.sendMail('user@test.com', 'Sujet', '<b>Message</b>');

    expect(loggerSpy).toHaveBeenCalledWith(
      expect.stringContaining(
        'Erreur lors de l’envoi de l’email à user@test.com',
      ),
    );

    loggerSpy.mockRestore();
  });

  it('devrait appeler sendMail pour un email de bienvenue', async () => {
    await service.sendWelcomeEmail('user@test.com', 'Lucas');
    expect(sendMailMock).toHaveBeenCalledTimes(1);
    expect(sendMailMock.mock.calls[0][0].subject).toContain('Bienvenue');
  });

  it('devrait appeler sendMail pour un reset de mot de passe', async () => {
    await service.sendResetPasswordEmail(
      'user@test.com',
      'Lucas',
      'http://reset-link',
    );
    expect(sendMailMock).toHaveBeenCalledTimes(1);
    expect(sendMailMock.mock.calls[0][0].subject).toContain('Réinitialisation');
  });
});
