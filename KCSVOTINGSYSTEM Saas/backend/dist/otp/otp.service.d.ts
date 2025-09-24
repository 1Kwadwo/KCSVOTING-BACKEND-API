import { Repository } from 'typeorm';
import { Otp } from '../database/entities/otp.entity';
import { EmailService } from '../email/email.service';
import { UsersService } from '../users/users.service';
import { AuditService } from '../audit/audit.service';
export declare class OtpService {
    private readonly otpRepo;
    private readonly emailService;
    private readonly usersService;
    private readonly auditService;
    constructor(otpRepo: Repository<Otp>, emailService: EmailService, usersService: UsersService, auditService: AuditService);
    generateOtp(email: string, type?: string, ipAddress?: string, userAgent?: string): Promise<string>;
    verifyOtp(email: string, code: string, type?: string): Promise<boolean>;
    verifyEmailWithOtp(email: string, code: string): Promise<boolean>;
    resendOtp(email: string, ipAddress?: string, userAgent?: string): Promise<string>;
    cleanupExpiredOtps(email?: string, type?: string): Promise<void>;
    getOtpStatus(email: string, type?: string): Promise<{
        hasValidOtp: boolean;
        expiresAt?: Date;
        attemptsRemaining: number;
    }>;
    cleanupAllExpiredOtps(): Promise<number>;
}
