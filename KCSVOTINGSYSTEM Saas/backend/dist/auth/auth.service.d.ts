import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { AuditService } from '../audit/audit.service';
import { UserRole } from '../common/user-role.enum';
import { ConfigService } from '@nestjs/config';
export declare class AuthService {
    private readonly usersService;
    private readonly jwtService;
    private readonly auditService;
    private readonly configService;
    constructor(usersService: UsersService, jwtService: JwtService, auditService: AuditService, configService: ConfigService);
    validateUser(email: string, password: string): Promise<import("../database/entities/user.entity").User>;
    login(user: {
        id: string;
        role: string;
        institutionId?: string | null;
    }): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    register(data: {
        fullName: string;
        email: string;
        password: string;
        role?: UserRole;
        institutionId?: string | null;
        phoneNumber?: string | null;
    }): Promise<{
        success: boolean;
        message: string;
        user: {
            id: string;
            fullName: string;
            email: string;
            role: import("../database/entities/user.entity").UserRole;
            isVerified: boolean;
        };
    }>;
    refresh(refreshToken: string): Promise<{
        accessToken: string;
        refreshToken: string;
    }>;
    logout(userId: string): Promise<void>;
}
