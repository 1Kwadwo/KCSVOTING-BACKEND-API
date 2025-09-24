import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from '../database/entities/audit-log.entity';
export declare class AuditService {
    private readonly auditLogRepo;
    constructor(auditLogRepo: Repository<AuditLog>);
    log(action: AuditAction, actorId?: string, institutionId?: string, eventId?: string, metadata?: Record<string, any>): Promise<AuditLog>;
    getLogs(institutionId?: string, eventId?: string, action?: AuditAction, page?: number, limit?: number): Promise<{
        logs: AuditLog[];
        total: number;
        page: number;
        limit: number;
        totalPages: number;
    }>;
}
