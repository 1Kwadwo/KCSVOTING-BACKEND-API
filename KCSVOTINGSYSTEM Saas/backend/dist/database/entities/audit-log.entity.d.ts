import { Institution } from './institution.entity';
import { Event } from './event.entity';
import { User } from './user.entity';
export type AuditAction = 'USER_LOGIN' | 'USER_REGISTER' | 'EVENT_CREATE' | 'EVENT_UPDATE' | 'VOTE_RECORDED' | 'TRANSACTION_CONFIRMED' | 'PAYOUT_CREATED' | 'OTP_VERIFIED' | 'EMAIL_VERIFIED';
export declare class AuditLog {
    id: string;
    tenantId?: string | null;
    institutionId?: string | null;
    institution?: Institution | null;
    eventId?: string | null;
    event?: Event | null;
    action: AuditAction;
    actorId?: string | null;
    actor?: User | null;
    metadata?: Record<string, any> | null;
    createdAt: Date;
}
