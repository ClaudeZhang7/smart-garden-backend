import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import * as request from 'supertest';
import { PlantsController } from '../src/garden/controllers/plants.controller';
import { PlantsService } from '../src/garden/services/plants.service';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard';
import { GardenOwnerOrAdminGuard } from '../src/garden/guards/garden-owner-or-admin.guard';
import { PlantBelongsToGardenGuard } from '../src/garden/guards/plant-belongs-to-garden.guard';

describe('PlantsController (e2e)', () => {
  let app: INestApplication;

  // --- Mock du service Plants ---
  const mockPlantsService = {
    create: jest.fn((gardenId, dto) => ({
      id: 'plant-123',
      gardenId,
      name: dto.name,
      species: dto.species || 'Test species',
      description: dto.description || 'Test description',
    })),
    update: jest.fn((gardenId, plantId, dto) => ({
      id: plantId,
      gardenId,
      ...dto,
    })),
    remove: jest.fn((gardenId, plantId) => ({
      message: `Plant ${plantId} deleted successfully`,
    })),
    findAllByGarden: jest.fn((gardenId) => [
      { id: 'plant-123', name: 'Rose', gardenId },
    ]),
    findOneByGarden: jest.fn((gardenId, plantId) => ({
      id: plantId,
      name: 'Tulipe',
      gardenId,
      description: 'Fleur test',
    })),
  };

  // --- Mock des guards pour bypasser l'authentification ---
  class MockJwtAuthGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
      return true;
    }
  }

  class MockGardenOwnerOrAdminGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
      return true;
    }
  }

  class MockPlantBelongsToGardenGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
      return true;
    }
  }

  // --- Configuration du module de test ---
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [PlantsController],
      providers: [{ provide: PlantsService, useValue: mockPlantsService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(MockJwtAuthGuard)
      .overrideGuard(GardenOwnerOrAdminGuard)
      .useClass(MockGardenOwnerOrAdminGuard)
      .overrideGuard(PlantBelongsToGardenGuard)
      .useClass(MockPlantBelongsToGardenGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  // --- TEST 1 : création d’une plante ---
  it('POST /gardens/:gardenId/plants → crée une plante (mock)', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';

    const res = await request(app.getHttpServer())
      .post(`/gardens/${gardenId}/plants`)
      .send({
        name: 'Ficus',
        species: 'Ficus elastica',
        description: 'Belle plante verte',
      })
      .expect(201);

    expect(res.body.name).toBe('Ficus');
  });

  // --- TEST 2 : mise à jour d’une plante ---
  it('PATCH /gardens/:gardenId/plants/:plantId → met à jour une plante (mock)', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';
    const plantId = '11111111-1111-1111-1111-111111111111';

    const res = await request(app.getHttpServer())
      .patch(`/gardens/${gardenId}/plants/${plantId}`)
      .send({ name: 'Cactus modifié' })
      .expect(200);

    expect(res.body.name).toBe('Cactus modifié');
  });

  // --- TEST 3 : suppression d’une plante ---
  it('DELETE /gardens/:gardenId/plants/:plantId → supprime une plante (mock)', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';
    const plantId = '22222222-2222-2222-2222-222222222222';

    const res = await request(app.getHttpServer())
      .delete(`/gardens/${gardenId}/plants/${plantId}`)
      .expect(200);

    expect(res.body.message).toContain('deleted successfully');
  });

  // --- TEST 4 : données invalides (création) ---
  it('POST /gardens/:gardenId/plants → données invalides → renvoie 400', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';

    mockPlantsService.create.mockImplementationOnce((gardenId, dto) => {
      if (!dto.name) {
        throw new HttpException('Invalid data', HttpStatus.BAD_REQUEST);
      }
      return { id: 'plant-999', gardenId, ...dto };
    });

    await request(app.getHttpServer())
      .post(`/gardens/${gardenId}/plants`)
      .send({}) // vide = invalide
      .expect(400);
  });

  // --- TEST 5 : suppression d’une plante inexistante ---
  it('DELETE /gardens/:gardenId/plants/:plantId → plante inexistante → renvoie 404', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';
    const plantId = '99999999-9999-9999-9999-999999999999';

    mockPlantsService.remove.mockImplementationOnce(() => {
      throw new HttpException('Plant not found', HttpStatus.NOT_FOUND);
    });

    await request(app.getHttpServer())
      .delete(`/gardens/${gardenId}/plants/${plantId}`)
      .expect(404);
  });

  afterAll(async () => {
    await app.close();
  });
});
