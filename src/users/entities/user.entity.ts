import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { UserRole } from '../enums/user-role.enum';
import { Garden } from '../../garden/entities/garden.entity';

@Entity({ name: 'app_users' })
export class User {
  @PrimaryGeneratedColumn('uuid')
  uid: string;

  @Column()
  first_name: string;

  @Column()
  last_name: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column('simple-array')
  roles: UserRole[] = [UserRole.GARDENER_ROLE]; // rôle par défaut

  @OneToMany(() => Garden, garden => garden.owner)
  gardens: Garden[];
  
}