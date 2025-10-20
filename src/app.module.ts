import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UsersModule } from './users/users.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { EventEmitter } from 'stream';
import { EventEmitterModule } from '@nestjs/event-emitter/dist/event-emitter.module';
import { EmailModule } from './email/email.module';
import { GardenModule } from './garden/garden.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }), // ← obligatoire pour lire .env globalement
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        return {
          type: 'postgres',
          url: config.get<string>('DATABASE_URL'),
          entities: [__dirname + '/**/*.entity{.ts,.js}'],
          synchronize: true,
        };
      },
    }),
    UsersModule,
    AuthModule,
    EventEmitterModule.forRoot(),
    EmailModule,
    GardenModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}