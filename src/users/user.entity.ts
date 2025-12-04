import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { UserRole, UserStatus } from './user.model';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, type: 'varchar' })
  email: string;

  @Column({ unique: true, type: 'varchar' })
  username: string;

  @Column({ nullable: false, type: 'varchar' })
  passwordHash: string;

  @Column('simple-array', { default: [UserRole.USER] })
  roles: string[];

  @Column({ enum: UserStatus, default: UserStatus.UNVERIFIED })
  status: UserStatus;

  @Column({ nullable: true, type: 'varchar', default: null })
  currentHashedRefreshToken?: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @CreateDateColumn()
  updatedAt: Date;

  // Optional: Define the inverse relationship in the User entity
  // @OneToMany(() => Task, (task) => task.createdBy)
  // tasks: Task[];
}
