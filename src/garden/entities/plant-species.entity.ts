import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SpeciesNeed } from './species-need.entity';
import { Watering } from './watering.entity';
import { PlantState } from './plant-state.entity';
import { Garden } from './garden.entity';

@Entity('plant_species')
export class PlantSpecies {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; // Nom commun (ex: Tomate)

  @Column()
  scientificName: string; // Nom scientifique

  @Column({ nullable: true })
  plantedAt?: Date;

  @ManyToOne(() => Garden, garden => garden.plants, { onDelete: 'CASCADE' })
  garden: Garden;

  @OneToMany(() => SpeciesNeed, need => need.plantSpecies)
  needs: SpeciesNeed[];

  @OneToMany(() => PlantState, state => state.plantSpecies)
  states: PlantState[];
  
  @OneToMany(() => Watering, watering => watering.plantSpecies)
  waterings: Watering[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}