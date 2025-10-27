import { Test, TestingModule } from '@nestjs/testing';
import { GardenService } from './garden.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Garden } from '../entities/garden.entity';
import { EventEmitter2 } from '@nestjs/event-emitter';

describe('GardenService', () => {
  let service: GardenService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GardenService,
        {
          provide: getRepositoryToken(Garden),
          useValue: {
            find: jest.fn(),
            findOne: jest.fn(),
            save: jest.fn(),
            remove: jest.fn(),
          },
        },
        {
          provide: EventEmitter2,
          useValue: { emit: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<GardenService>(GardenService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
