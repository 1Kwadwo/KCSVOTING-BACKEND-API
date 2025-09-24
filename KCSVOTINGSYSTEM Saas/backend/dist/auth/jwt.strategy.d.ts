import { Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service';
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly usersService;
    constructor(usersService: UsersService);
    validate(payload: any): Promise<{
        role: any;
        tenant: any;
        id: string;
        fullName: string;
        email: string;
        institutionId?: string | null;
        institution?: import("../database/entities/institution.entity").Institution | null;
        phoneNumber?: string | null;
        isVerified: boolean;
        isDeleted: boolean;
        createdAt: Date;
        updatedAt: Date;
        votes?: import("../database/entities/vote.entity").Vote[];
        transactions?: import("../database/entities/transaction.entity").Transaction[];
        auditLogs?: import("../database/entities/audit-log.entity").AuditLog[];
    }>;
}
export {};
