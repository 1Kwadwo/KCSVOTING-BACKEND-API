import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn
} from 'typeorm';
import { Event } from './event.entity';
import { Candidate } from './candidate.entity';
import { User } from './user.entity';
import { Transaction } from './transaction.entity';

export type VoteStatus = 'confirmed' | 'pending' | 'cancelled';

@Entity({ name: 'votes' })
@Index(['transactionId', 'candidateId'], { unique: true })
@Index(['eventId'])
@Index(['candidateId'])
@Index(['voterId'])
export class Vote {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'event_id', type: 'uuid' })
  eventId!: string;

  @ManyToOne(() => Event, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'event_id' })
  event!: Event;

  @Column({ name: 'candidate_id', type: 'uuid' })
  candidateId!: string;

  @ManyToOne(() => Candidate, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'candidate_id' })
  candidate!: Candidate;

  @Column({ name: 'voter_id', type: 'uuid', nullable: true })
  voterId?: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'voter_id' })
  voter?: User | null;

  @Column({ name: 'votes_count', type: 'integer', default: 1 })
  votesCount!: number;

  @Column({ name: 'transaction_id', type: 'uuid' })
  transactionId!: string;

  @ManyToOne(() => Transaction, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'transaction_id' })
  transaction!: Transaction;

  @Column({ name: 'ip_address', type: 'varchar', length: 45, nullable: true })
  ipAddress?: string | null;

  @Column({ name: 'device_info', type: 'varchar', length: 255, nullable: true })
  deviceInfo?: string | null;

  @Column({ type: 'varchar', length: 20, default: 'confirmed' })
  status!: VoteStatus;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}
