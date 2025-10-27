import { Test, TestingModule } from '@nestjs/testing';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

describe('UsersController', () => {
  let controller: UsersController;
  let service: UsersService;

  const mockUsersService = {
    create: jest.fn((dto) => ({ id: '123', ...dto })),
    findOne: jest.fn((uid) => ({ uid, name: 'John Doe', email: 'john@example.com' })),
    makeAdmin: jest.fn((uid) => ({ uid, role: 'admin' })),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [UsersController],
      providers: [{ provide: UsersService, useValue: mockUsersService }],
    }).compile();

    controller = module.get<UsersController>(UsersController);
    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should create a new user', async () => {
    const dto = { first_name: 'John', last_name: 'Doe', email: 'john@example.com', password: 'secret' };
    const result = await controller.create(dto);
    expect(result).toEqual(expect.objectContaining(dto));
  });

  it('should return one user by uid', async () => {
    const result = await controller.findOne('abc-123', { user: { uid: 'abc-123' } });
    expect(result).toEqual(expect.objectContaining({ uid: 'abc-123' }));
  });

  it('should promote a user to admin', async () => {
    const result = await controller.makeAdmin('abc-123');
    expect(result).toEqual({ uid: 'abc-123', role: 'admin' });
  });
});
