import {
  Injectable,
  CanActivate,
  ExecutionContext,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SpeciesNeed } from '../entities/species-need.entity';
import { UserRole } from 'src/users/enums/user-role.enum';

@Injectable()
export class NeedBelongsToPlantGuard implements CanActivate {
  constructor(
    @InjectRepository(SpeciesNeed)
    private readonly needRepo: Repository<SpeciesNeed>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const { gardenId, plantId, needId } = request.params;
    const user = request.user;

    // Bypass admin
    if (user.roles.includes(UserRole.ADMIN_ROLE)) {
      return true;
    }

    // Vérifie que le besoin existe et appartient bien à la plante et au jardin
    const need = await this.needRepo.findOne({
      where: { id: needId, plantSpecies: { id: plantId, garden: { id: gardenId } } },
      relations: ['plantSpecies', 'plantSpecies.garden', 'plantSpecies.garden.owner'],
    });

    if (!need) {
      throw new NotFoundException('This need does not belong to the given plant in the garden');
    }

    // Vérifie que l’utilisateur est le propriétaire du jardin
    if (need.plantSpecies.garden.owner.uid !== user.uid) {
      throw new ForbiddenException('Access denied to this need');
    }

    return true;
  }
}