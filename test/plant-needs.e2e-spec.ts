import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import * as request from 'supertest';
import { PlantNeedsController } from '../src/garden/controllers/plant-needs.controller';
import { PlantNeedsService } from '../src/garden/services/plant-needs.service';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard';
import { GardenOwnerOrAdminGuard } from '../src/garden/guards/garden-owner-or-admin.guard';
import { PlantBelongsToGardenGuard } from '../src/garden/guards/plant-belongs-to-garden.guard';
import { NeedBelongsToPlantGuard } from '../src/garden/guards/need-belongs-to-plant.Guard';

describe('PlantNeedsController (e2e)', () => {
  let app: INestApplication;

  // --- Mock du service ---
  const mockPlantNeedsService = {
    create: jest.fn((gardenId, plantId, dto) => ({
      id: 'need-123',
      gardenId,
      plantId,
      type: dto.type || 'water',
      value: dto.value || 'every 2 days',
    })),
    update: jest.fn((gardenId, plantId, needId, dto) => ({
      id: needId,
      gardenId,
      plantId,
      ...dto,
    })),
    remove: jest.fn((gardenId, plantId, needId) => ({
      message: `Need ${needId} deleted successfully`,
    })),
    findAll: jest.fn((gardenId, plantId) => [
      { id: 'need-123', type: 'light', value: '6h/day', gardenId, plantId },
    ]),
    findOne: jest.fn((gardenId, plantId, needId) => ({
      id: needId,
      type: 'water',
      value: 'every 2 days',
      gardenId,
      plantId,
    })),
  };

  // --- Mock des guards ---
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
  class MockNeedBelongsToPlantGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
      return true;
    }
  }

  // --- Initialisation du module de test ---
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [PlantNeedsController],
      providers: [
        { provide: PlantNeedsService, useValue: mockPlantNeedsService },
      ],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(MockJwtAuthGuard)
      .overrideGuard(GardenOwnerOrAdminGuard)
      .useClass(MockGardenOwnerOrAdminGuard)
      .overrideGuard(PlantBelongsToGardenGuard)
      .useClass(MockPlantBelongsToGardenGuard)
      .overrideGuard(NeedBelongsToPlantGuard)
      .useClass(MockNeedBelongsToPlantGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  // --- TEST 1 : création d’un besoin ---
  it('POST /gardens/:gardenId/plants/:plantId/needs → crée un besoin (mock)', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';
    const plantId = '11111111-1111-1111-1111-111111111111';

    const res = await request(app.getHttpServer())
      .post(`/gardens/${gardenId}/plants/${plantId}/needs`)
      .send({ type: 'water', value: 'every day' })
      .expect(201);

    expect(res.body.type).toBe('water');
  });

  // --- TEST 2 : mise à jour d’un besoin ---
  it('PATCH /gardens/:gardenId/plants/:plantId/needs/:needId → met à jour un besoin (mock)', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';
    const plantId = '11111111-1111-1111-1111-111111111111';
    const needId = '33333333-3333-3333-3333-333333333333';

    const res = await request(app.getHttpServer())
      .patch(`/gardens/${gardenId}/plants/${plantId}/needs/${needId}`)
      .send({ value: 'every 3 days' })
      .expect(200);

    expect(res.body.value).toBe('every 3 days');
  });

  // --- TEST 3 : suppression d’un besoin ---
  it('DELETE /gardens/:gardenId/plants/:plantId/needs/:needId → supprime un besoin (mock)', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';
    const plantId = '11111111-1111-1111-1111-111111111111';
    const needId = '44444444-4444-4444-4444-444444444444';

    const res = await request(app.getHttpServer())
      .delete(`/gardens/${gardenId}/plants/${plantId}/needs/${needId}`)
      .expect(200);

    expect(res.body.message).toContain('deleted successfully');
  });

  // --- TEST 4 : données invalides ---
  it('POST /gardens/:gardenId/plants/:plantId/needs → données invalides → renvoie 400', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';
    const plantId = '11111111-1111-1111-1111-111111111111';

    mockPlantNeedsService.create.mockImplementationOnce(() => {
      throw new HttpException('Invalid data', HttpStatus.BAD_REQUEST);
    });

    await request(app.getHttpServer())
      .post(`/gardens/${gardenId}/plants/${plantId}/needs`)
      .send({}) // vide = invalide
      .expect(400);
  });

  // --- TEST 5 : besoin inexistant ---
  it('DELETE /gardens/:gardenId/plants/:plantId/needs/:needId → besoin inexistant → renvoie 404', async () => {
    const gardenId = '00000000-0000-0000-0000-000000000000';
    const plantId = '11111111-1111-1111-1111-111111111111';
    const needId = '99999999-9999-9999-9999-999999999999';

    mockPlantNeedsService.remove.mockImplementationOnce(() => {
      throw new HttpException('Need not found', HttpStatus.NOT_FOUND);
    });

    await request(app.getHttpServer())
      .delete(`/gardens/${gardenId}/plants/${plantId}/needs/${needId}`)
      .expect(404);
  });

  afterAll(async () => {
    await app.close();
  });
});
