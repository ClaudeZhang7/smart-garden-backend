import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { WateringMode } from '../enums/watering-mode.enum';
import { PlantSpecies } from './plant-species.entity';

@Entity('waterings')
export class Watering {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => PlantSpecies, (plantSpecies) => plantSpecies.waterings, {
    onDelete: 'CASCADE',
  })
  plantSpecies: PlantSpecies;

  @Column({
    type: process.env.NODE_ENV === 'test' ? 'text' : 'enum',
    enum: WateringMode,
  })
  mode: WateringMode;

  @Column('float')
  quantity: number; // en litres

  @Column()
  duration: number; // en secondes ou minutes

  @Column({ type: process.env.NODE_ENV === 'test' ? 'datetime' : 'timestamp' })
  scheduledAt?: Date; // pour planification future

  @Column({
    type: process.env.NODE_ENV === 'test' ? 'datetime' : 'timestamp',
    nullable: true,
  })
  executedAt?: Date; // quand l’arrosage a eu lieu

  @Column({ default: false })
  success: boolean;

  @Column({ nullable: true })
  failureReason?: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
