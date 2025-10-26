import { Test, TestingModule } from '@nestjs/testing';
import { PlantNeedsController } from './plant-needs.controller';
import { PlantNeedsService } from '../services/plant-needs.service';
import { CreatePlantNeedDto } from '../dto/create-plant-need.dto';
import { UpdatePlantNeedDto } from '../dto/update-plant-need.dto';
import { EnvironmentParameter } from '../enums/environment-parameter.enum';

// 🧱 Mock des guards pour ignorer la sécurité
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

jest.mock('../guards/need-belongs-to-plant.guard', () => ({
  NeedBelongsToPlantGuard: jest.fn().mockImplementation(() => ({
    canActivate: jest.fn(() => true),
  })),
}));

describe('PlantNeedsController', () => {
  let controller: PlantNeedsController;
  let needsService: PlantNeedsService;

  const mockNeedsService = {
    create: jest.fn(),
    findAll: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PlantNeedsController],
      providers: [
        {
          provide: PlantNeedsService,
          useValue: mockNeedsService,
        },
      ],
    }).compile();

    controller = module.get<PlantNeedsController>(PlantNeedsController);
    needsService = module.get<PlantNeedsService>(PlantNeedsService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('devrait être défini', () => {
    expect(controller).toBeDefined();
  });

  // ---------- CREATE ----------
  it('devrait créer un besoin de plante via PlantNeedsService', async () => {
    const gardenId = 'uuid-garden-1';
    const plantId = 'uuid-plant-1';
    const dto: CreatePlantNeedDto = {
      parameter: EnvironmentParameter.HUMIDITY,
      minValue: 20,
      maxValue: 70,
      dummyCheck: undefined,
    };
    const result = { id: 'uuid-need-1', ...dto };

    mockNeedsService.create.mockResolvedValue(result);

    const response = await controller.create(gardenId, plantId, dto);

    expect(needsService.create).toHaveBeenCalledWith(gardenId, plantId, dto);
    expect(response).toEqual(result);
  });

  // ---------- FIND ALL ----------
  it('devrait lister tous les besoins d’une plante', async () => {
    const gardenId = 'uuid-garden-2';
    const plantId = 'uuid-plant-2';
    const needs = [
      { id: 'n1', parameter: 'humidity', minValue: 10, maxValue: 50 },
      { id: 'n2', parameter: 'temperature', minValue: 15, maxValue: 25 },
    ];

    mockNeedsService.findAll.mockResolvedValue(needs);

    const result = await controller.findAll(gardenId, plantId);

    expect(needsService.findAll).toHaveBeenCalledWith(gardenId, plantId);
    expect(result).toEqual(needs);
  });

  // ---------- FIND ONE ----------
  it('devrait retourner un besoin spécifique', async () => {
    const gardenId = 'uuid-garden-3';
    const plantId = 'uuid-plant-3';
    const needId = 'uuid-need-3';
    const need = {
      id: needId,
      parameter: 'light',
      minValue: 200,
      maxValue: 600,
    };

    mockNeedsService.findOne.mockResolvedValue(need);

    const result = await controller.findOne(gardenId, plantId, needId);

    expect(needsService.findOne).toHaveBeenCalledWith(
      gardenId,
      plantId,
      needId,
    );
    expect(result).toEqual(need);
  });

  // ---------- UPDATE ----------
  it('devrait mettre à jour un besoin de plante', async () => {
    const gardenId = 'uuid-garden-4';
    const plantId = 'uuid-plant-4';
    const needId = 'uuid-need-4';
    const dto: UpdatePlantNeedDto = { minValue: 30, maxValue: 80 };
    const updated = { id: needId, parameter: 'humidity', ...dto };

    mockNeedsService.update.mockResolvedValue(updated);

    const result = await controller.update(gardenId, plantId, needId, dto);

    expect(needsService.update).toHaveBeenCalledWith(
      gardenId,
      plantId,
      needId,
      dto,
    );
    expect(result).toEqual(updated);
  });

  // ---------- DELETE ----------
  it('devrait supprimer un besoin et retourner le résultat', async () => {
    const gardenId = 'uuid-garden-5';
    const plantId = 'uuid-plant-5';
    const needId = 'uuid-need-5';

    mockNeedsService.remove.mockResolvedValue({ deleted: true });

    const result = await controller.remove(gardenId, plantId, needId);

    expect(needsService.remove).toHaveBeenCalledWith(gardenId, plantId, needId);
    expect(result).toEqual({ deleted: true });
  });
});
