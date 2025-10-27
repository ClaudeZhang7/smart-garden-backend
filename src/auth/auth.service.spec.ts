import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { EventEmitter2 } from 'eventemitter2';
import * as bcrypt from 'bcrypt';

describe('AuthService', () => {
  let service: AuthService;

  // 🧩 Mocks des dépendances
  const mockUsersService = {
    findByEmail: jest.fn(),
    findOneWithPassword: jest.fn(),
    updatePasswordHash: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(() => 'fake.jwt.token'),
    verify: jest.fn(() => ({ sub: 'user-1', email: 'john@example.com' })), // ✅ Ne lève jamais d’erreur
  };

  const mockConfigService = {
    get: jest.fn(() => 'http://localhost:3000'),
  };

  const mockEventEmitter = {
    emit: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
        { provide: EventEmitter2, useValue: mockEventEmitter },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  // ---------------- validateUser ----------------
  describe('validateUser', () => {
    it('should return user when credentials are valid', async () => {
      const mockUser = {
        email: 'john@example.com',
        password: await bcrypt.hash('secret', 10),
      };
      mockUsersService.findByEmail.mockResolvedValue(mockUser);

      jest.spyOn(bcrypt, 'compare').mockResolvedValue(true as never);

      const result = await service.validateUser({
        email: 'john@example.com',
        password: 'secret',
      });
      expect(result).toEqual({ email: 'john@example.com' });
    });

    it('should return null when credentials are invalid', async () => {
      mockUsersService.findByEmail.mockResolvedValue(null);

      const result = await service.validateUser({
        email: 'john@example.com',
        password: 'wrong',
      });
      expect(result).toBeNull();
    });
  });

  // ---------------- login ----------------
  describe('login', () => {
    it('should return an access token', async () => {
      const result = await service.login({
        email: 'john@example.com',
        uid: '1',
      });
      expect(result).toEqual({ access_token: 'fake.jwt.token' });
      expect(mockJwtService.sign).toHaveBeenCalled();
    });
  });

  // ---------------- forgotPassword ----------------
  describe('forgotPassword', () => {
    it('should call usersService.findByEmail', async () => {
      mockUsersService.findByEmail.mockResolvedValue({
        uid: 'user-1',
        email: 'john@example.com',
        first_name: 'John',
      });

      const result = await service.forgotPassword('john@example.com');
      expect(mockUsersService.findByEmail).toHaveBeenCalledWith(
        'john@example.com',
      );
      expect(mockEventEmitter.emit).toHaveBeenCalled();
      expect(result).toEqual({
        message: 'Si un compte existe, un email a été envoyé.',
      });
    });
  });

  // ---------------- resetPassword ----------------
  describe('resetPassword', () => {
    it('should update password successfully', async () => {
      const hashedOld = await bcrypt.hash('oldPass', 10);

      mockUsersService.findOneWithPassword.mockResolvedValue({
        uid: 'user-1',
        email: 'john@example.com',
        password: hashedOld,
        first_name: 'John',
      });

      mockUsersService.updatePasswordHash.mockResolvedValue(undefined);
      jest.spyOn(bcrypt, 'compare').mockResolvedValue(false as never); // pas le même mdp

      const result = await service.resetPassword('valid.token', 'newPass123');

      expect(mockJwtService.verify).toHaveBeenCalled();
      expect(mockUsersService.findOneWithPassword).toHaveBeenCalledWith(
        'user-1',
      );
      expect(mockUsersService.updatePasswordHash).toHaveBeenCalled();
      expect(mockEventEmitter.emit).toHaveBeenCalled();
      expect(result).toEqual({
        message: 'Mot de passe réinitialisé avec succès.',
      });
    });
  });
});
