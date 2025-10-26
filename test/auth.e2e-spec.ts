import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { getDataSourceToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
jest.setTimeout(20000);

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let dataSource: DataSource;

  // ⏱️ On donne plus de temps (15 s) pour initialiser l’app
  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

    await app.init();
    dataSource = app.get<DataSource>(getDataSourceToken());
  }, 15000);

  //  Sécurité : on ferme seulement si défini
  afterAll(async () => {
    if (app) await app.close();
    if (dataSource?.isInitialized) {
      await dataSource.destroy();
    }
  });

  let userUid: string;
  let accessToken: string;

  it('/users (POST) → crée un utilisateur', async () => {
    const response = await request(app.getHttpServer())
      .post('/users')
      .send({
        first_name: 'John',
        last_name: 'Doe',
        email: 'john@example.com',
        password: 'Secret123!',
      })
      .expect(201);

    expect(response.body).toHaveProperty('email', 'john@example.com');
    userUid = response.body.uid;
  });

  it('/auth/login (POST) → renvoie un JWT valide', async () => {
    const response = await request(app.getHttpServer())
      .post('/auth/login')
      .send({
        email: 'john@example.com',
        password: 'Secret123!',
      })
      .expect(201);

    expect(response.body).toHaveProperty('access_token');
    accessToken = response.body.access_token;
  });

  it('/users/:uid (GET) → accessible avec JWT', async () => {
    const response = await request(app.getHttpServer())
      .get(`/users/${userUid}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(response.body).toHaveProperty('email', 'john@example.com');
  });

  it('/users/:uid (GET) → refusé sans JWT', async () => {
    await request(app.getHttpServer()).get(`/users/${userUid}`).expect(401);
  });
});
