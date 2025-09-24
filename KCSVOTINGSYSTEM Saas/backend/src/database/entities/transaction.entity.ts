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
import { Event } from './event.entity';
import { User } from './user.entity';
import { Vote } from './vote.entity';

export type TransactionStatus = 'initiated' | 'pending' | 'success' | 'failed' | 'cancelled';

@Entity({ name: 'transactions' })
@Index(['reference'], { unique: true })
@Index(['status'])
@Index(['eventId'])
@Index(['payerId'])
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'event_id', type: 'uuid' })
  eventId!: string;

  @ManyToOne(() => Event, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'event_id' })
  event!: Event;

  @Column({ type: 'varchar', length: 120, unique: true })
  reference!: string;

  @Column({ name: 'amount_cents', type: 'integer' })
  amountCents!: number;

  @Column({ name: 'payer_id', type: 'uuid', nullable: true })
  payerId?: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'payer_id' })
  payer?: User | null;

  @Column({ name: 'votes_count', type: 'integer' })
  votesCount!: number;

  @Column({ type: 'varchar', length: 30, default: 'initiated' })
  status!: TransactionStatus;

  @Column({ name: 'raw_provider_payload', type: 'jsonb', nullable: true })
  rawProviderPayload?: Record<string, any> | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @OneToMany(() => Vote, vote => vote.transaction)
  votes?: Vote[];
}
