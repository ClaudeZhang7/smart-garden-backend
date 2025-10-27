import { Test, TestingModule } from '@nestjs/testing';
import { PlantsController } from './plants.controller';
import { PlantsService } from '../services/plants.service';
import { CreatePlantDto } from '../dto/create-plant.dto';
import { UpdatePlantDto } from '../dto/update-plant.dto';

// Mocks des guards pour éviter les injections réelles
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

jest.mock('../guards/plant-belongs-to-garden.guard', () => ({
  PlantBelongsToGardenGuard: jest.fn().mockImplementation(() => ({
    canActivate: jest.fn(() => true),
  })),
}));

describe('PlantsController', () => {
  let controller: PlantsController;
  let plantsService: PlantsService;

  const mockPlantsService = {
    create: jest.fn(),
    findAllByGarden: jest.fn(),
    findOneByGarden: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlantsController],
      providers: [
        {
          provide: PlantsService,
          useValue: mockPlantsService,
        },
      ],
    }).compile();

    controller = module.get<PlantsController>(PlantsController);
    plantsService = module.get<PlantsService>(PlantsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('devrait être défini', () => {
    expect(controller).toBeDefined();
  });

  // ---------- CREATE ----------
  it('devrait créer une plante via PlantsService', async () => {
    const gardenId = 'uuid-garden-1';
    const dto: CreatePlantDto = {
      name: 'Basilic',
    };

    const result = { id: 'uuid-plant-1', ...dto };
    mockPlantsService.create.mockResolvedValue(result);

    const response = await controller.create(gardenId, dto);

    expect(plantsService.create).toHaveBeenCalledWith(gardenId, dto);
    expect(response).toEqual(result);
  });

  // ---------- FIND ALL ----------
  it('devrait retourner une liste paginée de plantes', async () => {
    const gardenId = 'uuid-garden-2';
    const plants = [
      { id: 'p1', name: 'Menthe' },
      { id: 'p2', name: 'Tomate' },
    ];

    mockPlantsService.findAllByGarden.mockResolvedValue(plants);

    const result = await controller.findAll(gardenId, 1, 20);

    expect(plantsService.findAllByGarden).toHaveBeenCalledWith(gardenId, {
      page: 1,
      limit: 20,
    });
    expect(result).toEqual(plants);
  });

  // ---------- FIND ONE ----------
  it('devrait retourner une plante spécifique', async () => {
    const gardenId = 'uuid-garden-3';
    const plantId = 'uuid-plant-3';
    const plant = { id: plantId, name: 'Basilic sacré' };

    mockPlantsService.findOneByGarden.mockResolvedValue(plant);

    const result = await controller.findOne(gardenId, plantId);

    expect(plantsService.findOneByGarden).toHaveBeenCalledWith(
      gardenId,
      plantId,
    );
    expect(result).toEqual(plant);
  });

  it('devrait lever une erreur si la plante est introuvable', async () => {
    const gardenId = 'uuid-garden-4';
    const plantId = 'uuid-plant-4';
    mockPlantsService.findOneByGarden.mockResolvedValue(null);

    await expect(controller.findOne(gardenId, plantId)).rejects.toThrow(
      'Plant not found in this garden',
    );
  });

  // ---------- UPDATE ----------
  it('devrait mettre à jour une plante', async () => {
    const gardenId = 'uuid-garden-5';
    const plantId = 'uuid-plant-5';
    const dto = {
      description: 'Plante aromatique mise à jour',
    } as unknown as UpdatePlantDto;
    const updated = { id: plantId, ...dto };

    mockPlantsService.update.mockResolvedValue(updated);

    const result = await controller.update(gardenId, plantId, dto);

    expect(plantsService.update).toHaveBeenCalledWith(gardenId, plantId, dto);
    expect(result).toEqual(updated);
  });

  // ---------- DELETE ----------
  it('devrait supprimer une plante et retourner un message', async () => {
    const gardenId = 'uuid-garden-6';
    const plantId = 'uuid-plant-6';
    mockPlantsService.remove.mockResolvedValue(undefined);

    const result = await controller.remove(gardenId, plantId);

    expect(plantsService.remove).toHaveBeenCalledWith(gardenId, plantId);
    expect(result).toEqual({ message: 'Plant deleted successfully' });
  });
});
