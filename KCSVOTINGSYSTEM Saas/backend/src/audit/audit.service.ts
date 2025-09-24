import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AuditLog, AuditAction } from '../database/entities/audit-log.entity';

@Injectable()
export class AuditService {
  constructor(
    @InjectRepository(AuditLog)
    private readonly auditLogRepo: Repository<AuditLog>
  ) {}

  async log(
    action: AuditAction,
    actorId?: string,
    institutionId?: string,
    eventId?: string,
    metadata?: Record<string, any>
  ) {
    const auditLog = this.auditLogRepo.create({
      action,
      actorId,
      institutionId,
      eventId,
      tenantId: institutionId, // For backward compatibility
      metadata
    });

    return this.auditLogRepo.save(auditLog);
  }

  async getLogs(
    institutionId?: string,
    eventId?: string,
    action?: AuditAction,
    page: number = 1,
    limit: number = 10
  ) {
    const where: any = {};
    
    if (institutionId) where.institutionId = institutionId;
    if (eventId) where.eventId = eventId;
    if (action) where.action = action;

    const [logs, total] = await this.auditLogRepo.findAndCount({
      where,
      relations: ['actor', 'institution', 'event'],
      order: { createdAt: 'DESC' },
      skip: (page - 1) * limit,
      take: limit
    });

    return {
      logs,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    };
  }
}
