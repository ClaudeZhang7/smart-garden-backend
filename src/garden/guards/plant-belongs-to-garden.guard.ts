import {
  Injectable,
  CanActivate,
  ExecutionContext,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PlantSpecies } from '../entities/plant-species.entity';

@Injectable()
export class PlantBelongsToGardenGuard implements CanActivate {
  constructor(
    @InjectRepository(PlantSpecies)
    private readonly plantRepo: Repository<PlantSpecies>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const gardenId = request.params.gardenId;
    const plantId = request.params.plantId;

    // Récupère la plante avec son jardin et le propriétaire du jardin
    const plant = await this.plantRepo.findOne({
      where: {
        id: plantId,
        garden: { id: gardenId },
      },
      relations: ['garden', 'garden.owner'],
    });

    if (!plant) throw new NotFoundException('Plant not found in this garden');

    // Admin bypass
    if (user.roles.includes('ADMIN_ROLE')) return true;

    // Vérifie que l'utilisateur est propriétaire du jardin
    if (plant.garden.owner.uid === user.uid) return true;

    throw new ForbiddenException('Access denied');
  }
}