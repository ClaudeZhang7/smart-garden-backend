import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  NotAcceptableException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Garden } from '../entities/garden.entity';
import { UserRole } from 'src/users/enums/user-role.enum';

@Injectable()
export class GardenOwnerOrAdminGuard implements CanActivate {
  constructor(
    @InjectRepository(Garden)
    private readonly gardenRepo: Repository<Garden>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const gardenId = request.params.gardenId;

    // ✅ 1. Si c’est un admin → accès direct
    if (user.roles.includes(UserRole.ADMIN_ROLE)) return true;

    // ✅ 2. Vérifie la propriété du jardin
    const garden = await this.gardenRepo.findOne({
      where: { id: gardenId },
      relations: ['owner'],
    });

    if (!garden) {
      throw new NotAcceptableException('Garden not found');
    }

    if (garden.owner.uid === user.uid) {
      return true;
    }

    throw new ForbiddenException('Access denied');
  }
}