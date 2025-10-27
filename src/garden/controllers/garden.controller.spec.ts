import { Test, TestingModule } from '@nestjs/testing';
import { GardenController } from './garden.controller';
import { GardenService } from '../services/garden.service';
import { CreateGardenDto } from '../dto/create-garden.dto';
import { UpdateGardenDto } from '../dto/update-garden.dto';

// 🧩 Mock des guards pour éviter les injections réelles
jest.mock('../../auth/jwt-auth.guard', () => ({
  JwtAuthGuard: jest.fn().mockImplementation(() => ({
    canActivate: jest.fn(() => true),
  })),
}));

jest.mock('../guards/garden-owner-or-admin.guard', () => ({
  GardenOwnerOrAdminGuard: jest.fn().mockImplementation(() => ({
    canActivate: jest.fn(() => true),
  })),
}));

describe('GardenController', () => {
  let controller: GardenController;
  let gardenService: GardenService;

  const mockGardenService = {
    create: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [GardenController],
      providers: [
        {
          provide: GardenService,
          useValue: mockGardenService,
        },
      ],
    }).compile();

    controller = module.get<GardenController>(GardenController);
    gardenService = module.get<GardenService>(GardenService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('devrait être défini', () => {
    expect(controller).toBeDefined();
  });

  it('devrait créer un jardin via GardenService', async () => {
    const dto: CreateGardenDto = {
      name: 'Mon Jardin Test',
      location: 'Paris',
      description: 'Petit jardin urbain',
    };
    const user = { id: '123', email: 'test@test.com' };
    const result = { id: 'uuid123', ...dto, owner: user };

    mockGardenService.create.mockResolvedValue(result);

    const response = await controller.create(dto, { user });

    expect(gardenService.create).toHaveBeenCalledWith(
      user,
      dto.name,
      dto.location,
      dto.description,
    );
    expect(response).toEqual(result);
  });

  it('devrait retourner un jardin existant', async () => {
    const gardenId = 'uuid-1';
    const garden = { id: gardenId, name: 'Jardin 1' };

    mockGardenService.findOne.mockResolvedValue(garden);

    const result = await controller.findOne(gardenId);

    expect(gardenService.findOne).toHaveBeenCalledWith(gardenId);
    expect(result).toEqual(garden);
  });

  it('devrait mettre à jour un jardin', async () => {
    const gardenId = 'uuid-2';
    const dto: UpdateGardenDto = { name: 'Nouveau Nom' };
    const updated = { id: gardenId, ...dto };

    mockGardenService.update.mockResolvedValue(updated);

    const result = await controller.update(gardenId, dto);

    expect(gardenService.update).toHaveBeenCalledWith(gardenId, dto);
    expect(result).toEqual(updated);
  });

  it('devrait supprimer un jardin et retourner un message', async () => {
    const gardenId = 'uuid-3';
    mockGardenService.remove.mockResolvedValue(undefined);

    const result = await controller.remove(gardenId);

    expect(gardenService.remove).toHaveBeenCalledWith(gardenId);
    expect(result).toEqual({ message: 'Garden deleted successfully' });
  });
});
