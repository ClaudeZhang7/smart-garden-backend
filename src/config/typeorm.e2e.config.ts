import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { join } from 'path';

export const typeOrmE2EConfig: TypeOrmModuleOptions = {
  type: 'better-sqlite3',
  database: ':memory:',
  dropSchema: true,
  entities: [join(__dirname, '/../**/*.entity{.ts,.js}')],
  synchronize: true,
  logging: false,
};
