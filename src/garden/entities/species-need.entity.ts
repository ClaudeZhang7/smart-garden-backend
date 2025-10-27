import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
  Check,
} from 'typeorm';
import { PlantSpecies } from './plant-species.entity';
import { EnvironmentParameter } from '../enums/environment-parameter.enum';

@Entity('species_needs')
@Check(`"minValue" <= "maxValue"`)
export class SpeciesNeed {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PlantSpecies, (plantSpecies) => plantSpecies.needs, {
    onDelete: 'CASCADE',
  })
  plantSpecies: PlantSpecies;

  @Column({
    type: process.env.NODE_ENV === 'test' ? 'text' : 'enum',
    enum: EnvironmentParameter,
  })
  parameter: EnvironmentParameter;

  @Column('float')
  minValue: number;

  @Column('float')
  maxValue: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
