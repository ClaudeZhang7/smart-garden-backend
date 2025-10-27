import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
} from 'typeorm';
import { PlantEspeceStatus } from '../enums/plant-espece-status.enum';
import { PlantSpecies } from './plant-species.entity';

@Entity('plant_states')
export class PlantState {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PlantSpecies, (plantSpecies) => plantSpecies.states, {
    onDelete: 'CASCADE',
  })
  plantSpecies: PlantSpecies;

  @Column({
    type: process.env.NODE_ENV === 'test' ? 'text' : 'enum',
    enum: PlantEspeceStatus,
    default: PlantEspeceStatus.UNKNOWN,
  })
  status: PlantEspeceStatus;

  @Column({ nullable: true })
  cause?: string; // ex: "Low humidity detected"

  @CreateDateColumn()
  createdAt: Date;
}
