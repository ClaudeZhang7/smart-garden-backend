import { Test, TestingModule } from '@nestjs/testing';
import { EmailController } from './email.controller';
import { EmailService } from './email.service';

describe('EmailController', () => {
  let controller: EmailController;
  let emailService: EmailService;

  beforeEach(async () => {
    const mockEmailService = {
      sendWelcomeEmail: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [EmailController],
      providers: [{ provide: EmailService, useValue: mockEmailService }],
    }).compile();

    controller = module.get<EmailController>(EmailController);
    emailService = module.get<EmailService>(EmailService);
  });

  it('devrait être défini', () => {
    expect(controller).toBeDefined();
  });

  it('devrait appeler sendWelcomeEmail avec les bons arguments', async () => {
    await controller.sendTestEmail('user@test.com', 'Lucas');
    expect(emailService.sendWelcomeEmail).toHaveBeenCalledWith(
      'user@test.com',
      'Lucas',
    );
  });

  it('devrait retourner un message de confirmation', async () => {
    const result = await controller.sendTestEmail('user@test.com', 'Lucas');
    expect(result).toEqual({ message: 'Email de test envoyé à user@test.com' });
  });
});
