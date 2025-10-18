import { Injectable, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { User } from '../users/entities/user.entity';
import { LoginDto } from './dto/login.dto';
import { ConfigService } from '@nestjs/config/dist/config.service';
import { UserForgotPasswordEvent } from './events/user-forgot-password.event';
import { EventEmitter2 } from 'eventemitter2';
import { UserPasswordResetEvent } from './events/user-password-reset.event';

interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private eventEmitter: EventEmitter2,
    private configService: ConfigService, 
    
  ) {}

  async validateUser(loginDto: LoginDto): Promise<Partial<User> | null> {
    const user = await this.usersService.findByEmail(loginDto.email);
    if (user && await bcrypt.compare(loginDto.password, user.password)) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async login(user: Partial<User>) {
    const payload = {
      email: user.email,
      sub: user.uid,
      roles: user.roles || ['JARDINIER'], // ajout du tableau des rôles
    };
  return {
    access_token: this.jwtService.sign(payload),
  };
}

   async forgotPassword(email: string) {
  const user = await this.usersService.findByEmail(email);
  if (!user) {
    // ne pas indiquer que l'utilisateur n'existe pas
    return { message: 'Si un compte existe, un email a été envoyé.' };
  }

  // Créer un token de réinitialisation
  const token = this.jwtService.sign(
    { sub: user.uid, email: user.email },
    { expiresIn: '15m' },
  );

  const frontUrl = this.configService.get<string>('FRONT_URL');
  const resetLink = `${frontUrl}/reset-password?token=${token}`;

  // Émettre un événement pour envoyer l'email
  this.eventEmitter.emit(
    'user.forgotPassword',
    new UserForgotPasswordEvent(user.email, user.first_name, resetLink),
  );

  return { message: 'Si un compte existe, un email a été envoyé.' };
}


  async resetPassword(token: string, newPassword: string) {
  try {
    const payload = this.jwtService.verify<JwtPayload>(token);
    if (!payload.sub) throw new BadRequestException('Token invalide');

    const user = await this.usersService.findOneWithPassword(payload.sub);
    if (!user) throw new BadRequestException('Utilisateur introuvable');

    const samePassword = await bcrypt.compare(newPassword, user.password);
    if (samePassword)
      throw new BadRequestException('Le nouveau mot de passe doit être différent');

    user.password = await bcrypt.hash(newPassword, 10);
    await this.usersService.updatePasswordHash(user.uid, user.password);

    // Émettre un événement pour notifier l'utilisateur
    this.eventEmitter.emit(
      'user.passwordUpdated',
      new UserPasswordResetEvent(user.email, user.first_name),
    );

    return { message: 'Mot de passe réinitialisé avec succès.' };
  } catch (err) {
    throw new BadRequestException('Token invalide ou expiré');
  }
}



}