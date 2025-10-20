import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  ManyToOne,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { PlantSpecies } from './plant-species.entity';

@Entity('gardens')
export class Garden {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  location?: string;

  @Column({ nullable: true })
  description?: string;

  @ManyToOne(() => User, user => user.gardens, { onDelete: 'CASCADE' })
  owner: User;

  @OneToMany(() => PlantSpecies, plant => plant.garden)
  plants: PlantSpecies[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}