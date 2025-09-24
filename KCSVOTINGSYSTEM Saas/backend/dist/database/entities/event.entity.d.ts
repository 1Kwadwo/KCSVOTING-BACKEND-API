import { Institution } from './institution.entity';
import { Category } from './category.entity';
import { Vote } from './vote.entity';
import { Transaction } from './transaction.entity';
import { AuditLog } from './audit-log.entity';
export declare class Event {
    id: string;
    institutionId: string;
    institution: Institution;
    name: string;
    slug: string;
    startsAt: Date;
    endsAt: Date;
    isActive: boolean;
    pricePerVoteCents: number;
    maxVotesPerUser?: number | null;
    currency: string;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    categories?: Category[];
    votes?: Vote[];
    transactions?: Transaction[];
    auditLogs?: AuditLog[];
}
