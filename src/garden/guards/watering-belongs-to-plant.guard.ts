import {
  Injectable,
  CanActivate,
  ExecutionContext,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Watering } from '../entities/watering.entity';
import { UserRole } from 'src/users/enums/user-role.enum';

@Injectable()
export class WateringBelongsToPlantGuard implements CanActivate {
  constructor(
    @InjectRepository(Watering)
    private readonly wateringRepo: Repository<Watering>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const { gardenId, plantId, wateringId } = request.params;
    const user = request.user;

    // Vérifie que l’arrosage existe et appartient bien à la plante et au jardin
    const watering = await this.wateringRepo.findOne({
      where: { id: wateringId, plantSpecies: { id: plantId, garden: { id: gardenId } } },
      relations: ['plantSpecies', 'plantSpecies.garden', 'plantSpecies.garden.owner'],
    });

    if (!watering) {
      throw new NotFoundException('This watering does not belong to the given plant in the garden');
    }

    // Bypass admin
    if (user.roles.includes(UserRole.ADMIN_ROLE)) {
      return true;
    }

    // Vérifie que l’utilisateur est le propriétaire du jardin
    if (watering.plantSpecies.garden.owner.uid !== user.uid) {
      throw new ForbiddenException('Access denied to this watering');
    }

    return true;
  }
}