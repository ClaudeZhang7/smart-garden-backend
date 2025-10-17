import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import * as bcrypt from 'bcrypt'; 
import { UserRole } from './enums/user-role.enum';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UserCreatedEvent } from './events/user-created.event';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserPromotedToAdminEvent } from './events/user-promoted-to-admin-event';
import { UserRevokedAdminRoleEvent } from './events/user-revoked-admin-role-event';
import { UserDeletedEvent } from './events/user-deleted-event';
import { UserProfileUpdatedEvent } from './events/user-profile-updated-event';
import { UserPasswordUpdatedEvent } from './events/user-password-updated-event';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
     private eventEmitter: EventEmitter2,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Partial<User>> {
    const user = this.usersRepository.create({
      ...createUserDto,
      password: await bcrypt.hash(createUserDto.password, 10),
    });

    const savedUser = await this.usersRepository.save(user);

    // Émission de l'événement
    this.eventEmitter.emit(
      'user.created',
      new UserCreatedEvent(
        savedUser.uid,
        savedUser.email,
        savedUser.first_name,
        savedUser.last_name,
      ),
    );

    // On renvoie uniquement les champs publics
    const { password, roles, ...result } = savedUser;
    return result;
  }

  async findOne(uid: string): Promise<Partial<User> | null> {
    const user = await this.usersRepository.findOne({ where: { uid } });
    if (!user) return null;

    const { password, roles, ...result } = user;
    return result;
  }

  // Méthode interne : renvoie l'utilisateur complet avec password
  async findOneWithPassword(uid: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { uid } });
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async makeAdmin(uid: string): Promise<Partial<User>> {
    const user = await this.usersRepository.findOne({ where: { uid } });
    if (!user) throw new NotFoundException(`User with UID ${uid} not found`);

    user.roles = [UserRole.ADMIN_ROLE]; // remplace les rôles existants
    const updated = await this.usersRepository.save(user);

    this.eventEmitter.emit(
      'user.promotedToAdmin',
      new UserPromotedToAdminEvent(
        updated.uid,
        updated.email,
        updated.first_name,
        updated.last_name,
      ),
    );
    const { password, ...result } = updated;
    return result;
 }

 async revokeAdmin(uid: string, requesterUid: string): Promise<Partial<User>> {
    const user = await this.usersRepository.findOne({ where: { uid } });
    if (!user) {
      throw new NotFoundException(`User with UID ${uid} not found`);
    }

    // 🚫 Empêche un admin de se retirer lui-même
    if (uid === requesterUid) {
      throw new ForbiddenException('You cannot revoke your own admin role');
    }

    // Vérifie si la cible est bien admin
    if (!user.roles.includes(UserRole.ADMIN_ROLE)) {
      throw new BadRequestException(`User with UID ${uid} is not an admin`);
    }

    // Retire le rôle ADMIN
    user.roles = user.roles.filter(role => role !== UserRole.ADMIN_ROLE);

    const updated = await this.usersRepository.save(user);

    this.eventEmitter.emit(
      'user.revokedAdminRole',
      new UserRevokedAdminRoleEvent(
        updated.uid,
        updated.email,
        updated.first_name,
        updated.last_name,
      ),
    );

    const { password, ...safeUser } = updated;
    return safeUser;
  }

  async deleteUser(uid: string, requesterUid: string): Promise<{ message: string }> {
    const user = await this.usersRepository.findOne({ where: { uid } });
    if (!user) {
      throw new NotFoundException(`User with UID ${uid} not found`);
    }

    // 🚫 Empêche un admin de supprimer son propre compte
    if (uid === requesterUid) {
      throw new ForbiddenException('You cannot delete your own account');
    }

    await this.usersRepository.remove(user);

    this.eventEmitter.emit(
      'user.deleted',
      new UserDeletedEvent(
        user.uid,
        user.email,
        user.first_name,
        user.last_name,
      ),
    );

    return { message: `User with UID ${uid} has been deleted successfully` };
  }

  async updateUserProfile(uid: string, requesterUid: string, dto: UpdateUserDto): Promise<Partial<User>> {
    if (uid !== requesterUid) {
      throw new ForbiddenException('You can only update your own profile');
    }

    const user = await this.usersRepository.findOne({ where: { uid } });
    if (!user) {
      throw new NotFoundException(`User with UID ${uid} not found`);
    }

    Object.assign(user, dto); // met à jour les champs autorisés
    const updated = await this.usersRepository.save(user);

    // `updatedFields` contient uniquement les champs modifiés
  const updatedFields = {
    firstName: dto.first_name,  // si présent dans le DTO
    lastName: dto.last_name,    // si présent dans le DTO
    // ajoute d'autres champs si nécessaire
  };

  // Émission de l’événement
  this.eventEmitter.emit(
    'user.profileUpdated',
    new UserProfileUpdatedEvent(uid, user.email, updatedFields),
  );

    // On ne renvoie pas le password
    const { password, ...result } = updated;
    return result;
  }

  async updatePassword(uid: string, dto: UpdatePasswordDto): Promise<{ message: string }> {
    const user = await this.usersRepository.findOne({ where: { uid } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const isOldPasswordValid = await bcrypt.compare(dto.oldPassword, user.password);
    if (!isOldPasswordValid) {
      throw new ForbiddenException('Incorrect current password');
    }

    if (dto.oldPassword === dto.newPassword) {
      throw new BadRequestException('New password must be different from old password');
    }

    const hashed = await bcrypt.hash(dto.newPassword, 10);
    user.password = hashed;
    await this.usersRepository.save(user);

    this.eventEmitter.emit(
      'user.passwordUpdated',
      new UserPasswordUpdatedEvent(
        user.uid,
        user.email,
      ),
    );

    return { message: 'Password updated successfully' };
  }

  // Nouvelle méthode : met à jour directement avec un string hashé
  async updatePasswordHash(uid: string, hashedPassword: string): Promise<void> {
    await this.usersRepository.update(uid, { password: hashedPassword });
  }
}