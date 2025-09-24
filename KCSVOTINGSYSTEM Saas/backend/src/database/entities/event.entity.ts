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
import { Category } from './category.entity';
import { Vote } from './vote.entity';
import { Transaction } from './transaction.entity';
import { AuditLog } from './audit-log.entity';

@Entity({ name: 'events' })
@Index(['institutionId', 'slug'], { unique: true })
@Index(['isActive'])
export class Event {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'institution_id', type: 'uuid' })
  institutionId!: string;

  @ManyToOne(() => Institution, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'institution_id' })
  institution!: Institution;

  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @Column({ type: 'varchar', length: 120 })
  slug!: string;

  @Column({ name: 'starts_at', type: 'timestamp with time zone' })
  startsAt!: Date;

  @Column({ name: 'ends_at', type: 'timestamp with time zone' })
  endsAt!: Date;

  @Column({ name: 'is_active', type: 'boolean', default: true })
  isActive!: boolean;

  @Column({ name: 'price_per_vote_cents', type: 'integer', default: 100 })
  pricePerVoteCents!: number;

  @Column({ name: 'max_votes_per_user', type: 'integer', nullable: true })
  maxVotesPerUser?: number | null;

  @Column({ type: 'varchar', length: 10, default: 'GHS' })
  currency!: string;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @OneToMany(() => Category, category => category.event)
  categories?: Category[];

  @OneToMany(() => Vote, vote => vote.event)
  votes?: Vote[];

  @OneToMany(() => Transaction, transaction => transaction.event)
  transactions?: Transaction[];

  @OneToMany(() => AuditLog, auditLog => auditLog.event)
  auditLogs?: AuditLog[];
}
