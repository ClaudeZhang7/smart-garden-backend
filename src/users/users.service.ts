import { Injectable, NotFoundException, BadRequestException, ForbiddenException, InternalServerErrorException, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt'; 
import { UserRole } from './enums/user-role.enum';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserCreatedEvent } from './events/user-created.event';
import { UserPromotedToAdminEvent } from './events/user-promoted-to-admin-event';
import { UserRevokedAdminRoleEvent } from './events/user-revoked-admin-role-event';
import { UserDeletedEvent } from './events/user-deleted-event';
import { UserProfileUpdatedEvent } from './events/user-profile-updated-event';
import { UserPasswordUpdatedEvent } from './events/user-password-updated-event';

@Injectable()
export class UsersService {
  private readonly logger = new Logger(UsersService.name);

  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    private eventEmitter: EventEmitter2,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Partial<User>> {
    try {
      const user = this.usersRepository.create({
        ...createUserDto,
        password: await bcrypt.hash(createUserDto.password, 10),
      });

      const savedUser = await this.usersRepository.save(user);

      this.eventEmitter.emit(
        'user.created',
        new UserCreatedEvent(savedUser.uid, savedUser.email, savedUser.first_name, savedUser.last_name),
      );

      const { password, roles, ...result } = savedUser;
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors de la création de l'utilisateur`, error.stack);
      throw new InternalServerErrorException('Impossible de créer cet utilisateur');
    }
  }

  async findOne(uid: string): Promise<Partial<User> | null> {
    try {
      const user = await this.usersRepository.findOne({ where: { uid } });
      if (!user) return null;
      const { password, roles, ...result } = user;
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération de l'utilisateur ${uid}`, error.stack);
      throw new InternalServerErrorException('Impossible de récupérer l’utilisateur');
    }
  }

  async findOneWithPassword(uid: string): Promise<User | null> {
    try {
      return await this.usersRepository.findOne({ where: { uid } });
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération de l'utilisateur ${uid} avec mot de passe`, error.stack);
      throw new InternalServerErrorException('Impossible de récupérer l’utilisateur');
    }
  }

  async findByEmail(email: string): Promise<User | null> {
    try {
      return await this.usersRepository.findOne({ where: { email } });
    } catch (error) {
      this.logger.error(`Erreur lors de la récupération de l'utilisateur par email ${email}`, error.stack);
      throw new InternalServerErrorException('Impossible de récupérer l’utilisateur');
    }
  }

  async makeAdmin(uid: string): Promise<Partial<User>> {
    try {
      const user = await this.usersRepository.findOne({ where: { uid } });
      if (!user) throw new NotFoundException(`User with UID ${uid} not found`);

      user.roles = [UserRole.ADMIN_ROLE];
      const updated = await this.usersRepository.save(user);

      this.eventEmitter.emit('user.promotedToAdmin', new UserPromotedToAdminEvent(updated.uid, updated.email, updated.first_name, updated.last_name));

      const { password, ...result } = updated;
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors de la promotion de l'utilisateur ${uid} en admin`, error.stack);
      if (error instanceof NotFoundException) throw error;
      throw new InternalServerErrorException('Impossible de promouvoir cet utilisateur');
    }
  }

  async revokeAdmin(uid: string, requesterUid: string): Promise<Partial<User>> {
    try {
      const user = await this.usersRepository.findOne({ where: { uid } });
      if (!user) throw new NotFoundException(`User with UID ${uid} not found`);

      if (uid === requesterUid) throw new ForbiddenException('You cannot revoke your own admin role');

      if (!user.roles.includes(UserRole.ADMIN_ROLE)) throw new BadRequestException(`User with UID ${uid} is not an admin`);

      user.roles = user.roles.filter(role => role !== UserRole.ADMIN_ROLE);
      const updated = await this.usersRepository.save(user);

      this.eventEmitter.emit('user.revokedAdminRole', new UserRevokedAdminRoleEvent(updated.uid, updated.email, updated.first_name, updated.last_name));

      const { password, ...safeUser } = updated;
      return safeUser;
    } catch (error) {
      this.logger.error(`Erreur lors de la révocation du rôle admin pour l'utilisateur ${uid}`, error.stack);
      if (error instanceof NotFoundException || error instanceof ForbiddenException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Impossible de révoquer le rôle admin');
    }
  }

  async deleteUser(uid: string, requesterUid: string): Promise<{ message: string }> {
    try {
      const user = await this.usersRepository.findOne({ where: { uid } });
      if (!user) throw new NotFoundException(`User with UID ${uid} not found`);

      if (uid === requesterUid) throw new ForbiddenException('You cannot delete your own account');

      await this.usersRepository.remove(user);

      this.eventEmitter.emit('user.deleted', new UserDeletedEvent(user.uid, user.email, user.first_name, user.last_name));

      return { message: `User with UID ${uid} has been deleted successfully` };
    } catch (error) {
      this.logger.error(`Erreur lors de la suppression de l'utilisateur ${uid}`, error.stack);
      if (error instanceof NotFoundException || error instanceof ForbiddenException) throw error;
      throw new InternalServerErrorException('Impossible de supprimer cet utilisateur');
    }
  }

  async updateUserProfile(uid: string, requesterUid: string, dto: UpdateUserDto): Promise<Partial<User>> {
    try {
      if (uid !== requesterUid) throw new ForbiddenException('You can only update your own profile');

      const user = await this.usersRepository.findOne({ where: { uid } });
      if (!user) throw new NotFoundException(`User with UID ${uid} not found`);

      Object.assign(user, dto);
      const updated = await this.usersRepository.save(user);

      const updatedFields = {
        firstName: dto.first_name,
        lastName: dto.last_name,
      };

      this.eventEmitter.emit('user.profileUpdated', new UserProfileUpdatedEvent(uid, user.email, updatedFields));

      const { password, ...result } = updated;
      return result;
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour du profil utilisateur ${uid}`, error.stack);
      if (error instanceof NotFoundException || error instanceof ForbiddenException) throw error;
      throw new InternalServerErrorException('Impossible de mettre à jour le profil utilisateur');
    }
  }

  async updatePassword(uid: string, dto: UpdatePasswordDto): Promise<{ message: string }> {
    try {
      const user = await this.usersRepository.findOne({ where: { uid } });
      if (!user) throw new NotFoundException('User not found');

      const isOldPasswordValid = await bcrypt.compare(dto.oldPassword, user.password);
      if (!isOldPasswordValid) throw new ForbiddenException('Incorrect current password');

      if (dto.oldPassword === dto.newPassword) throw new BadRequestException('New password must be different from old password');

      user.password = await bcrypt.hash(dto.newPassword, 10);
      await this.usersRepository.save(user);

      this.eventEmitter.emit('user.passwordUpdated', new UserPasswordUpdatedEvent(user.uid, user.email));

      return { message: 'Password updated successfully' };
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour du mot de passe pour l'utilisateur ${uid}`, error.stack);
      if (error instanceof NotFoundException || error instanceof ForbiddenException || error instanceof BadRequestException) throw error;
      throw new InternalServerErrorException('Impossible de mettre à jour le mot de passe');
    }
  }

  async updatePasswordHash(uid: string, hashedPassword: string): Promise<void> {
    try {
      await this.usersRepository.update(uid, { password: hashedPassword });
    } catch (error) {
      this.logger.error(`Erreur lors de la mise à jour du hash de mot de passe pour l'utilisateur ${uid}`, error.stack);
      throw new InternalServerErrorException('Impossible de mettre à jour le mot de passe');
    }
  }
}