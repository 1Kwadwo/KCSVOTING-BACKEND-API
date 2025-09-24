import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { Institution } from './institution.entity';
import { Vote } from './vote.entity';
import { Transaction } from './transaction.entity';
import { AuditLog } from './audit-log.entity';

export type UserRole = 'voter' | 'organizer' | 'admin';

@Entity({ name: 'users' })
@Index(['email'], { unique: true })
@Index(['institutionId'])
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'full_name', type: 'varchar', length: 150 })
  fullName!: string;

  @Column({ type: 'varchar', length: 180, unique: true })
  email!: string;

  @Column({ name: 'password_hash', type: 'varchar', length: 120 })
  passwordHash!: string;

  @Column({ type: 'varchar', length: 20, default: 'voter' })
  role!: UserRole;

  @Column({ name: 'institution_id', type: 'uuid', nullable: true })
  institutionId?: string | null;

  @ManyToOne(() => Institution, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'institution_id' })
  institution?: Institution | null;

  @Column({ name: 'refresh_token_hash', type: 'varchar', length: 255, nullable: true })
  refreshTokenHash?: string | null;

  @Column({ name: 'phone_number', type: 'varchar', length: 30, nullable: true })
  phoneNumber?: string | null;

  @Column({ name: 'is_verified', type: 'boolean', default: false })
  isVerified!: boolean;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @OneToMany(() => Vote, vote => vote.voter)
  votes?: Vote[];

  @OneToMany(() => Transaction, transaction => transaction.payer)
  transactions?: Transaction[];

  @OneToMany(() => AuditLog, auditLog => auditLog.actor)
  auditLogs?: AuditLog[];
}
