import { Module } from '@nestjs/common';
import { GardenService } from './services/garden.service';
import { AuthModule } from 'src/auth/auth.module';
import { PlantsController } from './controllers/plants.controller';
import { GardenController } from './controllers/garden.controller';
import { PlantsService } from './services/plants.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PlantSpecies } from './entities/plant-species.entity';
import { Garden } from './entities/garden.entity';
import { SpeciesNeed } from './entities/species-need.entity';
import { PlantState } from './entities/plant-state.entity';
import { Watering } from './entities/watering.entity';
import { GardenEventsListener } from './listeners/garden-events.listener';
import { PlantEventsListener } from './listeners/plant-events.listener';
import { PlantNeedEventsListener } from './listeners/plant-need-events.listener';
import { PlantNeedsController } from './controllers/plant-needs.controller';
import { PlantNeedsService } from './services/plant-needs.service';
import { WateringEventsListener } from './listeners/watering-events.listener';
import { WateringsController } from './controllers/ waterings.controller';
import { WateringsService } from './services/waterings.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      PlantSpecies,
      Garden,
      SpeciesNeed,
      PlantState,
      Watering,
    ]),
    AuthModule],
  providers: [
    GardenService, 
    PlantsService, 
    PlantNeedsService,
    WateringsService,
    GardenEventsListener, 
    PlantEventsListener, 
    PlantNeedEventsListener,
    WateringEventsListener
  ],
  controllers: [
    GardenController, 
    PlantsController, 
    PlantNeedsController,
    WateringsController
  ],
})
export class GardenModule {}
