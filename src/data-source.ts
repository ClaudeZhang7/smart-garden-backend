import { DataSource } from 'typeorm';
import * as dotenv from 'dotenv';


dotenv.config();

export const AppDataSource = new DataSource({
  type: 'postgres',
  url: process.env.DATABASE_URL,
  entities: [__dirname + '/**/*.entity{.ts,.js}'],   // ← générique
  migrations: [__dirname + '/migrations/*{.ts,.js}'], // ← générique
  synchronize: false,
  logging: true,
});