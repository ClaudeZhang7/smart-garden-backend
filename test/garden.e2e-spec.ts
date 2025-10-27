import { Test, TestingModule } from '@nestjs/testing';
import {
  INestApplication,
  CanActivate,
  ExecutionContext,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import * as request from 'supertest';
import { GardenController } from '../src/garden/controllers/garden.controller';
import { GardenService } from '../src/garden/services/garden.service';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard';
import { GardenOwnerOrAdminGuard } from '../src/garden/guards/garden-owner-or-admin.guard';

describe('GardensController (e2e)', () => {
  let app: INestApplication;

  // --- Mock du service Garden ---
  const mockGardenService = {
    create: jest.fn((user, name, location, description) => ({
      id: '123',
      name,
      location,
      description,
    })),
    findOne: jest.fn((id) => ({
      id,
      name: 'Jardin Botanique',
      location: 'Paris',
      description: 'Un beau jardin test',
    })),
    update: jest.fn((id, dto) => ({
      id,
      ...dto,
    })),
    remove: jest.fn((id) => ({
      message: `Garden ${id} deleted successfully`,
    })),
  };

  // --- Mock du guard JWT (désactive l’authentification) ---
  class MockJwtAuthGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
      return true;
    }
  }

  // --- Mock du guard GardenOwnerOrAdmin (désactive l’autorisation) ---
  class MockGardenOwnerOrAdminGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean {
      return true;
    }
  }

  // --- Configuration du module de test ---
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      controllers: [GardenController],
      providers: [{ provide: GardenService, useValue: mockGardenService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useClass(MockJwtAuthGuard)
      .overrideGuard(GardenOwnerOrAdminGuard)
      .useClass(MockGardenOwnerOrAdminGuard)
      .compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  // --- TEST 1 : création d’un jardin ---
  it('POST /gardens → crée un jardin (mock)', async () => {
    const res = await request(app.getHttpServer())
      .post('/gardens')
      .send({
        name: 'Jardin Botanique',
        location: 'Paris',
        description: 'Un beau jardin test',
      })
      .expect(201);

    expect(res.body.name).toBe('Jardin Botanique');
  });

  // --- TEST 2 : suppression d’un jardin ---
  it('DELETE /gardens/:id → supprime un jardin (mock)', async () => {
    const res = await request(app.getHttpServer())
      .delete('/gardens/00000000-0000-0000-0000-000000000000')
      .expect(200);

    expect(res.body.message).toContain('deleted successfully');
  });

  // --- TEST 3 : données invalides (POST) ---
  it('POST /gardens → données invalides → renvoie 400', async () => {
    // simulate une erreur de validation
    mockGardenService.create.mockImplementationOnce(
      (user, name, location, description) => {
        if (!name || !location) {
          throw new HttpException('Invalid data', HttpStatus.BAD_REQUEST);
        }
        return { id: '999', name, location, description };
      },
    );

    await request(app.getHttpServer())
      .post('/gardens')
      .send({}) // vide = invalide
      .expect(400);
  });

  // --- TEST 4 : suppression d’un jardin inexistant ---
  it('DELETE /gardens/:id → jardin inexistant → renvoie 404', async () => {
    mockGardenService.remove.mockImplementationOnce(() => {
      throw new HttpException('Garden not found', HttpStatus.NOT_FOUND);
    });

    await request(app.getHttpServer())
      .delete('/gardens/00000000-0000-0000-0000-000000000000')
      .expect(404);
  });

  afterAll(async () => {
    await app.close();
  });
});
