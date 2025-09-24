import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn
} from 'typeorm';
import { User } from './user.entity';
import { Event } from './event.entity';
import { Payout } from './payout.entity';
import { AuditLog } from './audit-log.entity';

@Entity({ name: 'institutions' })
@Index(['slug'], { unique: true })
export class Institution {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ type: 'varchar', length: 200 })
  name!: string;

  @Column({ type: 'varchar', length: 100, unique: true })
  slug!: string;

  @Column({ name: 'webhook_secret', type: 'varchar', length: 255, nullable: true })
  webhookSecret?: string | null;

  @Column({ name: 'is_deleted', type: 'boolean', default: false })
  isDeleted!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  // Relations
  @OneToMany(() => User, user => user.institution)
  users?: User[];

  @OneToMany(() => Event, event => event.institution)
  events?: Event[];

  @OneToMany(() => Payout, payout => payout.institution)
  payouts?: Payout[];

  @OneToMany(() => AuditLog, auditLog => auditLog.institution)
  auditLogs?: AuditLog[];
}
