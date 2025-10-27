import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UnauthorizedException } from '@nestjs/common';

describe('AuthController', () => {
  let controller: AuthController;
  let service: AuthService;

  const mockAuthService = {
    validateUser: jest.fn(),
    login: jest.fn(),
    forgotPassword: jest.fn(),
    resetPassword: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: mockAuthService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('login', () => {
    it('should return a token when credentials are valid', async () => {
      const mockUser = { id: 1, email: 'john@example.com' };
      const mockToken = { access_token: 'jwt.token.here' };

      mockAuthService.validateUser.mockResolvedValue(mockUser);
      mockAuthService.login.mockResolvedValue(mockToken);

      const result = await controller.login({
        email: 'john@example.com',
        password: 'secret',
      });

      expect(mockAuthService.validateUser).toHaveBeenCalledWith({
        email: 'john@example.com',
        password: 'secret',
      });
      expect(result).toEqual(mockToken);
    });

    it('should throw UnauthorizedException if credentials are invalid', async () => {
      mockAuthService.validateUser.mockResolvedValue(null);

      await expect(
        controller.login({ email: 'john@example.com', password: 'wrong' }),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('forgotPassword', () => {
    it('should call forgotPassword service', async () => {
      mockAuthService.forgotPassword.mockResolvedValue({
        message: 'Reset email sent',
      });

      const result = await controller.forgotPassword({
        email: 'john@example.com',
      });

      expect(mockAuthService.forgotPassword).toHaveBeenCalledWith(
        'john@example.com',
      );
      expect(result).toEqual({ message: 'Reset email sent' });
    });
  });

  describe('resetPassword', () => {
    it('should reset password successfully', async () => {
      mockAuthService.resetPassword.mockResolvedValue({
        message: 'Password reset successful',
      });

      const result = await controller.resetPassword({
        token: 'valid.token',
        newPassword: 'newSecret123',
      });

      expect(mockAuthService.resetPassword).toHaveBeenCalledWith(
        'valid.token',
        'newSecret123',
      );
      expect(result).toEqual({ message: 'Password reset successful' });
    });
  });
});
