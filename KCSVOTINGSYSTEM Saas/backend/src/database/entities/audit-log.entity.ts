import { Column, CreateDateColumn, Entity, Index, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Institution } from './institution.entity';
import { Event } from './event.entity';
import { User } from './user.entity';

export type AuditAction =
  | 'USER_LOGIN'
  | 'USER_REGISTER'
  | 'EVENT_CREATE'
  | 'EVENT_UPDATE'
  | 'VOTE_RECORDED'
  | 'TRANSACTION_CONFIRMED'
  | 'PAYOUT_CREATED'
  | 'OTP_VERIFIED'
  | 'EMAIL_VERIFIED';

@Entity({ name: 'audit_logs' })
@Index(['action'])
@Index(['tenantId'])
export class AuditLog {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'tenant_id', type: 'uuid', nullable: true })
  tenantId?: string | null; // institutionId

  @Column({ name: 'institution_id', type: 'uuid', nullable: true })
  institutionId?: string | null;

  @ManyToOne(() => Institution, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'institution_id' })
  institution?: Institution | null;

  @Column({ name: 'event_id', type: 'uuid', nullable: true })
  eventId?: string | null;

  @ManyToOne(() => Event, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'event_id' })
  event?: Event | null;

  @Column({ type: 'varchar', length: 50 })
  action!: AuditAction;

  @Column({ name: 'actor_id', type: 'uuid', nullable: true })
  actorId?: string | null;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'actor_id' })
  actor?: User | null;

  @Column({ type: 'jsonb', nullable: true })
  metadata?: Record<string, any> | null;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;
}