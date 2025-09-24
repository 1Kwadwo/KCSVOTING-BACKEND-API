import { Institution } from './institution.entity';
import { Vote } from './vote.entity';
import { Transaction } from './transaction.entity';
import { AuditLog } from './audit-log.entity';
export type UserRole = 'voter' | 'organizer' | 'admin';
export declare class User {
    id: string;
    fullName: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    institutionId?: string | null;
    institution?: Institution | null;
    refreshTokenHash?: string | null;
    phoneNumber?: string | null;
    isVerified: boolean;
    isDeleted: boolean;
    createdAt: Date;
    updatedAt: Date;
    votes?: Vote[];
    transactions?: Transaction[];
    auditLogs?: AuditLog[];
}
