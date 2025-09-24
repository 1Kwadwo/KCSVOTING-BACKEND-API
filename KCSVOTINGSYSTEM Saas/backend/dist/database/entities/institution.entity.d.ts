import { User } from './user.entity';
import { Event } from './event.entity';
import { Payout } from './payout.entity';
import { AuditLog } from './audit-log.entity';
export declare class Institution {
    id: string;
    name: string;
    slug: string;
    webhookSecret?: string | null;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    users?: User[];
    events?: Event[];
    payouts?: Payout[];
    auditLogs?: AuditLog[];
}
